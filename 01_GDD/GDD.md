# Game Design Document: Xưởng Nhỏ

> Phiên bản 3 - khớp với bản game web trong thư mục `game/`. Các số liệu dưới đây lấy trực tiếp từ code; nếu chỉnh cân bằng sau playtest, cập nhật lại bảng ở mục 7 và mục 9.
>
> **Thay đổi so với bản 2:** khay dụng cụ thay cho nút bấm (4h), bước chẩn đoán bằng kính lúp và đèn pin, có soi vào trong giày (4f), hiệu ứng thị giác và âm thanh cho giày âu (4h), bốt Chelsea da lộn (4g), danh hiệu nghề và tiệm lớn dần (4i), giờ đóng cửa và hậu quả sau khi giao (4j), khách quen lớn lên, tường thiệp cảm ơn, nâng cấp dụng cụ thấy được.
>
> **Bản 3.1:** phụ kiện in 3D mới (đầu bọc dây, núm khóa, miếng gót), nong giày, nhuộm đổi màu, bẩn nhiều lớp, mức hư hỏng và đồ hết cứu (4k).

## 1. Tổng quan
- **Logline:** Bạn mở một tiệm sửa đồ nhỏ. Khách mang tới áo khoác, giày, túi da, gấu bông, giày tây và bốt da lộn bị hỏng; bạn soi tìm hư hỏng rồi dùng kim chỉ, dung dịch tẩy, màu vẽ, keo, xi đánh giày và máy in 3D để cứu chúng. Mỗi món đồ mang theo một kỷ niệm.
- **Thể loại:** Mô phỏng thủ công thư giãn (cozy repair sim) kết hợp quản lý cửa hàng nhẹ.
- **Nền tảng:** Web HTML5 (Canvas 2D + WebAudio), chơi bằng chuột trên PC, không cần cài đặt.
- **Đối tượng:** 15-35 tuổi, thích game thư giãn, DIY, video "satisfying" phục hồi đồ cũ, "sửa chứ đừng vứt".
- **Phong cách:** 2D vẽ vector phẳng, tông gỗ ấm, ánh đèn bàn; âm thanh tổng hợp (chuông cửa, lông bàn chải, khăn xoa, tiếng "kít" khi đánh gương, máy in) và nhạc lo-fi tự sinh.
- **USP:**
  1. Kết hợp thủ công truyền thống (kim chỉ, keo, pha màu, đánh giày) với công nghệ (thước kẹp, in 3D) trong cùng một vòng lặp.
  2. **Cầm dụng cụ thật** từ khay gỗ thay vì bấm nút; dụng cụ theo tay, nghiêng theo hướng rê, lún xuống khi ấn.
  3. **Thợ phải tự nhìn ra hư hỏng** bằng kính lúp và đèn pin; bỏ sót thì khách phát hiện.
  4. Cảm giác "lột xác" kiểu video phục hồi: đồ cũ xám xỉn, sạch đến đâu màu thật hồi lại đến đó, bóng lên kèm vệt sáng và tiếng "ting".
  5. Camera đổi góc theo từng thao tác; mỗi món đồ có câu chuyện riêng và ảnh trước/sau.

## 2. Trải nghiệm mục tiêu và MDA
| Mechanics | Dynamics | Aesthetics |
|---|---|---|
| Soi bằng kính lúp, rọi đèn pin để tìm hư hỏng | Quan sát kỹ, đánh đổi thời gian lấy độ chắc chắn | Khám phá, cảm giác "thợ có nghề" |
| Cầm dụng cụ từ khay, dụng cụ phản hồi theo tay | Thao tác liền mạch, ít menu | Thỏa mãn giác quan (ASMR) |
| Chọn dung dịch theo loại vết bẩn, chà để xóa | Thử nghiệm, nhận ra dung dịch sai qua phản hồi | Khám phá, thỏa mãn |
| Pha giọt màu (trộn trừ màu), đo % khớp | Lặp thử - sai - chỉnh để đạt màu gốc | Thử thách, sáng tạo |
| Đi kim qua điểm, lực căng chỉ theo tốc độ | Cân bằng nhanh và cẩn thận | Thử thách kỹ năng, tập trung |
| Xoa vòng tròn từng lớp xi, nhỏ nước giữa các lớp | Nhịp tay đều, kiên nhẫn | Thỏa mãn khi "bóng như gương" |
| Chải da lộn: lông ngả theo chiều chải | Đọc vật liệu, chải cùng một chiều | Cảm giác vật liệu thật |
| Đồng hồ trong ngày, đóng cửa 18:00 | Làm kỹ một đơn hay làm nhanh nhiều đơn | Căng thẳng nhẹ, lập kế hoạch |
| Hậu quả trễ (đế bung, sáp nứt), khách quay lại | Nhớ bài học, đổi cách làm | Trách nhiệm, kể chuyện |
| Danh hiệu, tiệm lớn dần, tường thiệp, khách quen lớn lên | Muốn chơi thêm ngày nữa | Tiến bộ, gắn bó |

