// VidSoc client — progressive enhancement. Forms still work without JS (server redirects).

// ---- Toasts ----
function toast(msg, isErr) {
  let wrap = document.querySelector('.toast-wrap');
  if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; document.body.appendChild(wrap); }
  const el = document.createElement('div');
  el.className = 'toast-msg' + (isErr ? ' err' : '');
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

// ---- Relative time ("3h", "2d") ----
function relTime(iso) {
  const s = Math.floor((Date.now() - new Date(iso)) / 1000);
  if (s < 60) return 'now';
  if (s < 3600) return Math.floor(s / 60) + 'm';
  if (s < 86400) return Math.floor(s / 3600) + 'h';
  if (s < 604800) return Math.floor(s / 86400) + 'd';
  return new Date(iso).toLocaleDateString();
}
function paintTimes(root) {
  (root || document).querySelectorAll('[data-ts]').forEach(el => {
    if (!el.dataset.done) { el.textContent = relTime(el.dataset.ts); el.dataset.done = '1'; }
  });
}

// ---- fetch helper: JSON POST, revert-on-fail is caller's job ----
async function postJSON(url) {
  const r = await fetch(url, { method: 'POST', headers: { 'Accept': 'application/json' } });
  if (!r.ok) throw new Error('request failed');
  return r.json();
}

document.addEventListener('DOMContentLoaded', () => {
  paintTimes();

  // ---- Like (optimistic) ----
  document.querySelectorAll('form.like-form').forEach(form => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = form.querySelector('.like');
      const count = btn.querySelector('.count');
      const wasLiked = btn.classList.contains('is-liked');
      const n = parseInt(count.textContent, 10) || 0;
      // optimistic
      btn.classList.toggle('is-liked');
      count.textContent = wasLiked ? n - 1 : n + 1;
      try {
        const data = await postJSON(form.action);
        btn.classList.toggle('is-liked', data.liked);
        count.textContent = data.like_count;
      } catch {
        btn.classList.toggle('is-liked', wasLiked);
        count.textContent = n;
        toast('Could not update like', true);
      }
    });
  });

  // ---- Comment (append without reload) ----
  document.querySelectorAll('form.comment-form').forEach(form => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = form.querySelector('input[name=content]');
      const text = input.value.trim();
      if (!text) return;
      const list = form.closest('.comments').querySelector('.comment-list');
      try {
        const c = await postJSON(form.action + '?content=' + encodeURIComponent(text));
        const div = document.createElement('div');
        div.className = 'comment';
        div.innerHTML = '<a class="handle" href="' + (window.BASE || '') + '/profile/' + encodeURIComponent(c.username) + '">@' +
          c.username + '</a><span>' + escapeHtml(c.content) + '</span>';
        list.appendChild(div);
        input.value = '';
        const empty = form.closest('.comments').querySelector('.no-comments');
        if (empty) empty.remove();
      } catch {
        toast('Could not post comment', true);
      }
    });
  });

  // ---- Follow (optimistic) ----
  const followForm = document.querySelector('form.follow-form');
  if (followForm) {
    followForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const data = await postJSON(followForm.action);
        const btn = followForm.querySelector('button');
        btn.innerHTML = data.following
          ? '<i class="bi bi-person-check"></i> Following'
          : '<i class="bi bi-person-plus"></i> Follow';
        btn.className = data.following ? 'btn-ghost' : 'btn-grad';
        const fc = document.querySelector('[data-followers]');
        if (fc) fc.textContent = data.followers;
      } catch {
        toast('Could not update follow', true);
      }
    });
  }

  // ---- Collapse comments (show latest 2) ----
  document.querySelectorAll('.comment-list').forEach(list => {
    const items = list.querySelectorAll('.comment');
    if (items.length > 2) {
      for (let i = 0; i < items.length - 2; i++) items[i].style.display = 'none';
      const t = document.createElement('button');
      t.className = 'comment-toggle';
      t.textContent = 'View all ' + items.length + ' comments';
      t.addEventListener('click', () => {
        items.forEach(it => it.style.display = '');
        t.remove();
      });
      list.parentNode.insertBefore(t, list);
    }
  });

  // ---- Upload dropzone label + caption counter ----
  const fileInput = document.getElementById('videoInput');
  const zone = document.getElementById('dropzone');
  if (fileInput && zone) {
    fileInput.addEventListener('change', () => {
      if (fileInput.files.length) {
        zone.classList.add('has-file');
        zone.querySelector('.dz-text').textContent = fileInput.files[0].name;
      }
    });
  }
  const cap = document.getElementById('captionArea');
  const counter = document.getElementById('captionCount');
  if (cap && counter) {
    const max = cap.maxLength;
    const upd = () => counter.textContent = cap.value.length + '/' + max;
    cap.addEventListener('input', upd); upd();
  }

  // ---- Upload modal ----
  document.querySelectorAll('[data-open-upload]').forEach(b =>
    b.addEventListener('click', () => document.getElementById('uploadModal')?.classList.add('open')));
  document.querySelectorAll('[data-close-upload]').forEach(b =>
    b.addEventListener('click', () => document.getElementById('uploadModal')?.classList.remove('open')));

  // ---- Video autoplay on scroll ----
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) en.target.play().catch(() => {});
      else en.target.pause();
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('.feed-video').forEach(v => obs.observe(v));
});

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
