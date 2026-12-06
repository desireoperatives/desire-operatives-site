/* Desire Operatives — shared behaviour. RCC-SYS-0019 */
(function () {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- not issued --- */
  try {
    console.log('%cthis console is not a designated channel.\nnot everything tested was issued.\nthe panel record was finished before the panel was.\nrobots are told where not to look.',
      'font-family:"Courier Prime",Courier,monospace;font-size:12px;line-height:1.6;color:#8a8780');
  } catch (e) {}

  /* --- Runaway headline: letters avoid the pointer --- */
  const line = document.getElementById('runaway');
  if (line) {
    const words = line.textContent.trim().split(' ');
    line.innerHTML = '';
    const letters = [];
    words.forEach((w, wi) => {
      const word = document.createElement('span');
      word.style.display = 'inline-block';
      word.style.whiteSpace = 'nowrap';
      w.split('').forEach(ch => {
        const s = document.createElement('span');
        s.textContent = ch;
        s.style.display = 'inline-block';
        s.style.transition = 'transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1)';
        word.appendChild(s);
        letters.push(s);
      });
      line.appendChild(word);
      if (wi < words.length - 1) line.appendChild(document.createTextNode(' '));
    });
    const push = (x, y) => {
      letters.forEach(s => {
        const r = s.getBoundingClientRect();
        const dx = r.left + r.width / 2 - x;
        const dy = r.top + r.height / 2 - y;
        const d = Math.hypot(dx, dy);
        if (d < 140) {
          const f = Math.pow((140 - d) / 140, 0.6);
          const p = 90 + f * 60;
          const a = Math.atan2(dy, dx);
          s.style.transform = `translate(${Math.cos(a) * p}px, ${Math.sin(a) * p * 0.6}px)`;
        }
      });
    };
    const reset = () => letters.forEach(s => (s.style.transform = 'translate(0,0)'));
    if (!reduced) {
      line.addEventListener('mousemove', e => push(e.clientX, e.clientY));
      line.addEventListener('mouseleave', reset);
      line.addEventListener('touchmove', e => { const t = e.touches[0]; push(t.clientX, t.clientY); }, { passive: true });
      line.addEventListener('touchend', () => setTimeout(reset, 400));
    }
  }

  /* --- Barcodes generated from the SKU string --- */
  document.querySelectorAll('[data-barcode]').forEach(el => {
    const code = el.getAttribute('data-barcode');
    let x = 0, bars = '';
    const unit = 2;
    const seq = [2, 1, 2]; // guard
    const add = (w, dark) => { if (dark) bars += `<rect x="${x}" y="0" width="${w}" height="46"/>`; x += w; };
    seq.forEach((w, i) => add(w * unit / 2, i % 2 === 0));
    for (const ch of code) {
      const c = ch.charCodeAt(0);
      for (let b = 0; b < 4; b++) {
        const w = ((c >> (b * 2)) & 3) + 1;
        add(w * unit / 2 + 0.5, b % 2 === 0);
      }
      add(unit / 2, false);
    }
    seq.forEach((w, i) => add(w * unit / 2, i % 2 === 0));
    el.innerHTML = `<svg viewBox="0 0 ${x} 46" preserveAspectRatio="none" fill="currentColor" aria-hidden="true">${bars}</svg><small>${code}</small>`;
  });

  /* --- Counters that keep supplying --- */
  document.querySelectorAll('[data-count]').forEach(el => {
    let n = parseInt(el.getAttribute('data-count'), 10);
    const rate = parseFloat(el.getAttribute('data-rate') || '1');
    const fmt = v => v.toLocaleString('en-GB');
    el.textContent = fmt(n);
    if (reduced) return;
    setInterval(() => {
      n += Math.max(1, Math.round(rate * (0.6 + Math.random() * 0.8)));
      el.textContent = fmt(n);
    }, 900);
  });

  /* --- Register rows act as links --- */
  document.querySelectorAll('tr[data-href]').forEach(tr => {
    tr.classList.add('row-link');
    tr.addEventListener('click', () => (window.location.href = tr.getAttribute('data-href')));
  });

  /* --- Archive filters --- */
  const filters = document.querySelector('.filters');
  if (filters) {
    filters.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      filters.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      const f = b.dataset.filter;
      document.querySelectorAll('.archive-item').forEach(it => {
        it.classList.toggle('hidden', f !== 'ALL' && it.dataset.cat !== f);
      });
    });
  }

  /* --- Withheld passages: hover or tap to inspect --- */
  document.querySelectorAll('.redline').forEach(r => {
    r.setAttribute('tabindex', '0');
    r.setAttribute('title', 'Withheld — RCC-STD-0044');
    r.addEventListener('click', () => r.classList.toggle('open'));
  });

  /* --- YouTube transmission: load the player on request --- */
  document.querySelectorAll('.yt-facade').forEach(b => {
    b.addEventListener('click', () => {
      const id = b.dataset.yt;
      const f = document.createElement('iframe');
      f.src = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;
      f.title = b.getAttribute('aria-label') || 'Transmission';
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.allowFullscreen = true;
      b.replaceWith(f);
    });
  });

  /* --- Operative figure: leans toward the pointer --- */
  const fig = document.querySelector('.operative img');
  if (fig && !reduced) {
    const hero = document.querySelector('.hero');
    hero.addEventListener('mousemove', e => {
      const r = fig.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
      fig.style.transform = `rotate(${(dx * 6).toFixed(2)}deg)`;
    });
    hero.addEventListener('mouseleave', () => (fig.style.transform = ''));
  }

  /* --- Reveal on scroll --- */
  const rev = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.12 });
    rev.forEach(r => io.observe(r));
  } else rev.forEach(r => r.classList.add('in'));

  /* --- Reserve archive films: play only while on screen (or while hovered), never under reduced motion --- */
  const films = document.querySelectorAll('video.rsv-film, video.era-film');
  if (!reduced && 'IntersectionObserver' in window) {
    const fo = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target;
      if (e.isIntersecting) { if (v.preload === 'none') { v.preload = 'auto'; v.load(); } v.play().catch(() => {}); }
      else v.pause();
    }), { threshold: 0.25 });
    films.forEach(v => fo.observe(v));
  }
  document.querySelectorAll('.has-film').forEach(el => {
    const v = el.querySelector('video.step-film');
    if (!v || reduced) return;
    el.addEventListener('mouseenter', () => { if (v.preload === 'none') { v.preload = 'auto'; v.load(); } v.play().catch(() => {}); });
    el.addEventListener('mouseleave', () => v.pause());
  });
})();