## 3. Core loop
- **Vòng ngắn (10-60 giây):** cầm dụng cụ, thao tác, thấy món đồ đổi ngay dưới tay (bụi bay, màu hồi, bóng lên), nhận điểm chất lượng.
- **Vòng trung (một đơn, 2-5 phút):** nhận đơn ở quầy → **kiểm tra món đồ** bằng kính lúp/đèn pin → sửa các hư hỏng đã tìm ra (tự quyết thứ tự với giày da) → gói hàng → khách xem trước/sau, phản ứng, trả tiền.
- **Vòng ngày (khoảng 15-20 phút):** chuẩn bị từ 7:00, đón khách từ 8:00 đến 18:00, quyết định nhận đơn nào, làm kỹ đến đâu trước giờ đóng cửa.
- **Vòng dài (nhiều ngày):** điểm nghề lên danh hiệu, tiệm đổi diện mạo, mở loại giày mới; khách quen quay lại kể chuyện hoặc mang theo hậu quả của lần sửa trước.

## 4. Cửa hàng (hub) - tương tác theo kiểu Good Pizza, Great Pizza
- Khách bước vào (chuông cửa), đứng ở quầy với dấu "!". Bấm vào khách mở **khung hội thoại**: chân dung, chữ hiện dần kèm "giọng nói" riêng (cao độ khác nhau), thẻ món đồ và các hư hỏng.
- Khách nói **lời dặn cần diễn giải** thay vì thông số, ví dụ "khâu sao cho không ai nhận ra" (chỉ cùng màu vải), "màu của sự may mắn" (chỉ đỏ), "màu bầu trời mùa thu" (pha lam với trắng), "chi tiết lấp lánh như kim loại" (nhựa bạc), "đừng dùng hóa chất mạnh" (không dùng cồn/tẩy dầu). Khi khách muốn đổi màu, màn pha màu **ẩn màu đích và độ khớp**, người chơi phải tự suy ra.
- Ba lựa chọn: **Được, cứ để tiệm lo!**, **Ý bạn là sao?** (khách giải thích rõ hơn, được ghi lại trong dữ liệu playtest), **Từ chối** (-0,05 uy tín).
- Lời dặn được ghim trên phiếu sửa chữa và trên thẻ "Lời dặn của khách" trong lúc thao tác.
- Khi giao đồ, khách xem ảnh trước/sau rồi **phản ứng**: nét mặt vui, bình thường, buồn hoặc bực; câu thoại nói đúng chỗ bị làm sai ý. Kết quả gồm hai trục: **tay nghề** (%) và **đúng ý** (số lời dặn làm đúng). Mỗi lời dặn sai: -25% tiền công, -0,1 uy tín, mất tiền boa. Chỗ hư bị bỏ sót khi kiểm tra cũng bị khách chỉ ra (xem 4f).
- **Khách quen và câu chuyện theo ngày:** game nhớ mỗi khách đã ghé bao nhiêu lần, lần trước chất lượng ra sao. Nam, anh Hùng, bà Tư, Linh quay lại và kể kết quả, tốt hay xấu tùy lần sửa trước; sau 2 lần hài lòng họ **lớn lên** (xem 4i).
- Khách nhận việc sẽ ngồi chờ ở ghế (tối đa 3). Khi món đồ sửa xong, khách tự ra quầy nhận.
- **Điểm tương tác trong tiệm:** bàn làm việc, bảng đơn hàng, kệ vật tư (dung dịch & keo, chỉ may, nhựa in 3D, nâng cấp tiệm, đồ đánh giày), sổ nhật ký, laptop Tìm Nhanh, **tường thiệp cảm ơn**.
- Cửa sổ đổi màu trời theo giờ; đồng hồ treo tường và bảng "Việc hôm nay" hiện giờ hiện tại và giờ đóng cửa.

## 4b. Nhật ký thợ
Cuốn sổ trên quầy (hoặc nút **Nhật ký** trên thanh trên cùng). Tự ghi lại khi chơi và hỗ trợ ngược lại người chơi:
- **Khách hàng:** chân dung, số lần ghé, chất lượng lần gần nhất, sở thích rút ra từ lời dặn, những câu chuyện khách đã kể. Khách chưa gặp hiện "???" (cơ chế sưu tầm).
- **Công thức màu:** mỗi lần pha khớp từ 85% trở lên, công thức được lưu. Nút **Sổ công thức** ở khay màu tự bóp lại đúng số giọt.
- **Kiến thức:** bảng vết bẩn × dung dịch (✓/△/✗/?) mở dần khi thử, gồm cả vết trên da (xi cũ, muối); kiến thức keo dán; quy trình giày da; **từ điển lời dặn** mở khi hỏi "Ý bạn là sao?" hoặc khi khách nhận xét lúc giao đồ.
- **Câu chuyện:** album ảnh món đồ đã giao kèm kỷ niệm (tối đa 24).
- **Mục đích thiết kế:** biến thử - sai thành tiến bộ có thể nhìn thấy, thưởng cho việc quan sát khách, và tạo động lực sưu tầm.

## 4c. Máy tính tra cứu "Tìm Nhanh"
- Laptop trên quầy (hoặc nút **Tra cứu**, dùng được cả ở bàn làm việc) mở một trình duyệt giả với công cụ tìm kiếm hư cấu **Tìm Nhanh** (logo và màu theo bảng màu của game, không dùng thương hiệu thật).
- Người chơi gõ từ khóa tiếng Việt (có dấu hoặc không dấu). Kho hơn 26 bài viết giả từ các "trang" như Diễn đàn Thợ May Việt, Góc Mẹo Nhà, Từ điển Màu Sắc, Cộng đồng In 3D, Hội Chạy Bộ, Tin Phường, kèm các bài về quy trình đánh giày.
- **Gợi ý từ khóa** tự sinh theo đơn đang làm. **Đọc bài là học:** bài viết mở mục tương ứng trong Nhật ký.
- **Cái giá:** mỗi lần tìm tốn **10 giây** đồng hồ trong ngày. Đây là lựa chọn thay cho nút Gợi ý (bị trừ 5 điểm chất lượng).

