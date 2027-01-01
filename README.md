# Tuấn Google 2.2

Trợ lý tiếng Việt của Tuấn HUST cho Android và trình duyệt.

**[Mở bản web](https://atuannguyen189-it.github.io/tuangoogle89/)** · **[Tải APK 2.2 thử nghiệm](https://github.com/atuannguyen189-it/tuangoogle89/raw/refs/heads/main/downloads/TuanGoogle-2.2.apk)**

[![Tuấn Google trên máy tính](preview/light.png)](https://atuannguyen189-it.github.io/tuangoogle89/)

## Bắt đầu

- **Gửi** hiển thị câu trả lời ngay trong chat. Chế độ cơ bản hỗ trợ tính toán, ngày giờ, thời tiết theo địa danh và tra cứu Wikipedia tiếng Việt. Nếu máy có sẵn mô hình tiếng Việt tương thích, ứng dụng có thể dùng mô hình đó. Chỉ nút quả địa cầu hoặc liên kết bạn chọn mới mở trang ngoài.
- **Hỏi AI** trong ứng dụng bằng cách chọn ⚙ → Gemini trong ứng dụng và nhập khóa cá nhân từ [Google AI Studio](https://aistudio.google.com/apikey). Nhập câu hỏi, đính kèm hình ảnh hoặc video rồi nhấn **Gửi**. Nhấn Enter để gửi hoặc Shift + Enter để xuống dòng. Video được phân tích qua một số khung hình.
- **Hỏi đáp** nhận một câu nói, gửi câu hỏi đến Gemini và đọc câu trả lời nếu thiết bị hỗ trợ. Nút micro chỉ nhập văn bản để bạn sửa trước khi gửi. Không có chế độ nghe liên tục.
- Khi kết nối Gemini, **AI + Web** tự chọn cách tra cứu. **Tra web** yêu cầu công cụ tìm kiếm. **Giải đáp** trả lời không dùng công cụ tra cứu web của Gemini. Khi không có nguồn trả về, hãy kiểm chứng thông tin quan trọng.

| Biểu tượng | Chức năng |
| --- | --- |
| Dấu cộng cạnh ô nhập | Máy ảnh, Hình ảnh, Quay video, Tệp đính kèm |
| Đồng hồ | Tìm lịch sử cả khi gõ không dấu, mở lại hoặc xóa |
| Dịch | Dịch tại chỗ với bộ dịch có sẵn trên máy hoặc Gemini |
| Sóng âm | Hỏi đáp bằng giọng nói ngay trong chat |
| Bánh răng | Đổi sáng tối, bật tắt lời chào, chọn ngôn ngữ, quản lý Gemini, lịch sử và cập nhật |

<details><summary>Xem chế độ tối</summary>
<img src="preview/dark.png" width="320" alt="Giao diện tối trên điện thoại">
</details>

Mỗi lần mở mới, ứng dụng chào bằng giọng nói nếu máy có giọng tiếng Việt và cho phép phát âm thanh. Quay lại đóng lần lượt mục con, cửa sổ và cuộc trò chuyện. Ở trang chính Android, bấm hai lần trong hai giây để thoát.

## Đính kèm

Nhấn **+** bên trái ô nhập để mở menu. **Hình ảnh** mở bộ chọn ảnh của Android hoặc ứng dụng Bộ sưu tập trên máy đời cũ. **Máy ảnh** và **Quay video** mở camera. **Tệp đính kèm** mở trình quản lý tệp để chọn video có sẵn, PDF, TXT, CSV, MD hoặc JSON. Nhấn × trên từng tệp để gỡ. Có thể chọn tệp trước khi kết nối Gemini. Muốn gửi tệp cho AI, hãy kết nối Gemini rồi nhấn gửi. Tệp đính kèm không được gửi đến Google Tìm kiếm.

Tối đa 5 tệp, 10 MB sau xử lý và 8 phần nội dung, gồm cả khung hình video. Mỗi PDF tối đa 8 MB, mỗi tệp văn bản tối đa 512 KB. Android dùng ứng dụng camera của thiết bị để chụp và quay.

<img src="preview/attachments.png" width="300" alt="Bốn lựa chọn trong menu đính kèm">

## Android và widget

Bản 2.2 cài đè lên 2.0 và 2.1. Cần cập nhật APK để nút Hình ảnh mở Bộ sưu tập Android.

1. Cài APK 2.2 trên Android 10 trở lên rồi mở **Tuấn Google**. Bản thử nghiệm có mã gói `vn.tuan.glass`, cần Internet để tải giao diện. Tệp được ký bằng chứng chỉ debug.
2. Nhấn giữ khoảng trống trên màn hình chính, chọn **Tiện ích → Tuấn Google** và kéo widget ra ngoài. Bốn biểu tượng mở trò chuyện, chuẩn bị nhập giọng nói, chọn ảnh và dịch. Nhấn micro trong ứng dụng để bắt đầu nói.
3. Vào **⚙ → Cập nhật ↓** để kiểm tra phiên bản APK. Android cần bạn xác nhận cài đặt. Giao diện web tự cập nhật khi mở lại từ đầu sau khi GitHub Pages triển khai.

Bản 2.2 cài song song với **Tuan Search** cũ vì khác chứng chỉ ký. Lịch sử và khóa cũ không tự chuyển sang. Nếu bản cũ vẫn tự nghe, hãy tắt “Hello Tuấn” trong ứng dụng cũ hoặc thu hồi quyền micro của ứng dụng đó trong Cài đặt Android.

Tệp `app-debug.apk` ở thư mục gốc là bản 1.1.0. [V1.1.2](https://github.com/atuannguyen189-it/tuangoogle89/releases/tag/V1.1.2) hiển thị 1.3.0 trên điện thoại. Đây là hai bản cũ.

SHA-256 của APK 2.2

```text
c37ceaf03166703b08dfa29c922c9676e1e885a4e3efe1a287ecee13caa6d25b
```

## Dữ liệu

Tra cứu cơ bản gửi chủ đề đến Wikipedia và địa danh đến Open-Meteo. Khóa Gemini chỉ giữ trong bộ nhớ cho phiên mở trang. Lịch sử chat lưu trên máy. Lưu từ khóa tìm kiếm mặc định tắt. Trên máy dùng chung, xóa lịch sử và quên khóa sau khi dùng. Câu hỏi, ngữ cảnh liên quan và ảnh đã gửi được chuyển đến Google. Tìm hình có thể gửi từ khóa đến Wikimedia Commons. Nhập giọng nói dùng dịch vụ của thiết bị hoặc trình duyệt. Chi phí và hạn mức tùy tài khoản Gemini.

## Mã nguồn

- [Web](docs/) chạy trên GitHub Pages từ thư mục `docs` của nhánh `main`.
- [Ứng dụng và widget](android/) dùng Android SDK 34, Build Tools 36.0.0 và JDK. Chạy `./android/build.ps1` trên Windows với khóa debug cục bộ. Bản dựng mới ghi vào `downloads`. Đổi tên và phiên bản trong tập lệnh, manifest, User-Agent và [android.json](docs/android.json) trước khi phát hành bản mới.
- [Kiểm thử](tests/) dùng Node.js, Playwright và Chrome. Chạy từ thư mục gốc. Các ca hỏi đáp dùng phản hồi mô phỏng, không cần khóa thật.
