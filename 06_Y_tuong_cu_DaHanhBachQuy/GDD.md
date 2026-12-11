# Game Design Document: Dạ Hành Bách Quỷ

> Đây là đề xuất của Claude để bạn chỉnh sửa. Tên, bối cảnh và số liệu đều có thể thay đổi.

## 1. Tổng quan
- **Logline:** Một đạo sĩ làng quê dùng bùa chú làm vũ khí, vượt qua một đêm dài đầy ma quỷ dân gian Việt Nam để cứu ngôi làng trước khi trời sáng.
- **Thể loại:** Roguelike deck-builder (xây bộ bài, đánh theo lượt).
- **Nền tảng:** PC (Unity hoặc Godot); bản prototype đầu tiên chơi bằng bài giấy.
- **Đối tượng:** Người chơi 16-30 tuổi thích chiến thuật, game ngắn phiên (20-30 phút/lượt), quan tâm văn hóa dân gian Việt.
- **Phong cách:** 2D vẽ tay, tranh dân gian Đông Hồ kết hợp mực tàu; nhạc nền dùng nhạc cụ truyền thống (đàn bầu, sáo, trống).
- **USP:** (1) Bối cảnh ma quỷ dân gian Việt hiếm gặp trong thể loại; (2) hệ thống "Âm - Dương" khiến mỗi lá bài có hai mặt, buộc người chơi cân nhắc thay vì chỉ ghép combo.

## 2. Trải nghiệm mục tiêu
- Căng thẳng có kiểm soát: luôn thấy đòn kế tiếp của kẻ địch và phải lên kế hoạch.
- Cảm giác "thông minh" khi tìm ra combo bùa.
- Hồi hộp rủi ro - phần thưởng khi lật mặt Âm của bài.
- Gợi sự tò mò và tự hào văn hóa khi gặp các con ma quen thuộc (ma da, ma trơi, quỷ nhập tràng...).

**MDA**
- Mechanics: rút bài, năng lượng, mặt Âm/Dương, thanh Âm Khí.
- Dynamics: người chơi cân bằng giữa sức mạnh ngắn hạn (Âm) và an toàn (Dương); bộ bài mỏng và nhất quán thắng bộ bài dày.
- Aesthetics: thử thách (challenge), khám phá (discovery), nhập vai/bối cảnh (fantasy).

## 3. Core Loop
- **Vòng ngắn (lượt):** Xem ý định kẻ địch -> rút 5 bài -> chơi bài bằng 3 năng lượng -> kết thúc lượt -> kẻ địch hành động.
- **Vòng trung (một trận):** Vào trận -> thắng -> chọn 1 trong 3 bài thưởng/di vật -> đi tiếp trên bản đồ.
- **Vòng dài (một lượt chơi):** 3 chương (Xóm làng, Rừng, Âm phủ), mỗi chương có boss. Thua thì mất bộ bài nhưng nhận "Hương Khói" để mở khóa vĩnh viễn.

## 4. Cơ chế chơi
- **Điều khiển:** Chuột (kéo thả bài lên mục tiêu); hỗ trợ phím tắt.
- **Tài nguyên:** Máu (HP), Năng lượng (3/lượt), Giáp (hết sau mỗi lượt), Âm Khí (0-10).
- **Bài bùa:** mỗi lá có mặt Dương (hiệu ứng ổn định) và mặt Âm (mạnh hơn nhưng tăng Âm Khí hoặc gây hại cho bản thân). Người chơi chọn mặt khi chơi.
- **Âm Khí:** đạt 10 thì đạo sĩ bị "nhập" - mất 1 lượt và nhận sát thương. Một số bài/di vật giảm Âm Khí.
- **Loại bài:** Tấn công, Phòng thủ, Triệu hồi (thần linh nhỏ hỗ trợ), Kỹ năng.
- **Thắng:** hạ boss chương 3. **Thua:** HP về 0.
- **Cân bằng:** mỗi chương có tổng "ngân sách" sức mạnh bài/di vật; kẻ địch scale theo công thức HP và sát thương tăng ~25%/chương (điều chỉnh qua playtest).

## 5. Tiến trình và độ khó
- **Onboarding:** trận 1-2 chỉ có bài Dương, hiện gợi ý ngay trong trận; mặt Âm được giới thiệu từ trận 3.
- **Độ khó:** đường cong răng cưa - mỗi chương có trận thường dễ, elite khó, nghỉ ngơi, rồi boss.
- **Mở khóa:** Hương Khói đổi lấy bài mới, nhân vật phụ (thầy bói, bà đồng) và chế độ khó (Ải).
- **Chế độ hỗ trợ:** giảm sát thương kẻ địch cho người mới.

## 6. Nội dung
- **Bối cảnh:** đêm Trung Nguyên ở một làng quê Bắc Bộ giả tưởng.
- **Nhân vật chính:** Đạo sĩ Tư, thầy cúng của làng, mất truyền nhân.
- **Chương 1 - Xóm làng:** ma trơi, ma da, quỷ nhập tràng; boss: Mụ Dạ Xoa.
- **Chương 2 - Rừng thiêng:** hồ ly, mộc tinh, thần rừng bị ô nhiễm; boss: Sơn Tinh Hóa Quỷ (đã đổi theo hướng sáng tạo, không dùng nguyên truyền thuyết).
- **Chương 3 - Âm phủ:** quỷ sai, hồn oan; boss: Diêm Vương Giả.
- **Số lượng MVP:** 40 bài, 10 di vật, 12 loại kẻ địch, 3 boss.

## 7. UI/UX
- **Luồng:** Menu -> Bản đồ -> Trận đấu -> Chọn thưởng -> Bản đồ ... -> Kết quả.
- **HUD trận đấu:** HP, Giáp, Âm Khí (thước đo hình nhang cháy), năng lượng, bộ bài/rác bài, biểu tượng ý định kẻ địch.
- **Feedback:** rung màn hình khi đòn mạnh, âm thanh trống/chuông theo hiệu ứng, bài mặt Âm có viền đỏ phát sáng.

## 8. Kỹ thuật và phạm vi
- **Công cụ:** Godot 4 (nhẹ, miễn phí) hoặc Unity; bước đầu chơi thử bằng bài giấy.
- **MVP:** 1 chương, 20 bài, 6 kẻ địch, 1 boss, hệ thống Âm/Dương hoàn chỉnh.
- **Rủi ro:** phạm vi nội dung quá lớn (cắt chương 2-3 nếu thiếu thời gian); cân bằng khó (giải quyết bằng playtest giấy sớm); art tốn thời gian (dùng khung bài đơn giản, tái sử dụng).

## 9. Kế hoạch playtest
- **Câu hỏi:** Mặt Âm có tạo quyết định thú vị hay chỉ là lựa chọn hiển nhiên? Độ khó chương 1 có hợp lý? Người mới hiểu luật trong bao lâu?
- **Cách làm:** 5-8 người, 2 vòng (bài giấy rồi bản số); quan sát không giải thích, ghi lại thời điểm bối rối và bảng khảo sát ngắn (độ vui, độ khó, độ rõ luật).

## 10. Monetization
- Dự kiến bán một lần (premium) hoặc phát hành miễn phí cho đồ án; không dùng pay-to-win.
