# Game Design Document: Tiệm Phục Chế (tên tạm)

> Đề xuất của Claude cho ý tưởng "game phục chế đồ cổ". Các ý tưởng trước đã được lưu trong thư mục 06 và 07. Có thể chỉnh sửa mọi chi tiết.

## 1. Tổng quan
- **Logline:** Bạn thừa kế một tiệm phục chế đồ cổ; mỗi món đồ hỏng mang một bí mật, và cách bạn làm sạch, sửa chữa, tìm hiểu nguồn gốc sẽ hé lộ câu chuyện của chủ cũ.
- **Thể loại:** Simulation thư giãn kết hợp puzzle và khám phá (cozy / satisfying).
- **Nền tảng:** PC (Godot/Unity), điều khiển bằng chuột; có thể mở rộng sang mobile/cảm ứng.
- **Đối tượng:** Người chơi casual 15-40 tuổi thích game thư giãn, kể chuyện, văn hóa và lịch sử.
- **Phong cách:** 2D hoặc 3D low-poly ấm áp, ánh sáng vàng của xưởng gỗ; nhạc nhẹ, âm thanh chà, mài, lau chân thực (ASMR).
- **USP:** (1) Phục chế nhiều chất liệu đồ cổ Việt Nam (gốm Bát Tràng, tranh dân gian, đồ đồng, đồ gỗ sơn mài) với quy trình có thật; (2) mỗi món đồ có câu chuyện được "mở khóa" qua chính hành động phục chế; (3) có yếu tố điều tra - xác định niên đại và giả/thật.

## 2. Trải nghiệm mục tiêu
- Thỏa mãn khi biến món đồ cũ kỹ thành mới (before/after).
- Bình yên, tập trung, không bị áp lực thời gian.
- Tò mò, khám phá câu chuyện đằng sau từng món đồ.
- Học được kiến thức thật về chất liệu và bảo tồn.

**MDA**
- Mechanics: công cụ, chất liệu, các bước phục chế, kiểm tra, ghép mảnh.
- Dynamics: người chơi thử, quan sát phản ứng chất liệu, chọn cách làm (bảo tồn hay làm mới).
- Aesthetics: thỏa mãn giác quan (sensation), khám phá (discovery), kể chuyện (narrative), thư giãn.

## 3. Core Loop
- **Vòng ngắn (phút):** Quan sát món đồ -> chọn công cụ -> làm sạch/sửa một phần -> thấy kết quả tức thì.
- **Vòng trung (một món đồ):** Nhận đồ -> kiểm tra -> lập kế hoạch -> phục chế -> trưng bày/trả khách -> nhận tiền và phần thưởng câu chuyện.
- **Vòng dài:** Dùng tiền nâng cấp xưởng, mở công cụ và kỹ thuật mới, nhận đơn khó hơn và hé lộ cốt truyện chính của tiệm.

## 4. Cơ chế chơi
- **Điều khiển:** Chuột (kéo công cụ, chà, quét, dán), xoay món đồ 360 độ, kính lúp để soi chi tiết.
- **Giai đoạn phục chế (mỗi món):**
  1. **Khám nghiệm:** soi kính lúp, dùng đèn UV, tìm vết nứt, mối mọt, dấu niên đại.
  2. **Làm sạch:** chà bụi, tẩy gỉ, rửa; chọn sai dung môi sẽ làm hỏng lớp men/sơn.
  3. **Sửa chữa:** dán mảnh gốm, vá gỗ, nắn đồng; mini-game ghép mảnh và canh lực.
  4. **Hoàn thiện:** phủ bảo vệ, tô màu bổ sung (tùy chọn giữ nguyên hay phục dựng).
