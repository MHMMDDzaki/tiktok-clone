# Spec: serve tiktok-clone as a child path of the portfolio VPS

Goal: reach this app at `http://<vps-ip>/tiktok-clone/` alongside the existing
`wilds-hub` portfolio, changing the running portfolio as little as possible.

---

## 1. Current state (discovered)

| Container | Port | Role |
|---|---|---|
| `wilds-hub` | `0.0.0.0:80 -> 80` | nginx:alpine — serves the portfolio SPA + fronts the API |
| `wilds-hub-api` | `3000` (internal) | Node API, reached by `wilds-hub` as `http://api:3000` |
| `wilds-hub-db` | `5432` | Postgres |
| `tiktok-clone-app` | `0.0.0.0:3000 -> 3000` | this app |
| `tiktok-clone-db` | `3306` | MySQL |

`wilds-hub`'s baked-in `nginx.conf` (from `wilds-hub-app/nginx.conf`) already
routes by path:
```
/mhwilds-companion/  -> SPA (static)
/api/  /health       -> proxy to api:3000
/  (everything else) -> 404
```
It owns `0.0.0.0:80`. `wilds-hub` and `wilds-hub-api` share a docker network
(that's how `proxy_pass http://api:3000` resolves). `tiktok-clone-*` is on its
own separate compose network.

## 2. The hard constraint

**Whoever owns `:80` must know about `/tiktok-clone/`.** There is no way to add a
sibling path on the same host:port without either (a) teaching the current
:80 owner (`wilds-hub`) the new route, or (b) putting a new router in front and
moving `wilds-hub` behind it. Fully zero-touch is impossible; the goal is
*least* touch. Two viable options below.

---

## 3. Option A — front-door nginx (recommended)

A new **host-level nginx** on `:80` becomes the single router. Every app,
including the portfolio, binds to a localhost port. **`wilds-hub`'s repo and
image are not touched** — only its published port changes.

```
            :80  host nginx (router)
             ├── /tiktok-clone/  -> 127.0.0.1:3000  (tiktok-clone-app)
             └── /               -> 127.0.0.1:8080  (wilds-hub, all its paths)
```

**Changes:**
1. `wilds-hub` launch: publish `127.0.0.1:8080:80` instead of `0.0.0.0:80:80`.
   (Launch/compose change only — no file inside the repo, no image rebuild.)
2. `tiktok-clone` compose: publish `127.0.0.1:3000:3000` (localhost-only).
   Keep `BASE_PATH=/tiktok-clone` in its `.env`.
3. Host nginx `/etc/nginx/sites-available/frontdoor`:
   ```nginx
   server {
       listen 80;
       server_name _;
       client_max_body_size 500M;

       location /tiktok-clone/ {
           proxy_pass http://127.0.0.1:3000/;
           proxy_set_header Host $host;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
       }
       location / {                      # portfolio + all its existing paths
           proxy_pass http://127.0.0.1:8080/;
           proxy_set_header Host $host;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
       }
   }
   ```

- Pro: portfolio files/image untouched; clean scalable router; each project stays
  on its own network. Adding project N later = one more `location` block.
- Con: adds a thin proxy hop for the portfolio (host-nginx -> wilds-hub-nginx);
  negligible. Requires a brief `wilds-hub` restart to remap its port, and freeing
  `:80` before host nginx can bind.
- `wilds-hub` -> `api` traffic is internal docker DNS — unaffected.

## 4. Option B — extend wilds-hub's nginx

Add a `location /tiktok-clone/` block to `wilds-hub-app/nginx.conf`, reusing the
front door that already exists. No new host nginx.

**Changes:**
1. In `wilds-hub-app/nginx.conf`, before `location / { return 404; }`:
   ```nginx
   location /tiktok-clone/ {
       proxy_pass http://tiktok-clone-app:3000/;
       proxy_set_header Host $host;
       proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
   }
   ```
2. Put `tiktok-clone-app` on `wilds-hub`'s docker network so that hostname
   resolves:
   ```bash
   docker network connect <wilds-hub-network> tiktok-clone-app
   ```
   (Find the network: `docker inspect wilds-hub -f '{{json .NetworkSettings.Networks}}'`.)
3. Rebuild + redeploy `wilds-hub` (or bind-mount the edited `nginx.conf` over
   `/etc/nginx/conf.d/default.conf` to skip the rebuild).
4. `tiktok-clone` keeps `BASE_PATH=/tiktok-clone`; port can stay as-is.

- Pro: single nginx, matches the portfolio's existing path-router design; no
  host-level nginx to manage.
- Con: **edits the portfolio's config** (the thing you wanted to avoid) and
  couples the two projects onto a shared network + one nginx.

---

## 5. Recommendation

**Option A.** It's the only one that leaves the `wilds-hub` repo and image
byte-identical — the sole change is its published port. It also matches the
"portfolio root + many project children" goal: the host nginx is a permanent,
thin router and every future project is just another `location` block pointing
at a localhost port, with its own `BASE_PATH`.

Choose Option B only if you specifically want to avoid running a host-level nginx
and are fine editing the portfolio's `nginx.conf`.

## 6. Required app-side rule (either option)

Any app served under a sub-path must emit its URLs with that prefix, or its
assets/links/redirects resolve at the domain root and 404. tiktok-clone already
does this via `BASE_PATH` (env-driven prefix on every href/src/action/redirect).
Each new sub-path project needs the same treatment — a container that assumes
it's at `/` will break under `/project/`.

## 7. Rollback

- Option A: point DNS/browser back to `:80`, republish `wilds-hub` as
  `0.0.0.0:80:80`, stop host nginx. Portfolio is exactly as before.
- Option B: remove the `location /tiktok-clone/` block, redeploy `wilds-hub`,
  `docker network disconnect`.

## 8. Not doing (YAGNI)

TLS/HTTPS (add certbot on the host nginx once a domain exists — see the nip.io
note if no domain), per-project auth, shared logging. Add when there's a reason.
