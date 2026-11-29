// Menu mobile
const toggle = document.querySelector('.nav__toggle');
const links = document.querySelector('.nav__links');
toggle.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
});
links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));

document.getElementById('year').textContent = new Date().getFullYear();

// Form hỏi phòng: soạn sẵn tin nhắn, copy vào clipboard rồi mở Zalo
// (Zalo không hỗ trợ điền sẵn nội dung qua link, nên khách chỉ cần dán.)
document.getElementById('quick-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const [y, m, d] = f.get('checkin').split('-');
  const msg = `Chào Cozy Living Home, mình muốn hỏi phòng trống: nhận phòng ${d}/${m}/${y}, ở ${f.get('nights')} đêm, ${f.get('guests')} khách.`;
  const hint = document.getElementById('form-hint');
  try {
    await navigator.clipboard.writeText(msg);
    hint.textContent = 'Đã copy tin nhắn. Dán vào khung chat Zalo vừa mở nhé!';
  } catch {
    hint.textContent = 'Hãy copy tin nhắn này gửi Zalo: ' + msg;
  }
  window.open('https://zalo.me/0898000068', '_blank', 'noopener');
});