- **Lựa chọn đạo đức bảo tồn:** giữ dấu vết thời gian (điểm giá trị sưu tầm cao) hay làm như mới (điểm khách hài lòng cao); mỗi khách ưa thích khác nhau.
- **Thua/hỏng:** hỏng món đồ thì mất uy tín (không phải game over); có thể làm lại bằng đồ khác.
- **Tài nguyên:** tiền, uy tín, vật liệu (keo, sơn, dung môi), thời gian trong ngày (số lượt làm).
- **Cân bằng:** mỗi món có "ngân sách hư hại" rõ ràng; sai lầm nhỏ có thể sửa, sai lầm lớn thì không thể hoàn tác.

## 5. Tiến trình và độ khó
- **Onboarding:** món đầu là bình gốm đơn giản chỉ cần lau và dán 3 mảnh; mỗi món sau thêm một kỹ thuật.
- **Độ khó:** tăng bằng độ tinh vi (chất liệu nhiều lớp, hư hại phức tạp), không bằng phản xạ nhanh.
- **Tiến bộ:** xưởng mở rộng (bàn làm gỗ, tủ hóa chất, phòng soi UV), sổ tay kiến thức, huy hiệu thợ.
- **Chế độ hỗ trợ:** gợi ý công cụ, hoàn tác không giới hạn ở chế độ "thư giãn".

## 6. Nội dung
- **Cốt truyện:** người chơi kế thừa tiệm từ ông ngoại; mỗi món đồ có thư, ảnh hoặc dấu vết dẫn dần đến bí mật gia đình và một món đồ thất lạc.
- **Nhóm món đồ (MVP):** bình gốm men lam, tranh Đông Hồ bị ẩm mốc, khay sơn mài, đèn đồng.
- **Nhân vật:** khách quen (cụ già sưu tầm, sinh viên mỹ thuật, thương nhân đồ giả), người thầy cũ của ông.
- **Hệ thống điều tra:** xác định niên đại bằng dấu men, đóng dấu, lớp sơn; phân biệt hàng thật/giả.
- **Số lượng MVP:** 8 món đồ, 4 chất liệu, 10 công cụ, 1 tuyến truyện ngắn.

## 7. UI/UX
- **Luồng:** Menu -> Xưởng (hub) -> Chọn đơn -> Bàn làm việc -> Kết quả (trước/sau) -> Sổ tay/Nâng cấp.
- **HUD:** thanh công cụ, chỉ báo độ sạch/độ hư hại, sổ tay manh mối.
- **Feedback:** âm thanh chà xát, hiệu ứng bụi bay, ánh sáng bóng lên khi hoàn tất; ảnh before/after để chia sẻ.
- **Khả năng tiếp cận:** điều khiển bằng một tay, tùy chọn cường độ âm thanh, chế độ tương phản cao.

## 8. Kỹ thuật và phạm vi
- **Công cụ:** Godot 4 (shader để vẽ lớp bụi/gỉ có thể chà bỏ); Unity là phương án khác.
- **Kỹ thuật chính:** texture mask động cho lớp bẩn, hệ thống ghép mảnh bằng snapping.
- **MVP:** 3 món (gốm, tranh, đồng), 4 công cụ, đủ 4 giai đoạn, 1 cốt truyện ngắn.
- **Rủi ro:** shader/mask khó làm đẹp (dùng 2D để giảm rủi ro); nhàm chán nếu quy trình lặp lại (thêm biến thể hư hại và câu chuyện); độ chính xác kiến thức (tham khảo tài liệu bảo tàng, ghi rõ nguồn).

## 9. Kế hoạch playtest
- **Câu hỏi:** Chà và sửa có thật sự "đã tay" không? Người chơi có tò mò câu chuyện không? Quyết định bảo tồn hay làm mới có ý nghĩa không?
- **Cách làm:** 5-8 người, quan sát nét mặt và độ tập trung, đo thời gian mỗi món, bảng khảo sát về độ thỏa mãn và độ hiểu quy trình.

## 10. Monetization
- Premium giá thấp hoặc miễn phí cho đồ án; DLC thêm gói đồ cổ theo vùng/niên đại.
