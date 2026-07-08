# VidSoc — UI Redesign & UX Spec

Short-form video social platform. Express + EJS + Bootstrap 5.3. This spec covers a
visual redesign and a prioritized set of UX fixes grounded in the current code.

---

## 1. Design direction: "Cutting Room" (blue-teal)

Keep the existing blue→teal brand gradient — it's recognizable and the client wants
it. The problem was never the color; it was the *execution*: glassmorphism blur,
soft-blob 16px radii, gradients smeared on every surface, and no visual point of view
about video. This redesign keeps the palette but earns an identity from the subject's
own world — the editing suite: timecode, scrubbers, playheads.

**Two disciplines applied to the current look:**
1. **Flatten the glass.** Backdrop-blur and translucent surfaces go. Solid surfaces,
   crisp hairlines. The gradient survives in exactly two places: the brand wordmark and
   primary-button fills. Nowhere else.
2. **Speak video.** Metadata (counts, durations, timestamps) renders in **monospaced
   timecode**, and the signature is the **scrubber line** — the divider between posts
   and the upload-progress affordance.

The gradient stays a treat, not wallpaper. One bold move (scrubber + timecode);
everything around it quiet.

---

## 2. Tokens

### Color
Keep the GitHub-dark base and the blue→teal accent — but refine the ramp for real
contrast and reserve the gradient. Red stays for likes only.

| Token | Hex | Use |
|---|---|---|
| `--bg` | `#0D1117` | app background |
| `--surface` | `#161B22` | cards, nav (solid — no blur) |
| `--surface-2` | `#1C222B` | inset (comments, inputs) |
| `--line` | `#2A313C` | hairline borders, scrubber track |
| `--ink` | `#E6EDF3` | primary text |
| `--ink-dim` | `#8B949E` | secondary text, metadata |
| `--accent` | `#58A6FF` | brand blue — links, active nav, focus, scrubber fill |
| `--accent-2` | `#3FB8AF` | brand teal — gradient partner only |
| `--accent-press` | `#79C0FF` | hover/active blue |
| `--grad` | `linear-gradient(135deg, #58A6FF, #3FB8AF)` | wordmark + primary buttons ONLY |
| `--like` | `#F85149` | likes only |

The gradient (`--grad`) appears in exactly two places: brand wordmark, primary button
fills. Everywhere else, `--accent` is a **flat fill**. No gradient on cards, no
backdrop-blur anywhere.

### Type
Three roles. The mono is the personality — it carries every count, duration, and date.

| Role | Face | Notes |
|---|---|---|
| Display | **Archivo** (or `Archivo Narrow`) | condensed grotesque, broadcast lower-third feel. Brand + headings only. Weight 700, tight tracking. |
| Body | **Inter** | captions, comments, UI copy. 400/500/600. |
| Mono / timecode | **IBM Plex Mono** | counts, durations, timestamps, `@handles` in metadata rows. This is the signature. |

Load via Google Fonts (`<link>` in the shared head). Fallback stacks:
`Archivo, system-ui, sans-serif` / `Inter, system-ui, sans-serif` /
`"IBM Plex Mono", ui-monospace, monospace`.

Scale (rem): `0.75 / 0.8125 / 0.875 / 1 / 1.25 / 1.75 / 2.5`. Line-height 1.5 body,
1.15 display.

### Space, radius, motion
- Spacing scale: `4 / 8 / 12 / 16 / 24 / 32 / 48`.
- Radius: `--r: 10px` cards, `--r-sm: 6px` inputs/buttons, pills stay `999px`. Softer
  than the current 16px — editing UIs are crisp, not rounded-blobby.
- Motion: 120–200ms ease-out. Respect `prefers-reduced-motion` (kill the autoplay
  scrubber animation, keep instant state changes).

---

## 3. Signature: the scrubber

A 2px horizontal line (`--line` track, `--accent` blue fill) that appears as:
1. **Post divider** — between the video and the metadata row, and between posts. A
   thin scrubber with a small filled "playhead" dot at the left.
2. **Like affordance** — the like row shows a tiny filled segment proportional to
   `like_count` relative to the post's max (purely decorative, capped). Optional.
3. **Upload progress** — real progress bar on video upload uses the same visual.

Keep it to these. Don't sprinkle it everywhere.

---

## 4. Layout & IA

Current nav is top-only with no feed link. Move to standard social IA:

- **Desktop (≥768px):** fixed **left rail**, 220px — brand, then `Feed`, `Upload`,
  `@you`, `Logout`. Content column stays centered, max 560px (good for vertical video).
- **Mobile (<768px):** **bottom tab bar** — Feed / Upload (center, accent circle) /
  Profile. Top bar shrinks to just the brand.

This is the single biggest UX win: the app becomes navigable.