## 4d. Làm lại, hẹn sửa lại và khiếu nại
- **Làm lại trước khi giao:** mỗi việc đã xong có nút **Làm lại** (tháo đường khâu, gỡ đế, cạo sơn, tẩy tiếp, lau lớp xịt...). Tốn thêm vật tư và thời gian.
- **Giữ đồ sửa lại.** Nếu đơn mới dưới 70% hoặc sai ý khách, xưởng giữ món đồ và lưu đơn. Từ 7:00 hôm sau, mở Đơn sửa để làm tiếp các chỗ chưa đạt. Khách không cần mang đồ đến lần nữa. Khi giao lại, xưởng nhận 80% tiền công và không có tiền boa.
- Với đơn gửi qua shipper, đóng gói lại sau khi sửa và gọi shipper đến lấy.
- **Hư lại sau khi giao** và **quay lại lấy đồ vì tiệm đóng cửa**: xem 4j.
- Phiếu sửa chữa và thẻ đơn ghi rõ loại quay lại: *Hẹn sửa lại*, *Khách khiếu nại*, *Hư lại sau khi giao*, *Quay lại lấy đồ*.

## 4e. Dòng giày âu (Oxford, Derby)
- **Mở khóa từ ngày 3** ("Góc đánh giày"), kèm bộ đồ nghề khởi đầu. Menu chính có nút **Thử giày âu (bản demo, không lưu)** để chơi ngay (có cả Oxford, Derby và một bốt Chelsea). Khách riêng: **Anh Quân** (chú rể, Oxford) và **Thầy Phúc** (giáo viên, Derby).
- **Hình vẽ:** dáng mũi hạnh nhân hơi hếch, đế da có eo, gót xếp lớp, đường chỉ viền đế, lót cổ giày màu da bò, nơ dây; Derby có lỗ đục trang trí ở mũi.
- **8 bước** dựa trên quy trình phục hồi giày da thực tế (xem `02_Tham_khao/de_xuat_phuc_hoi_giay_au.md`). Dụng cụ trong cột hai đều lấy từ khay (xem 4h):

| Bước | Dụng cụ và thao tác | Điểm |
|---|---|---|
| Tháo dây, đặt cây giữ form | Nhấp từng lỗ xỏ dây; kéo cây giữ form vào miệng giày | Trừ khi nhấp trượt |
| Chải bụi | Bàn chải lông ngựa (đầu to) cho thân; bàn chải nhỏ cho đường may viền đế. Tự xong khi sạch | 70% thân + 30% đường may |
| Tẩy xi cũ / vết muối | Lọ dung dịch cho da (xà phòng yên ngựa, nước giấm, cồn, nước), cầm lên thành miếng bọt biển | Như kỹ năng tẩy |
| Vệ sinh bên trong | Camera nhìn vào trong giày; cầm **lọ bột** rắc phủ lót; đủ bột thì bột tự hút ẩm; cầm **tay** lắc giày đổ bột ra | Độ phủ, vón cục |
| Trám nứt | **Dao trám** gạt dọc vết nứt; kem tự khô sau 2 giây; **giấy nhám** mài chỗ cộm (chà khi còn ướt sẽ bị nhắc) | Độ phẳng, cộm, hở |
| Dưỡng da | **Hũ kem dưỡng** (cầm lên thành khăn thấm kem), xoa vòng tròn; tự xong khi phủ đủ | Độ phủ dưỡng |
| Lên màu xi kem | Chọn **hộp xi** cùng tông hoặc nhạt hơn, xoa vòng tròn lên vết trầy; tự xong khi phủ đủ | Hợp màu + phủ trầy |
| Đánh bóng, đánh gương | **Xi sáp** xoa vòng tròn ở mũi/gót (game tự nhận vùng); từ lớp 2 dùng **ống nhỏ giọt** nhỏ nước; mục tiêu 6 lớp; tránh vùng gập; cuối cùng **bàn chải** chải thật nhanh | Số lớp, chải bóng, phạt vùng gập |

- **Giảm mỏi tay (sau góp ý playtest nội bộ):** đầu chải, khăn, dao trám to hơn và ăn nhanh hơn 2-3 lần; mỗi lớp xi chỉ cần khoảng 3 vòng xoa; vòng tròn hơi méo vẫn được tính tối thiểu 45% hiệu quả.
- **Luật đúng quy trình:** danh sách bước trên phiếu không xếp theo thứ tự. Khi gói hàng, game kiểm tra 8 luật (đặt form trước; chải trước khi tẩy; tẩy trước xi mới; trám trước khi lên màu; dưỡng sau khi tẩy; dưỡng trước khi lên màu; đánh bóng cuối cùng; không đánh sáp vùng gập) và trừ điểm bước tương ứng. Kết quả hiện ở bảng **Kiểm tra quy trình** và được ghi vào Nhật ký.
- **Lời dặn riêng:** bóng như gương (≥6 lớp), mờ tự nhiên (≤2 lớp), giữ đúng màu da, làm da mềm lại, khử mùi bên trong.

