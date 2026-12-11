# Tiệm Vá Víu - game web

Mở `index.html` bằng trình duyệt (Chrome/Edge) là chơi được, không cần cài đặt. Có mạng thì chữ hiển thị bằng font Be Vietnam Pro; không có mạng sẽ dùng font hệ thống.

## Cấu trúc
| File | Nội dung |
|---|---|
| `js/core.js` | Canvas, vòng lặp, chuột, âm thanh tổng hợp (WebAudio), lưu game (localStorage) |
| `js/art.js` | Vẽ chung: nhân vật, bóng thoại, vân vải denim/da/lưới, vân gỗ, nút áo, icon |
| `js/items.js` | 3 món đồ (áo khoác, giày, túi da) và các vùng hư hỏng |
| `js/tasks.js` | 5 kỹ năng: tẩy vết bẩn, pha màu & sơn, khâu, dán & ép, đo & in 3D |
| `js/bench.js` | Bàn làm việc: camera lia/zoom/xoay giữa khu sản phẩm, khay màu, máy in |
| `js/shop.js` | Cửa hàng: khách ra vào, quầy, ghế chờ, kệ vật tư, bảng đơn, chu kỳ ngày |
| `js/main.js` | Màn hình chính, hướng dẫn |

## Vòng lặp chơi
Khách vào quầy, bạn nhận đơn. Ở bàn làm việc, sửa từng hư hỏng. Khách ra quầy nhận đồ và trả tiền theo chất lượng. Dùng tiền mua vật tư (dung dịch, keo, chỉ màu, nhựa in). Ngày sau đồ khó hơn.
