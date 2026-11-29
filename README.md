# Cozy Living Home – Website

Website giới thiệu Cozy Living Home Đà Lạt. HTML/CSS/JS thuần, không cần build, chạy miễn phí trên GitHub Pages.

## Cấu trúc

```
index.html      Trang chính (nội dung, SEO, schema LodgingBusiness)
css/style.css   Giao diện
js/main.js      Menu mobile + form hỏi phòng gửi Zalo
js/gallery.js   Thư viện ảnh nhiều tấm cho từng căn + xem ảnh lớn
images/         Ảnh (xem mục "Thêm ảnh" bên dưới)
```

## Xem thử trên máy

Mở trực tiếp `index.html` bằng trình duyệt.

## Đưa lên web (Netlify, miễn phí)

Web chạy tại https://cozylivinghome.netlify.app/ – Netlify tự deploy mỗi khi nhánh `main` có code mới. Không bật thêm GitHub Pages để tránh trùng nội dung.

## Cách cũ: GitHub Pages (không dùng nữa)

1. Merge nhánh code vào `main`.
2. Vào repo trên GitHub → **Settings → Pages**.
3. **Source**: Deploy from a branch → Branch `main`, thư mục `/ (root)` → Save.
4. Sau 1–2 phút web chạy tại `https://hangho2709.github.io/cozyvilla/`.

Lưu ý: GitHub Pages miễn phí yêu cầu repo **public**.

## Thêm ảnh

Mỗi căn có một thư mục riêng. Đặt ảnh vào và đặt tên **1.jpg, 2.jpg, 3.jpg...** liên tục, không bỏ số (thiếu số 3 thì web dừng ở ảnh 2). Mỗi căn tối đa 30 ảnh. Không cần sửa code, web tự hiện đủ.

```
images/hero.jpg        Ảnh nền đầu trang (1920×1080)
images/can-1/          Căn 1
images/can-2/          Căn 2
images/can-3/          Căn 3
images/can-4/          Căn 4
images/can-5/          Căn 5
images/can-6/          Căn 6
images/nguyen-khu/     Toàn khu, sảnh chung
```

- Ảnh **1.jpg** là ảnh bìa của căn, nên chọn ảnh đẹp nhất.
- Đuôi file phải là `.jpg` viết thường (không phải `.JPG`, `.png`).
- Nén ảnh trước khi đưa lên: chiều ngang khoảng 1600px, dưới 300KB mỗi ảnh. Dùng https://squoosh.app (miễn phí) hoặc https://bulkresizephotos.com để nén nhiều ảnh một lúc. Ảnh gốc 20–40MB sẽ làm web rất chậm.

## Sửa nội dung

- Thông tin căn, dịch vụ, chính sách: sửa trong `index.html`.
- Không đưa mật khẩu wifi, link Google Sheet lịch phòng hay link Drive nội bộ lên web.
