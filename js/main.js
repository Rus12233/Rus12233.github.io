{
  // mobile menu
  const btn = document.querySelector('.navbtn');
  const menu = document.querySelector('.menu');
  if (btn && menu) {
    btn.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
  }

  // galleries: <div class="gal" data-list='[["file","title","caption"],...]' data-name="...">
  const galleries = [];
  for (const root of document.querySelectorAll('.gal[data-list]')) {
    let list = [];
    try { list = JSON.parse(root.dataset.list); } catch (e) { continue; }
    const name = root.dataset.name || '';
    const box = root.querySelector('.shots');
    const tabs = root.querySelector('.tabs');
    const cap = root.querySelector('.cap');
    for (const [f, t] of list) {
      const fig = document.createElement('figure');
      const img = document.createElement('img');
      img.src = 'img/' + f + '.jpg';
      img.alt = name + ' ' + t + ' 화면 시안';
      img.loading = 'lazy';
      fig.appendChild(img);
      box.appendChild(fig);
    }
    list.forEach(([, t], i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.i = i; b.textContent = t;
      tabs.appendChild(b);
    });
    const arr = document.createElement('span');
    arr.className = 'arr';
    arr.innerHTML = '<button type="button" data-step="-1" aria-label="이전 화면">‹</button><button type="button" data-step="1" aria-label="다음 화면">›</button>';
    tabs.appendChild(arr);
    let cur = 0;
    const sel = i => {
      cur = i;
      tabs.querySelectorAll('[role=tab]').forEach((b, j) => b.setAttribute('aria-selected', String(j === i)));
      if (cap) cap.textContent = list[i][2] || '';
    };
    const go = i => {
      i = (i + list.length) % list.length;
      box.scrollTo({ left: box.clientWidth * i, behavior: 'smooth' });
      sel(i);
    };
    tabs.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.step) go(cur + Number(b.dataset.step)); else go(Number(b.dataset.i));
    });
    let t;
    box.addEventListener('scroll', () => {
      clearTimeout(t);
      t = setTimeout(() => sel(Math.round(box.scrollLeft / box.clientWidth)), 80);
    }, { passive: true });
    sel(0);
    galleries.push({ root, go, get cur() { return cur; } });
  }
  document.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    for (const g of galleries) {
      const r = g.root.getBoundingClientRect();
      if (r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.3) {
        g.go(g.cur + (e.key === 'ArrowRight' ? 1 : -1));
        break;
      }
    }
  });
}
