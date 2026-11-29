// Thư viện ảnh cho từng căn.
// Cách thêm ảnh: đặt file vào images/<thư mục>/ và đặt tên 1.jpg, 2.jpg, 3.jpg...
// liên tục, không bỏ số. Web tự dò và hiện hết, không cần sửa code.
const MAX_PHOTOS = 30;

// Dò ảnh 1.jpg, 2.jpg... cho đến khi gặp số không có file.
function probe(src) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = src;
  });
}

async function findPhotos(folder) {
  const list = [];
  for (let i = 1; i <= MAX_PHOTOS; i++) {
    const src = `images/${folder}/${i}.jpg`;
    if (!(await probe(src))) break;
    list.push(src);
  }
  return list;
}

// ---------- Lightbox xem ảnh lớn ----------
const lb = document.querySelector('.lightbox');
const lbImg = lb.querySelector('img');
const lbCount = lb.querySelector('.lightbox__count');
let lbList = [], lbIndex = 0;

function lbShow(i) {
  lbIndex = (i + lbList.length) % lbList.length;
  lbImg.src = lbList[lbIndex].src;
  lbImg.alt = lbList[lbIndex].alt;
  lbCount.textContent = `${lbList[lbIndex].alt} · ${lbIndex + 1}/${lbList.length}`;
}
function lbOpen(list, i) {
  lbList = list; lb.hidden = false; document.body.style.overflow = 'hidden'; lbShow(i);
}
function lbClose() { lb.hidden = true; document.body.style.overflow = ''; }

lb.querySelector('.lightbox__close').onclick = lbClose;
lb.querySelector('.lightbox__prev').onclick = () => lbShow(lbIndex - 1);
lb.querySelector('.lightbox__next').onclick = () => lbShow(lbIndex + 1);
lb.addEventListener('click', e => { if (e.target === lb) lbClose(); });
document.addEventListener('keydown', e => {
  if (lb.hidden) return;
  if (e.key === 'Escape') lbClose();
  if (e.key === 'ArrowLeft') lbShow(lbIndex - 1);
  if (e.key === 'ArrowRight') lbShow(lbIndex + 1);
});
addSwipe(lb, () => lbShow(lbIndex + 1), () => lbShow(lbIndex - 1));

// Chỉ coi là vuốt ảnh khi vuốt ngang rõ ràng (ngang > 1,5 lần dọc).
// Lướt trang theo chiều dọc sẽ không làm đổi ảnh.
function addSwipe(el, onLeft, onRight) {
  let x0 = null, y0 = null;
  el.addEventListener('touchstart', e => {
    if (e.touches.length !== 1) { x0 = null; return; }
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
  }, { passive: true });
  el.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    const dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) (dx < 0 ? onLeft : onRight)();
    x0 = null;
  }, { passive: true });
  el.addEventListener('touchcancel', () => { x0 = null; }, { passive: true });
}

// ---------- Gallery trong từng thẻ căn ----------
async function buildGallery(el) {
  const folders = el.dataset.folders.split(',');
  const labels = el.dataset.labels.split(',');
  const sets = await Promise.all(folders.map(findPhotos));

  el.innerHTML = `
    <div class="gallery__main">
      <img alt="" hidden>
      <span class="gallery__empty">Ảnh đang cập nhật</span>
      <span class="gallery__label"></span>
      <button class="gallery__nav gallery__prev" aria-label="Ảnh trước">‹</button>
      <button class="gallery__nav gallery__next" aria-label="Ảnh sau">›</button>
      <span class="gallery__count"></span>
    </div>
    ${folders.length > 1 ? `<div class="gallery__tabs">${labels.map((l, i) =>
      `<button data-i="${i}">${l}</button>`).join('')}</div>` : ''}
    <div class="gallery__thumbs"></div>`;

  const main = el.querySelector('.gallery__main');
  const img = main.querySelector('img');
  const empty = main.querySelector('.gallery__empty');
  const label = main.querySelector('.gallery__label');
  const count = main.querySelector('.gallery__count');
  const thumbs = el.querySelector('.gallery__thumbs');
  const tabs = el.querySelectorAll('.gallery__tabs button');
  let set = 0, idx = 0;

  const current = () => sets[set].map(src => ({ src, alt: labels[set] }));

  function show(i) {
    const list = sets[set];
    label.textContent = labels[set];
    main.classList.toggle('is-single', list.length < 2);
    if (!list.length) {
      img.hidden = true; empty.hidden = false; count.textContent = ''; thumbs.innerHTML = '';
      return;
    }
    idx = (i + list.length) % list.length;
    img.hidden = false; empty.hidden = true;
    img.src = list[idx];
    img.alt = `${labels[set]} - ảnh ${idx + 1}`;
    count.textContent = `${idx + 1}/${list.length}`;
    thumbs.querySelectorAll('img').forEach((t, k) => t.classList.toggle('active', k === idx));
    // Chỉ cuộn ngang dải ảnh nhỏ (không dùng scrollIntoView vì nó có thể làm cả trang nhảy)
    const t = thumbs.children[idx];
    if (t) thumbs.scrollLeft = t.offsetLeft - thumbs.offsetLeft - (thumbs.clientWidth - t.offsetWidth) / 2;
  }

  function selectSet(s) {
    set = s;
    tabs.forEach((t, k) => t.classList.toggle('active', k === s));
    thumbs.innerHTML = sets[s].map((src, k) =>
      `<img src="${src}" alt="${labels[s]} - ảnh ${k + 1}" loading="lazy" data-k="${k}">`).join('');
    show(0);
  }

  main.querySelector('.gallery__prev').onclick = e => { e.stopPropagation(); show(idx - 1); };
  main.querySelector('.gallery__next').onclick = e => { e.stopPropagation(); show(idx + 1); };
  img.onclick = () => lbOpen(current(), idx);
  thumbs.onclick = e => { if (e.target.dataset.k) show(+e.target.dataset.k); };
  tabs.forEach(t => t.onclick = () => selectSet(+t.dataset.i));
  addSwipe(main, () => show(idx + 1), () => show(idx - 1));

  selectSet(0);
}

// Chỉ dò ảnh khi thẻ căn sắp hiện trên màn hình, để trang đầu tải nhanh.
const io = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) { io.unobserve(en.target); buildGallery(en.target); }
  });
}, { rootMargin: '300px' });
document.querySelectorAll('.gallery').forEach(g => io.observe(g));