## 4f. Chẩn đoán trước khi sửa
- Món đồ mới lên bàn làm việc **không có ghim sẵn**. Người chơi cầm từ khay:
  - **Kính lúp:** soi bề mặt (vết bẩn, rách, phai màu, mất nút, bung đế, bụi). Vùng dưới kính được phóng to.
  - **Đèn pin:** cả bàn tối đi, chỉ còn vệt sáng theo tay; dùng cho chỗ khuất (da khô, nếp gấp, lông da lộn).
  - **Soi vào trong giày:** cầm đèn pin và bấm vào miệng giày, màn hình chuyển sang nhìn vào lòng giày; rọi lên các mảng bẩn, mốc khoảng 0,7 giây để phát hiện "Bên trong bẩn, có mùi". Bấm ra ngoài vùng lót để quay lại. Kính lúp không dùng được ở đây.
- Rê đúng dụng cụ qua chỗ hư khoảng 0,35 giây thì vòng tiến độ đầy, hiện dấu **!** đỏ và thông báo "Phát hiện: ...". Bấm **Xong kiểm tra** để bắt đầu sửa; chỉ những chỗ đã phát hiện mới hiện trên phiếu.
- **Hậu quả bỏ sót:** khi giao đồ, khách tự chỉ ra ("Ủa, còn ... tiệm chưa sửa kìa!"). Mỗi chỗ: -20% tiền công, -0,1 uy tín, mất tiền boa.
- Đơn quay lại (hẹn sửa, khiếu nại) bỏ qua bước này vì tiệm đã biết chỗ cần làm.
- **Ý đồ thiết kế:** thêm một kỹ năng "nhìn" trước kỹ năng "tay", tạo chiều sâu nghề thật mà game dọn dẹp ASMR không có, và cho người chơi cảm giác chịu trách nhiệm với món đồ.

## 4g. Bốt Chelsea da lộn (mở khóa ở danh hiệu Thợ cả)
- Bốt cổ lửng không dây, có thun hai bên và quai kéo sau gót; 3 màu (nâu cát, nâu sô-cô-la, xanh rêu). Da lộn được vẽ có vân lông.
- **Cảm giác vật liệu:** lông da ngả theo chiều chải, chải trái sang phải sáng lên, phải sang trái tối đi, giống vuốt nhung. Mọi bước chải đều làm thay đổi hướng lông.
- **6 bước:**

| Bước | Dụng cụ và thao tác | Lựa chọn / rủi ro |
|---|---|---|
| Đặt cây giữ form | Kéo cây giữ form vào miệng bốt | |
| Chải bụi | **Bàn chải crepe** (cao su, êm) hoặc **bàn chải đồng** (sạch nhanh) | Bàn chải đồng làm tăng thanh "Độ xơ da"; quá ngưỡng bị trừ điểm |
| Tẩy vết | Gôm da lộn, nước giấm, nước, cồn. Vết bóng lì hợp gôm, vết ố nước hợp giấm | Dùng nước trên da lộn bị trừ điểm quy trình |
| Vệ sinh bên trong | Như giày âu | |
| Xịt phục màu & chống thấm | Giữ chuột lia bình xịt khắp thân | Dừng một chỗ lâu bị loang đậm |
| Chải dựng lông | **Bàn chải nylon**, chải tất cả cùng một chiều | Điểm theo % lông da cùng chiều; tự xong ở 95% |

- **Luật quy trình da lộn:** đặt form trước; chải bụi trước khi tẩy; tẩy trước khi xịt màu; chải dựng lông là bước cuối; không dùng nước.
- **Vật tư mới:** gôm da lộn (18k/viên), xịt phục màu (36k/bình); bộ khởi đầu tặng khi mở khóa.

## 4h. Khay dụng cụ và cảm giác tay
- **Khay gỗ** ở cạnh dưới màn hình thay cho các nút chọn. Bấm vào một dụng cụ để cầm lên (tiếng "cạch"), bấm lại để đặt xuống. Ô trên khay mờ đi khi dụng cụ đang ở trên tay.
- Dụng cụ trên tay được vẽ thật: có bóng đổ, **nghiêng theo hướng rê chuột**, **lún xuống khi ấn**. Quên cầm dụng cụ mà chà lên món đồ thì khay nảy lên nhắc.
- **Các bộ dụng cụ:**
  - Tẩy vết: lọ dung dịch → miếng bọt biển thấm dung dịch.
  - Pha màu: cọ vẽ (cầm lên là chấm màu đi tô), khăn lau đĩa, đĩa pha màu.
  - Khâu: cuộn chỉ → kim xỏ chỉ màu đó.
  - Dán: tuýp keo, kẹp ép.
  - Giày âu: như bảng 4e. Da lộn: như bảng 4g.
  - Chẩn đoán: kính lúp, đèn pin.
