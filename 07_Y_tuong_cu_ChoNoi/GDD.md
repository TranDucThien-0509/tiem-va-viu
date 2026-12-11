# Game Design Document: Chợ Nổi Hỗn Loạn

> Đề xuất mới của Claude (thay cho ý tưởng cũ, đã lưu ở `06_Y_tuong_cu_DaHanhBachQuy`). Có thể chỉnh sửa mọi chi tiết.

## 1. Tổng quan
- **Logline:** 2-4 người chơi cùng chèo xuồng, nấu và bán hàng ở chợ nổi miền Tây trong khi thuyền bị dòng nước, sóng và khách hàng khó tính làm cho hỗn loạn.
- **Thể loại:** Co-op party, quản lý thời gian (cùng nhóm với Overcooked).
- **Nền tảng:** PC (Godot/Unity), chơi cùng máy (couch co-op) với tay cầm/bàn phím; prototype đầu bằng bài và token trên bàn.
- **Đối tượng:** Nhóm bạn 15-35 tuổi, người chơi casual, gia đình.
- **Phong cách:** 2D hoạt hình màu sắc rực rỡ, nhìn từ trên xuống; nhạc vọng cổ/dân ca pha điện tử vui nhộn.
- **USP:** (1) Bối cảnh chợ nổi Việt Nam hiếm có; (2) cơ chế "thuyền trôi" - bản đồ di chuyển liên tục, người chơi phải phối hợp chèo và bán cùng lúc; (3) khách hàng có tính cách (khó tính, vội, hay mặc cả).

## 2. Trải nghiệm mục tiêu
- Vui nhộn, la hét, phối hợp; thất bại thì buồn cười chứ không bực.
- Cảm giác làm việc nhóm thật sự: ai cũng có vai trò.
- Tự hào văn hóa: món ăn, trái cây, tiếng rao quen thuộc.

**MDA**
- Mechanics: nhiệm vụ nấu/bán, thuyền trôi, giới hạn dụng cụ, đơn hàng có hạn.
- Dynamics: phân vai tự phát, giao tiếp, hoảng loạn khi nhiều đơn dồn.
- Aesthetics: kết nối xã hội (fellowship), hài hước, thử thách.

## 3. Core Loop
- **Vòng ngắn (giây):** Nhận đơn -> lấy nguyên liệu -> chế biến -> giao khách.
- **Vòng trung (một màn 3-4 phút):** Phục vụ càng nhiều đơn càng tốt trước khi hết giờ -> nhận 1-3 sao.
- **Vòng dài:** Kiếm sao và tiền để nâng cấp thuyền, mở khóa món mới và vùng mới (Cái Răng, Phong Điền, Cà Mau...).

## 4. Cơ chế chơi
- **Điều khiển:** Di chuyển, nhặt/thả, thao tác (thái, nấu, rót); nút "rao hàng" để thu hút khách.
- **Vai trò (tự do, không cố định):** người chèo thuyền, người nấu, người giao hàng.
- **Thuyền trôi:** thuyền chính trôi theo dòng; khi gần các thuyền khác, người chơi bắc ván sang giao hàng. Dòng nước đổi hướng làm thuyền xoay, mọi vật dụng trượt.
- **Đơn hàng:** hiển thị trên bảng; có hạn thời gian; trễ thì mất điểm và khách rời đi.
- **Khách hàng:** 4 loại - thường, vội (thời gian ngắn, thưởng cao), khó tính (yêu cầu thêm), du khách (trả hậu nhưng đòi hỏi món lạ).
- **Điều kiện:** hết giờ tính sao theo doanh thu; không có thua cứng ở các màn đầu.

## 5. Tiến trình và độ khó
- **Onboarding:** màn 1-3 chỉ một món, một vai trò; mỗi màn thêm một cơ chế (thuyền trôi, sóng, khách khó tính).
- **Độ khó:** tăng bằng số đơn song song và chướng ngại, không bằng điều khiển phức tạp.
- **Tiến bộ:** nâng cấp thuyền (chèo nhanh hơn, bếp rộng hơn), trang trí, cổng "chế độ thử thách" cho người chơi giỏi.
- **Hỗ trợ:** tùy chọn kéo dài thời gian cho người mới.

## 6. Nội dung
- **Món (MVP):** bún riêu, hủ tiếu, trái cây cắt, nước mía, bánh xèo.
- **Vùng:** Cái Răng (hướng dẫn), Phong Điền (sóng lớn), Cà Mau (mưa và mất tầm nhìn).
- **Nhân vật:** 4 nhân vật tùy chọn (bà Sáu, chú Tư, cô Hai, cậu út) chỉ khác ngoại hình và tiếng rao.
- **Số lượng MVP:** 6 màn, 5 món, 3 loại khách, 3 sự kiện nước.

## 7. UI/UX
- **Luồng:** Menu -> Chọn vùng/màn -> Chọn nhân vật -> Màn chơi -> Kết quả sao -> Nâng cấp.
- **HUD:** đồng hồ, bảng đơn hàng, điểm, thanh kiên nhẫn của khách.
- **Feedback:** âm thanh tiếng rao khi giao đúng, nước bắn khi thuyền va, biểu tượng nổi khi sai món.
- **Khả năng tiếp cận:** hỗ trợ người mù màu bằng biểu tượng và hình dạng.

## 8. Kỹ thuật và phạm vi
- **Công cụ:** Godot 4 hoặc Unity.
- **MVP:** 2 người chơi, 3 màn, 3 món, cơ chế thuyền trôi cơ bản.
- **Rủi ro:** vật lý thuyền khó cân bằng (dùng mô phỏng đơn giản, trôi theo đường định sẵn); phạm vi nghệ thuật (dùng tilemap và sprite tái sử dụng); co-op khó test một mình (có bot hỗ trợ đơn giản).

## 9. Kế hoạch playtest
- **Câu hỏi:** Có tạo tiếng cười và giao tiếp không? Cơ chế thuyền trôi làm vui hơn hay bực hơn? Độ khó có công bằng cho người mới?
- **Cách làm:** 3-4 nhóm bạn, mỗi nhóm 2-3 màn; quan sát tiếng nói, thời điểm cãi nhau, và hỏi cảm xúc cuối buổi.

## 10. Monetization
- Premium giá thấp hoặc miễn phí cho đồ án; DLC vùng mới nếu mở rộng.