### Pages
- **`/` landing (logged-out):** hero = an actual muted looping video tile behind the
  headline (show, don't tell), not floating icons. Logged-in users skip straight to
  `/posts` (redirect) — a landing page for a signed-in user is a dead click.
- **`/posts` feed:** just the feed. Upload moves out (see §5).
- **`/post/new` or upload modal:** dedicated upload, not pinned to the feed.
- **`/profile/:username`:** avatar, mono stat row (`FOLLOWING / FOLLOWERS / VIDEOS`),
  follow button, video grid or list.
- **Auth:** login/register — quiet, single centered card, brand at top.

---

## 5. UX fixes (prioritized)

**P0 — broken/confusing flows**
1. **Persistent navigation** (§4). No dead ends.
2. **Optimistic actions via `fetch`.** Like, comment, follow currently full-POST and
   reload, losing scroll position mid-feed. Convert routes to return JSON; update the
   DOM in place. Heart fills instantly, count ticks, revert on error.
3. **Liked state.** Backend must return `liked: bool` per post for the active user.
   Filled heart = liked, outline = not. Toggle on click.
4. **Logged-out actions:** replace `disabled` like button with a real button that,
   on click, routes to `/login` (with a toast "Log in to like"). A disabled control
   with no explanation is a dead end.

**P1 — clutter & clarity**
5. **Move upload off the feed** into `/post/new` (or a modal from the Upload tab).
   The feed is for watching, not a permanent form.
6. **Collapse comments.** Show latest 2 + "View all N comments" toggle. Currently
   every comment renders inline — a popular post buries the feed.
7. **Timestamps.** Add relative time ("3h", "2d") to posts and comments in mono.
   Requires `created_at` in the post/comment payload.
8. **Toasts** for action results (posted, liked, error) — Bootstrap toast, bottom
   center on mobile, bottom-left desktop.

**P2 — polish**
9. **Upload progress** — real `XHR`/`fetch` progress on the scrubber.
10. **Empty states** already decent; restyle to new tokens, keep the copy direction.
11. **Char counter** on caption + comment inputs.

---

## 6. Component specs

**Button — primary:** flat `--accent` fill, `--bg` text, `--r-sm`, 600 weight. Hover
`--accent-press`. Focus: 2px `--accent` outline offset 2px. No gradient, no lift/shadow.

**Button — secondary:** transparent, 1px `--line` border, `--ink` text. Hover: border
`--accent`, text `--accent`.

**Like button:** pill, transparent by default, heart outline `--like` + mono count.
Active (liked): `--like` fill wash, heart filled. Never disabled — see fix #4.

**Post card:** `--surface`, 1px `--line`, `--r`. Video top (unchanged behavior:
`muted loop playsinline` + IntersectionObserver autoplay — keep, it works). Below:
metadata row (avatar 28px + `@handle` in mono + timecode timestamp), caption (body),
scrubber divider, action row, collapsed comments.

**Comment:** `@handle` accent + mono, body text `--ink`, timestamp `--ink-dim` mono.
Input: `--surface-2`, pill, focus border `--accent`.

**Nav item:** icon + label, `--ink-dim` default, `--accent` when active (current route).

---

## 7. Accessibility floor (non-negotiable)

- Visible keyboard focus on every interactive element (2px accent outline).
- `aria-label` on icon-only buttons (like, delete, send, nav).
- `prefers-reduced-motion`: no float/scrubber animation; instant state changes.
- Contrast: `--ink` on `--bg` and `--accent` on `--bg` both ≥ 4.5:1 (`#58A6FF` on
  `#0D1117` passes; for gradient-fill buttons use `--ink`/white text, not blue).
- Video: `controls` retained; add a caption/aria-label from the post caption.
- Forms: real `<label>`s (currently placeholder-only).

---

## 8. Implementation shape (DRY)

The 3 views duplicate ~180 lines of CSS each. Consolidate:

1. **`views/partials/head.ejs`** — meta, font links, `<link>` to one stylesheet.
2. **`public/css/app.css`** — all tokens (`:root` vars) + component classes. Bootstrap
   stays for grid/utilities only; component styling moves here.
3. **`views/partials/nav.ejs`** — the rail + bottom bar, one copy.
4. Each page becomes markup only.

Backend touch-ups needed for the P0/P1 fixes: like/comment/follow routes return JSON;
post query includes `liked` (join on active user) and `created_at`.

*ponytail: no build step, no framework, no component library. Vanilla EJS partials +
one CSS file + `fetch`. Add tooling only if the page count grows past what partials
handle.*

---

## 9. Not doing (YAGNI)

Notifications, DMs, search, hashtags, feed ranking, infinite scroll, dark/light toggle
(it's dark by design). Add when there's a real user asking, not before.