- Riêng máy in 3D giữ bảng điều khiển thanh trượt vì đó là giao diện máy; bước đo vẫn là kéo thước kẹp trên bàn.
- **Hiệu ứng thị giác:** đồ cũ phủ lớp xám xỉn, mất màu; mỗi bước xong màu thật hồi lại một phần. Chải bụi tung khói bụi và sao lấp lánh; đánh gương làm mũi/gót đậm màu, có điểm sáng, từ lớp 2 có vệt sáng quét ngang, từ lớp 4 có sao nhấp nháy; vết nứt mờ dần khi trám; ảnh "sau" có vệt sáng chạy qua.
- **Hiệu ứng âm thanh (tổng hợp bằng WebAudio):** lông bàn chải sột soạt, "phựt" khi đổi chiều; bột rắc xì xì, lắc giày lọc cọc, giấy nhám rè rè; khăn xoa sột soạt, sáp kêu "kít" cao dần theo lớp; "ting" và chuỗi chuông khi xong lớp hoặc sạch thêm một mảng; bàn chải crepe trầm, bàn chải đồng chói, bình xịt xì.

## 4i. Tiến trình nghề
- **Điểm nghề:** mỗi đơn giao được chất lượng/10 điểm, +4 nếu từ 90% và đúng ý. Thanh kinh nghiệm hiện ngay trên HUD.

| Danh hiệu | Điểm nghề | Mở khóa |
|---|---|---|
| Học việc | 0 | |
| Thợ phụ | 60 | Tiền công +5%; tiệm trải thảm mới |
| Thợ chính | 170 | Tiền công +10%; kệ trưng giày trên cửa; khách khó tính xuất hiện nhiều hơn |
| Thợ cả | 340 | Tiền công +15%; mở bốt Chelsea da lộn và bộ đồ nghề |
| Nghệ nhân | 600 | Tiền công +20%; biển hiệu đồng có ánh sáng quét; mỗi ngày có 1 khách VIP (≥85%: trả gấp rưỡi) |

- Lên danh hiệu có màn chúc mừng riêng.
- **Tường thiệp cảm ơn:** đơn từ 85% và đúng ý → khách gửi một tấm thiệp, ghim lên bảng gỗ trong tiệm (hiện 12 tấm gần nhất); bấm vào tường để đọc tất cả.
- **Khách quen lớn lên:** sau 2 lần ghé và hài lòng, khách đổi vai trò, ngoại hình và mang tới món mới gắn với câu chuyện:

| Khách | Trở thành | Mang tới |
|---|---|---|
| Nam | Nhân viên mới đi làm | Đôi Oxford đầu tiên |
| Linh | Sinh viên năm nhất | Túi da cũ của mẹ |
| Anh Hùng | Huấn luyện viên chạy bộ | Giày của học trò đầu tiên |
| Bà Tư | Bà nội sắp đi đám cưới cháu | Đôi Derby của ông để lại |

- **Nâng cấp dụng cụ thấy được:** mua nâng cấp thì dụng cụ trên khay đổi hình. Bàn chải lông ngựa Đức có cán gỗ óc chó và biển "PRO"; khăn flannel có caro đỏ; bàn chải điện thay miếng bọt biển và rung khi cầm; kim cao cấp có lỗ mạ vàng; kẹp có đồng hồ lực.

## 4j. Giờ đóng cửa và hậu quả
- **Đơn online.** Mỗi ngày có thêm một yêu cầu trên laptop. Người chơi xem ảnh, lời dặn, vật tư thiếu và tiền công dự kiến rồi nhận, từ chối hoặc xem sau. Từ 8:00, shipper giao đơn đã nhận khi quầy trống. Sau khi sửa, đóng gói và gọi shipper trước 12:00 ngày kế tiếp. Quá hạn tự hoàn hàng, trừ 30.000đ và 0,2 sao.
- **Chuẩn bị từ 7:00 đến 8:00.** Kiểm tra kho, hàng vừa nhận và đơn sửa lại. Chọn Mở cửa ngay để chuyển tới 8:00.
- **Đồng hồ ngày:** 7:00 → 18:00, chạy cả trong cửa hàng lẫn ở bàn làm việc (1 giờ trong game ≈ 108 giây thật; mỗi lần giao đồ +9 phút; mỗi lần tra cứu +10 giây). Ở bàn làm việc có đồng hồ góc dưới trái, chuyển đỏ từ 17:00.
- **17:00** game nhắc còn 1 tiếng. **18:00** tiệm đóng cửa:
  - khách đang chờ ở quầy bỏ về;
  - khách chưa xuất hiện không tới nữa;
  - khách đã giao đồ mà chưa sửa xong ra về và **quay lại hôm sau lấy đồ** (-0,05 uy tín mỗi người; hôm sau trả đủ tiền công nhưng không boa);
  - món đã xong vẫn được giao.
- **Hậu quả trễ:** một số sai lầm không lộ ra ngay mà khiến khách mang đồ quay lại hôm sau, sửa miễn phí:
  - dán đế bằng keo 502: 70% khả năng đế bung lại;
  - đánh sáp vào vùng gập: da nứt trắng ở nếp gấp.
- **Phản ứng theo tính cách:** xi kem lệch hoặc sậm hơn màu da, có khách lại thích ("nhìn sang hơn"), có khách nổi giận (tính như một lần sai ý).
- **Ý đồ thiết kế:** tạo đánh đổi "kỹ hay nhanh" giống Good Pizza, Great Pizza, và biến sai lầm thành câu chuyện nối tiếp thay vì chỉ trừ điểm.

