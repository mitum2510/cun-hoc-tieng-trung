# Cún Học Tiếng Trung 🐶

Web app học tiếng Trung kiểu vừa học vừa chơi, dành cho sinh viên ngành quản lý nhà hàng – khách sạn (mục tiêu giao tiếp thực tế, hướng tới HSK 5).

## Tính năng (Đợt 1)
- Bản đồ 4 "đảo" chủ đề: Lễ tân – Nhận phòng, Nhà hàng – Gọi món, Phục vụ – Xử lý phàn nàn, Thanh toán – Tiễn khách
- Mỗi đảo 5 chặng: Học từ (thẻ mở rộng: đồng nghĩa, trái nghĩa, ngữ cảnh, câu ví dụ công việc/đời sống, từ dễ nhầm), Luyện viết (Apple Pencil, thứ tự nét), Ghép cặp, Thử thách, Hội thoại (nghe → viết lại → nói theo)
- Ôn tập lặp lại ngắt quãng, sổ "Từ của tôi", trang theo dõi tiến độ, chuỗi ngày học, mục tiêu mỗi ngày

## Tính năng (Đợt 2)
- Đảo 5 "Ngữ pháp HSK 3–4": 11 mẫu câu hay dùng trong nghề (把, 被, 是…的, 一…就…, 虽然…但是…, 如果…就…, 除了…以外, bổ ngữ kết quả, bổ ngữ xu hướng, 越来越, 比), mỗi mẫu có giải thích, công thức, lỗi sinh viên Việt hay mắc và câu ví dụ có nút nghe. Chặng: Học mẫu câu, Xếp câu (chạm hoặc kéo-thả), Đúng hay sai, Điền mẫu câu
- Đảo 6 "Ôn lại Hán ngữ 1–4": 3 bài kiểm tra nhanh, tổng 60 từ thông dụng (danh sách tự soạn). Từ sai vào Ôn tập, từ đúng cộng vào số "từ đã biết"
- Hai mini-game cho mọi đảo: Bắt chữ rơi (gõ pinyin không dấu để bắn chữ, có cấp, tim, điểm) và Đoán thanh điệu
- Chặng Nghe hiểu cho 4 đảo cũ: nghe cuộc gọi hoặc thông báo rồi trả lời trắc nghiệm bằng tiếng Việt

## Cấu trúc
| File | Nội dung |
|---|---|
| `index.html` | Giao diện, CSS, sticker SVG |
| `app.js` | Toàn bộ logic app |
| `data.js` | Từ vựng và hội thoại Đợt 1 (thêm chủ đề mới ở đây) |
| `data2.js` | Nội dung Đợt 2: ngữ pháp, 60 từ ôn tập, bài nghe hiểu |
| `strokes.json` | Dữ liệu nét chữ cho các chữ Hán trong app |

## Chạy
Trang tĩnh, không cần build: mở qua GitHub Pages hoặc chạy `python3 -m http.server` (hoặc `ruby -run -e httpd . -p 8000`) rồi vào `http://localhost:8000`.

Khi chạy ngoài Claude, tiến độ lưu trong trình duyệt (localStorage), giọng đọc dùng giọng tiếng Trung của thiết bị, và phần "Nhờ Claude chấm / mở rộng" tự chuyển sang tự so với bản gốc. Khi mở như artifact trong Claude, app dùng thêm đồng bộ, giọng đọc và chấm bài của Claude.

## Ghi công
- Luyện viết: [Hanzi Writer](https://hanziwriter.org) (MIT)
- Dữ liệu nét chữ: [hanzi-writer-data](https://github.com/chanind/hanzi-writer-data), dựa trên Make Me a Hanzi, giấy phép Arphic Public License (xem `ARPHICPL.txt`)
