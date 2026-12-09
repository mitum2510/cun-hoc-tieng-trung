# Cún Học Tiếng Trung 🐶

Web app học tiếng Trung kiểu vừa học vừa chơi, dành cho sinh viên ngành quản lý nhà hàng – khách sạn (mục tiêu giao tiếp thực tế, hướng tới HSK 5).

## Tính năng (Đợt 1)
- Bản đồ 4 "đảo" chủ đề: Lễ tân – Nhận phòng, Nhà hàng – Gọi món, Phục vụ – Xử lý phàn nàn, Thanh toán – Tiễn khách
- Mỗi đảo 5 chặng: Học từ (thẻ mở rộng: đồng nghĩa, trái nghĩa, ngữ cảnh, câu ví dụ công việc/đời sống, từ dễ nhầm), Luyện viết (Apple Pencil, thứ tự nét), Ghép cặp, Thử thách, Hội thoại (nghe → viết lại → nói theo)
- Ôn tập lặp lại ngắt quãng, sổ "Từ của tôi", trang theo dõi tiến độ, chuỗi ngày học, mục tiêu mỗi ngày

## Cấu trúc
| File | Nội dung |
|---|---|
| `index.html` | Giao diện, CSS, sticker SVG |
| `app.js` | Toàn bộ logic app |
| `data.js` | Từ vựng và hội thoại (thêm chủ đề mới ở đây) |
| `strokes.json` | Dữ liệu nét chữ cho các chữ Hán trong app |

## Chạy
Trang tĩnh, không cần build: mở qua GitHub Pages hoặc chạy `python3 -m http.server` rồi vào `http://localhost:8000`.

Khi chạy ngoài Claude, tiến độ lưu trong trình duyệt (localStorage), giọng đọc dùng giọng tiếng Trung của thiết bị, và phần "Nhờ Claude chấm / mở rộng" tự chuyển sang tự so với bản gốc. Khi mở như artifact trong Claude, app dùng thêm đồng bộ, giọng đọc và chấm bài của Claude.

## Ghi công
- Luyện viết: [Hanzi Writer](https://hanziwriter.org) (MIT)
- Dữ liệu nét chữ: [hanzi-writer-data](https://github.com/chanind/hanzi-writer-data), dựa trên Make Me a Hanzi, giấy phép Arphic Public License (xem `ARPHICPL.txt`)
