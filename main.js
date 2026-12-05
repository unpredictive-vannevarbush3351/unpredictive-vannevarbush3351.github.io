(() => {
  const list = document.querySelector('.projects');
  const items = [...document.querySelectorAll('.project')];
  const layers = [...document.querySelectorAll('.bg-img')];
  const wide = matchMedia('(hover: hover) and (min-width: 761px)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  const saveData = navigator.connection && navigator.connection.saveData;
  const motion = () => !reduce.matches && !saveData;

  function makeVideo() {
    const v = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
    v.addEventListener('playing', () => v.classList.add('ready'));
    return v;
  }
  function play(v, src) {
    if (v.dataset.src !== src) { v.classList.remove('ready'); v.src = src; v.dataset.src = src; }
    const p = v.play();
    if (p) p.catch(() => {});
  }

  const bgVideos = layers.map(l => l.appendChild(makeVideo()));
  const pauseTimers = [0, 0];
  let active = null;
  let front = 0;
  function fadeOut(i) {
    layers[i].classList.remove('on');
    clearTimeout(pauseTimers[i]);
    pauseTimers[i] = setTimeout(() => { if (!layers[i].classList.contains('on')) bgVideos[i].pause(); }, 800);
  }
  function show(el) {
    if (el === active) return;
    active = el;
    for (const it of items) it.classList.toggle('active', it === el);
    if (!wide.matches) return;
    if (!el) { fadeOut(0); fadeOut(1); return; }
    const n = front ^ 1;
    layers[n].style.backgroundImage = `url("${el.dataset.image}")`;
    layers[n].classList.add('on');
    clearTimeout(pauseTimers[n]);
    if (motion() && el.dataset.video) play(bgVideos[n], el.dataset.video);
    fadeOut(front);
    front = n;
  }
  for (const el of items) {
    el.addEventListener('pointerenter', () => show(el));
    el.addEventListener('focusin', () => show(el));
  }
  list.addEventListener('pointerleave', () => show(null));
  list.addEventListener('focusout', e => { if (!list.contains(e.relatedTarget)) show(null); });

  if (wide.matches) {
    const preload = () => items.forEach(el => { new Image().src = el.dataset.image; });
    'requestIdleCallback' in window ? requestIdleCallback(preload) : setTimeout(preload, 800);
  }

  if (!wide.matches && motion() && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        const box = e.target;
        let v = box.querySelector('video');
        if (e.isIntersecting) {
          if (!v) v = box.appendChild(makeVideo());
          play(v, box.closest('.project').dataset.video);
        } else if (v) {
          v.pause();
        }
      }
    }, { threshold: 0.4 });
    for (const el of items) if (el.dataset.video) io.observe(el.querySelector('.media'));
  }

  const canvas = document.getElementById('ripple');
  if (reduce.matches) { canvas.remove(); return; }

  const ctx = canvas.getContext('2d');
  const CELL = 6;
  const DAMP = 0.03;
  const MAX = 80;
  let W, H, cur, prev, img, px;

  function resize() {
    W = Math.max(8, Math.ceil(innerWidth / CELL));
    H = Math.max(8, Math.ceil(innerHeight / CELL));
    canvas.width = W; canvas.height = H;
    cur = new Float32Array(W * H);
    prev = new Float32Array(W * H);
    img = ctx.createImageData(W, H);
    px = new Uint32Array(img.data.buffer);
    px.fill(0xff000000);
  }

  function poke(x, y, s) {
    const i = (x / CELL) | 0, j = (y / CELL) | 0;
    if (i < 2 || j < 2 || i >= W - 2 || j >= H - 2) return;
    const k = j * W + i;
    cur[k] += s;
    cur[k - 1] += s * .5; cur[k + 1] += s * .5; cur[k - W] += s * .5; cur[k + W] += s * .5;
  }

  let energy = 0;
  function step() {
    energy = 0;
    const damp = active && wide.matches ? 0.12 : DAMP;
    for (let j = 1; j < H - 1; j++) {
      for (let i = 1, k = j * W + 1; i < W - 1; i++, k++) {
        let n = (cur[k - 1] + cur[k + 1] + cur[k - W] + cur[k + W]) * 0.5 - prev[k];
        n -= n * damp;
        prev[k] = n;
        energy += n < 0 ? -n : n;
      }
    }
    const t = cur; cur = prev; prev = t;
  }

  function draw() {
    for (let k = 0; k < px.length; k++) {
      let g = cur[k] * 0.7;
      if (g < 0) g = -g;
      if (g > MAX) g = MAX;
      g |= 0;
      px[k] = 0xff000000 | (g << 16) | (g << 8) | g;
    }
    ctx.putImageData(img, 0, 0);
  }

  let running = false, last = 0;
  function frame(t) {
    if (t - last >= 32) {
      last = t;
      step();
      draw();
      if (energy < W * H * 0.0015) { running = false; draw(); return; }
    }
    requestAnimationFrame(frame);
  }
  function wake() {
    if (running || document.hidden) return;
    running = true;
    requestAnimationFrame(frame);
  }

  addEventListener('pointerdown', e => { poke(e.clientX, e.clientY, 700); wake(); }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });

  if (wide.matches) {
    setInterval(() => {
      if (document.hidden || active) return;
      poke(innerWidth * (.45 + Math.random() * .5), innerHeight * (.1 + Math.random() * .8), 600);
      wake();
    }, 3500);
  }

  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { resize(); draw(); }, 150); });
  resize();
  draw();
  poke(innerWidth * .7, innerHeight * .5, 900);
  wake();
})();