## 4k. Phụ kiện in 3D, dịch vụ thợ giày, bẩn nhiều lớp, mức hư hỏng
> Bổ sung sau khi nghiên cứu thể loại: lời chê phổ biến nhất của các game sửa đồ (ReStory, Cozy Cleaner, Assemble with Care...) là **lặp lại**; PowerWash Simulator thêm độ sâu bằng **lớp bẩn phức tạp dần**; tiệm sửa giày ngoài đời làm nhiều nhất là **thay gót, thay đế, nong giày, nhuộm màu**.

**Phụ kiện in 3D (ngoài nút áo và mắt gấu).** Quy trình chung: đo bằng thước kẹp → chỉnh 2 thông số → chọn nhựa → in từng lớp → gắn bằng dụng cụ riêng trên khay.

| Phụ kiện | Món đồ | Thông số | Cách gắn |
|---|---|---|---|
| Đầu bọc dây giày | Sneaker | Đường kính, chiều dài (~15 mm) | **Kìm bấm**: giữ chuột để bóp, giữ lực trong vùng xanh 1,2 giây; bóp quá mạnh thì bẹp |
| Núm khóa cài | Túi da | Đường kính, độ cao (~6 mm) | **Tua vít**: xoay vòng tròn quanh núm đủ 2 vòng |
| Miếng gót | Oxford, Derby, Chelsea | Chiều rộng (~85 mm), độ dày (~6 mm) | **Xà beng** kéo xuống để nạy miếng gót mòn; **búa** đóng 4 đinh, mỗi đinh 2 nhát, gõ trượt bị trừ điểm |

- Điểm: 55% sai số kích thước + 25% vật liệu (màu khớp, hoặc với miếng gót: TPU 100, nhựa cứng 30) + 20% độ chính xác khi gắn.
- Nhựa mới: **vàng đồng** (núm khóa) và **TPU dẻo** (miếng gót). Gót in bằng nhựa cứng: 70% khả năng khách quay lại vì "suýt trượt ngã".
- Tìm Nhanh có bài về in gót TPU và về đầu bọc dây giày.

**Dịch vụ thợ giày mới (giày âu).**
- **Nong giày** (khoảng 30% đơn giày âu): cầm cây nong, xoay vòng tròn để vặn tay quay tăng độ căng, giữ trong vùng xanh 3 giây; vặn quá vùng đỏ thì da nứt (chất lượng 20%).
- **Nhuộm đổi màu** (từ ngày 3, khoảng 20% đơn giày âu): khách muốn đổi sang đen, đỏ rượu hoặc xanh navy. Lau **dung dịch tẩy bóng** trước (không tẩy thì thuốc chỉ ăn 35%), rồi chọn **lọ thuốc nhuộm** và quét bằng cọ bông. Phủ đều từ 80% trở lên thì giày đổi hẳn sang màu mới. Chọn sai màu khách muốn bị trừ nặng; quét dày một chỗ bị loang.

**Bẩn nhiều lớp.** Vết bẩn có thể che một vết khác bên dưới (mực trên cà phê, cà phê trên bùn, bùn trên dầu, xi cũ trên vết muối...). Chà lớp trên còn dưới 10% thì lớp dưới lộ ra kèm thông báo; thường phải đổi sang dung dịch khác. Bấm Xong khi còn lớp dưới: -30 điểm mỗi lớp và tính là chưa sạch.

**Mức hư hỏng.** Mỗi đơn có nhãn **Tình trạng** trên thẻ ở quầy:

| Tình trạng | Tỉ lệ (từ ngày 2) | Giá gốc | Ảnh hưởng |
|---|---|---|---|
| Nhẹ | 35% | ×0,85 | 25% có phụ kiện cần in |
| Vừa | khoảng 45% | ×1 | 55% có phụ kiện, 40% có vết bẩn hai lớp |
| Nặng | khoảng 20% | ×1,3 | Luôn có phụ kiện và vết bẩn hai lớp |
| Hết cứu | 8% (từ ngày 4) | ×1 | Thêm một chỗ "hư quá nặng" |

**Đồ hết cứu.** Chỗ hư quá nặng (đế mòn thủng tới đường viền, da mục, thân giày rách toạc, bông mốc đen...) chỉ thấy khi soi kính lúp. Mở ra, người chơi chọn:
- **Cố vá tạm:** chất lượng 25%; khách quay lại vì chỗ vá bục (hư lại sau khi giao).
- **Khuyên khách không nên sửa:** khách cảm ơn vì được nói thật; tiệm thu **30.000đ công kiểm tra**, **+0,2 uy tín**, vẫn được điểm nghề.
- **Ý đồ thiết kế:** một lựa chọn đạo đức nghề nghiệp (tiền hôm nay so với lòng tin), dựa trên lời khuyên thực tế của thợ giày: sửa khi chi phí dưới khoảng một phần ba giá mua mới và món đồ còn đáng sửa.

## 5. Bàn làm việc và 5 kỹ năng
Camera có 3 khu: thảm cắt (món đồ ở giữa), khay pha màu (trái), máy in 3D (phải). Mỗi hư hỏng đã phát hiện là một ghim; bấm vào ghim để camera tiến lại.

