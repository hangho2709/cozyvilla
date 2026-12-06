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

// ---------- Gửi cả bộ ảnh của một căn ----------
// Trình duyệt không cho copy nhiều ảnh vào clipboard, nên:
// - Điện thoại: mở bảng chia sẻ của máy -> chọn Zalo / Messenger -> gửi một lần cả bộ ảnh.
// - Máy tính: tải toàn bộ ảnh về để kéo thả vào khung chat.
const fileCache = {};
function loadFiles(folder, list) {
  fileCache[folder] ??= Promise.all(list.map(async (src, k) => {
    const blob = await (await fetch(src)).blob();
    return new File([blob], `cozy-${folder}-${k + 1}.jpg`, { type: 'image/jpeg' });
  }));
  return fileCache[folder];
}

const canShareFiles = (() => {
  try { return !!navigator.canShare && navigator.canShare({ files: [new File([''], 't.jpg', { type: 'image/jpeg' })] }); }
  catch { return false; }
})();
// Chỉ dùng bảng chia sẻ trên thiết bị cảm ứng; trên máy tính bảng chia sẻ thường không có Zalo.
const useShare = canShareFiles && matchMedia('(pointer: coarse)').matches;

async function sendPhotos(folder, label, list, statusEl) {
  const say = t => { statusEl.textContent = t; };
  if (!list.length) return;
  say('Đang chuẩn bị ảnh…');
  let files;
  try { files = await loadFiles(folder, list); }
  catch { delete fileCache[folder]; say('Không tải được ảnh, kiểm tra mạng rồi thử lại.'); return; }

  if (useShare) {
    try {
      await navigator.share({ files });
      say('');
    } catch (err) {
      if (err.name === 'AbortError') say('');
      else say('Ảnh đã sẵn sàng, bấm nút thêm lần nữa để chọn Zalo / Messenger.');
    }
    return;
  }

  // Máy tính: tải từng ảnh (trình duyệt có thể hỏi "Cho phép tải nhiều tệp" – chọn Cho phép)
  for (const f of files) {
    const url = URL.createObjectURL(f);
    const a = Object.assign(document.createElement('a'), { href: url, download: f.name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    await new Promise(r => setTimeout(r, 250));
  }
  say(`Đã tải ${files.length} ảnh ${label}. Mở Zalo / Messenger, kéo thả các ảnh vào khung chat.`);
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
    <div class="gallery__thumbs"></div>
    <div class="gallery__send">
      <button type="button" class="send-btn" hidden>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>
        <span></span>
      </button>
      <p class="send-status" aria-live="polite"></p>
    </div>`;

  const main = el.querySelector('.gallery__main');
  const img = main.querySelector('img');
  const empty = main.querySelector('.gallery__empty');
  const label = main.querySelector('.gallery__label');
  const count = main.querySelector('.gallery__count');
  const thumbs = el.querySelector('.gallery__thumbs');
  const tabs = el.querySelectorAll('.gallery__tabs button');
  const sendBtn = el.querySelector('.send-btn');
  const sendStatus = el.querySelector('.send-status');
  let set = 0, idx = 0;

  function updateSendBtn() {
    const n = sets[set].length;
    sendBtn.hidden = !n;
    sendStatus.textContent = '';
    sendBtn.querySelector('span').textContent = useShare
      ? `Gửi ${n} ảnh ${labels[set]} qua Zalo / Messenger`
      : `Tải ${n} ảnh ${labels[set]} để gửi Zalo / Messenger`;
  }
  // Bắt đầu tải ảnh ngay khi chạm nút, để lúc mở bảng chia sẻ ảnh đã sẵn sàng.
  sendBtn.addEventListener('pointerdown', () => { if (sets[set].length) loadFiles(folders[set], sets[set]).catch(() => {}); });
  sendBtn.onclick = async () => {
    if (sendBtn.disabled) return;
    sendBtn.disabled = true;
    try { await sendPhotos(folders[set], labels[set], sets[set], sendStatus); }
    finally { sendBtn.disabled = false; }
  };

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
    updateSendBtn();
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