| Kỹ năng | Dụng cụ và thao tác | Lựa chọn | Điểm chất lượng |
|---|---|---|---|
| **Tẩy vết bẩn** | Cầm lọ dung dịch, chà bằng bọt biển | Nước / xà phòng / tẩy dầu / cồn (đúng: bùn→nước, cà phê→xà phòng, dầu→tẩy dầu, mực→cồn) | % sạch - 6 điểm mỗi lần chọn sai - phạt loang mực |
| **Pha màu & sơn** | Bấm tuýp màu bóp giọt vào đĩa; cầm cọ để đi tô; khăn lau đĩa để pha lại | Công thức màu (trộn trừ theo trung bình nhân phản xạ) | 70% độ khớp màu (ΔE Lab) + 30% độ phủ - 5 điểm mỗi lần xem gợi ý |
| **Khâu** | Cầm cuộn chỉ (thành kim), đưa kim qua các điểm zíc zắc, rồi kéo chỉ khép vết | Màu chỉ (8 màu, phải mua) | 75% độ chính xác + 25% độ hợp màu chỉ |
| **Dán & ép** | Cầm tuýp keo phết dọc mép; cầm kẹp ép, giữ/nhả chuột trong vùng xanh 2,4 giây | Keo dán giày (đúng) / keo 502 (giòn, dễ bung lại sau) | 35% độ phủ + 35/12 điểm loại keo + 30 điểm trừ dần theo keo lem/trào |
| **Đo & in 3D** | Kéo hàm thước kẹp đo chi tiết bên cạnh, chỉnh thông số, in, rồi gắn: khâu (nút, mắt), bóp kìm (đầu bọc dây), vặn vít (núm khóa), đóng đinh (miếng gót) | Kích thước, số lỗ, loại nhựa | Nút: 60% kích thước + 25% màu + 15% khâu. Phụ kiện mới: xem 4k |

## 6. Nội dung
- **Món đồ (7):** áo khoác denim, giày sneaker, túi da, gấu bông, giày Oxford, giày Derby, bốt Chelsea da lộn.
- **Biến thể:** mỗi món có 2-3 màu; kích cỡ nút/mắt thay đổi (12-20 mm); loại vết bẩn ngẫu nhiên, có thể hai lớp; mức hư hỏng nhẹ/vừa/nặng/hết cứu; hư hỏng phụ (phụ kiện cần in, nong, nhuộm) xuất hiện ngẫu nhiên; thứ tự bước giày da xáo trộn. Ngày 1 cố định để dạy chơi.
- **Khách (10):** 8 khách thường (sinh viên, nhân viên văn phòng, dân chạy bộ, bà bán hàng, học sinh, tài xế, lập trình viên, giáo viên) và 2 khách giày âu (Anh Quân, Thầy Phúc). 4 khách quen có cốt truyện và có thể lớn lên.
- **Yêu cầu đặc biệt:** *Lấy gấp* (giao trong 4 phút chơi: +20%, trễ: -25%), *Khách khó tính* (≥90%: +25%, <75%: -30%; tần suất tăng theo danh hiệu), *Khách VIP* (từ Nghệ nhân).
- **Lời dặn (19 loại):** 14 lời dặn đồ thường và 5 lời dặn giày âu.
- **Kỷ niệm:** mỗi loại món có 3 mẩu chuyện ngẫu nhiên, hiện khi giao hàng.

## 7. Kinh tế và tiến trình
| Thông số | Giá trị |
|---|---|
| Tiền khởi đầu | 150.000đ |
| Tiền công | giá gốc × (0,4 + 0,6 × chất lượng) × hệ số (yêu cầu đặc biệt, sai ý, bỏ sót) × (1 + 5% × cấp danh hiệu) |
| Giá gốc | áo 180k, sneaker 220k, túi 260k, gấu 160k, Oxford 320k, Derby 300k, Chelsea 340k; nhân ×0,85 (nhẹ) / ×1 (vừa) / ×1,3 (nặng) |
| Khuyên khách không sửa | 30.000đ công kiểm tra, +0,2 uy tín |
| Tiền boa | +15% giá gốc nếu chất lượng ≥ 85%, đúng ý, không bỏ sót |
| Uy tín | +0,25 (≥85%), +0,08 (≥65%), -0,05 (≥45%), -0,2 (<45%); -0,1 mỗi lời dặn sai hoặc chỗ bỏ sót; -0,05 mỗi khách phải về vì đóng cửa |
| Tiền thuê mỗi ngày | 100.000đ + 15.000đ × (ngày - 1), tối đa 220.000đ |
| Vật tư tiêu hao | Xà phòng 9k, tẩy dầu 18k, cồn 15k, keo giày 27k, keo 502 9k, xà phòng yên ngựa 21k, nước giấm 9k, bột 12k, xi sáp 27k, gôm 18k, xịt da lộn 36k |
| Vật tư theo màu | Chỉ 12k/cuộn, nhựa in 21k/cuộn, xi kem 15k/hộp, màu vẽ 12k/tuýp |
| Mức sử dụng | Vật tư mới đầy 100%. Chọn dụng cụ không tốn vật tư. Lượng tiêu hao phụ thuộc thao tác, số mũi khâu, số giọt hoặc tiến độ in. Hết sẽ tự dùng tiếp phần dự phòng. |
| Giao vật tư | Miễn phí lúc 7:00 ngày mai hoặc hỏa tốc 10k sau 10 phút trong game, nhận đặt đến 17:50 |
| Nâng cấp | kim cao cấp 180k, bàn chải điện 200k, kẹp có đồng hồ 220k, máy in nhanh 250k, biển neon 400k (+1 khách/ngày), bàn chải lông ngựa Đức 160k (chải bụi nhanh hơn 30%), khăn flannel 150k (xoa nhanh hơn 40%) |
| Số khách/ngày | 3 (ngày 1-2), 4 (từ ngày 3), +1 biển neon, +giày âu từ ngày 3, +Chelsea từ Thợ cả |

## 8. UI/UX
- **HUD:** ngày, tiền, uy tín (sao), **danh hiệu kèm thanh kinh nghiệm**, Nhật ký, Tra cứu, nhạc, âm thanh, menu tạm dừng.
- **Bàn làm việc:** phiếu sửa chữa bên trái (cuộn được khi nhiều mục); khi thao tác: thẻ hướng dẫn ở trên, **khay dụng cụ** ở dưới, đồng hồ đo bên phải, đồng hồ giờ trong ngày ở góc dưới trái.
- **Phản hồi:** xem 4h; toast điểm sau mỗi thao tác; ảnh trước/sau khi giao; bảng kiểm tra quy trình cho giày da.
- **Hướng dẫn:** gợi ý theo ngữ cảnh ở lần đầu (khách vào, nhận đơn, bàn làm việc, kiểm tra đồ, mở khóa giày); màn "Cách chơi" ở menu.
- **Khả năng tiếp cận:** mọi thao tác có thể làm chậm; màu luôn kèm số %; vòng tròn xoa méo vẫn được tính.

## 9. Kế hoạch playtest và đo lường
- Game tự ghi dữ liệu (nút **Dữ liệu playtest** ở menu, xuất CSV): mỗi thao tác (kỹ năng, chất lượng, thời gian), nhận/giao đơn, mua sắm, tổng kết ngày, và các sự kiện mới: `inspect` (số chỗ tìm thấy/tổng, thời gian soi), `levelUp`, `grow`, `close` (số khách phải về), `consequence`, `advise` (khuyên khách không sửa).
- Phiếu quan sát và khảo sát: `04_Playtest/phieu_playtest.md`.
- **Giả thuyết cần kiểm chứng:**
  1. Người chơi mới hoàn thành ngày 1 trong dưới 12 phút mà không cần hỏi.
  2. Chất lượng trung bình từng kỹ năng nằm trong khoảng 65-90%.
  3. Ít nhất 70% người chơi muốn chơi tiếp ngày 2.
  4. Người chơi tìm ra ít nhất 80% chỗ hư ở bước chẩn đoán sau 2 ngày (đo bằng `inspect`).
  5. Đóng cửa 18:00 xảy ra ở không quá 30% số ngày với người chơi bình thường (nếu nhiều hơn, chậm đồng hồ lại).
  6. Người chơi tự hiểu "chải cùng một chiều" ở da lộn mà không cần đọc gợi ý lần hai.
  7. Khay dụng cụ không làm tăng thời gian mỗi bước quá 10% so với bản nút bấm.
  8. Gặp đồ hết cứu, ít nhất một nửa người chơi chọn khuyên khách (đo bằng sự kiện `advise`).
  9. Người chơi đánh giá ngày 3 trở đi "đa dạng hơn" ngày 1-2 nhờ phụ kiện, bẩn nhiều lớp, mức hư hỏng (câu hỏi khảo sát).

## 10. Kỹ thuật
- 15 file JavaScript (~4.700 dòng; `parts` chứa phụ kiện in 3D, nong, nhuộm, bẩn nhiều lớp, mức hư hỏng), không thư viện ngoài: `core` (vòng lặp, input, âm thanh, lưu, HUD), `art` (vẽ chung), `items` (món đồ + hư hỏng), `tools` (khay dụng cụ, hình vẽ dụng cụ), `tasks` (5 kỹ năng), `bench` (camera, chẩn đoán), `shop` (cửa hàng, ngày, hội thoại), `journal`, `search`, `dress` (giày âu), `suede` (bốt da lộn), `career` (danh hiệu, tường thiệp, khách lớn lên, giờ đóng cửa, hậu quả), `main` (menu), `autoplay` (bot chơi thử `?bot=1`).
- Camera: biến đổi (vị trí, zoom, góc xoay) với nội suy easing; mọi tương tác chuyển tọa độ màn hình về tọa độ thế giới.
- Vết bẩn, bụi, lớp sơn là canvas mặt nạ; tiến độ đo bằng tổng kênh alpha. Lông da lộn và lớp xịt lưu theo lưới 12 px, vẽ bằng ảnh nhỏ phóng to có làm mịn để chuyển sắc mềm.
- Hiệu ứng "xỉn → mới" dùng chế độ hòa trộn `saturation` theo tỉ lệ phục hồi.
- Lưu bằng localStorage (tiền, vật tư, nâng cấp, ngày, điểm nghề, thiệp, trí nhớ khách); dữ liệu playtest lưu riêng.

## 11. Hướng phát triển
- **Màn khoe giày** khi giao: giày xoay, đèn quét, thanh trượt trước/sau, hạng S/A/B/C.
- **Combo âm thanh:** chà liên tục thì cao độ tăng dần.
- **Chế độ thư giãn:** không giờ, không khách, chỉ một món đồ và nhạc.
- Thêm giày: Loafer, Monk strap (in khóa cài kim loại), thay cả đế; thêm món: ba lô (thay khóa kéo), mũ lưỡi trai.
- Đồ giấu bên trong giày mở thêm câu chuyện của khách.
- Thử thách hằng ngày với một món đồ cố định.
