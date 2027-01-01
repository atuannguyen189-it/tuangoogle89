# Tuấn Google · Tuan Search

Trợ lý tiếng Việt của Tuấn HUST dành cho trình duyệt và Android.

**[Mở bản web](https://atuannguyen189-it.github.io/tuangoogle89/)** · [Tải APK thử nghiệm V1.1.2](https://github.com/atuannguyen189-it/tuangoogle89/releases/download/V1.1.2/app-debug.apk) · [Các bản phát hành](https://github.com/atuannguyen189-it/tuangoogle89/releases)

[![Giao diện sáng của Tuấn Google](preview/light.png)](https://atuannguyen189-it.github.io/tuangoogle89/)

## Bắt đầu trên web

1. Chọn **Kết nối Gemini** và nhập khóa cá nhân từ [Google AI Studio](https://aistudio.google.com/apikey).
2. Nhập câu hỏi hoặc chọn một gợi ý để sửa trước khi gửi. Bạn có thể đính kèm ảnh hoặc video. Với video, trợ lý phân tích một số khung hình.
3. Nhấn biểu tượng máy bay giấy để gửi. Khi trợ lý đang trả lời, nút này chuyển thành nút dừng.

| Biểu tượng | Thao tác |
| --- | --- |
| Dấu cộng | Mở cuộc trò chuyện mới |
| Đồng hồ | Tìm, mở lại hoặc xóa cuộc trò chuyện |
| Dịch | Dịch hai chiều, đọc và sao chép |
| Mặt trăng hoặc mặt trời | Chuyển sáng và tối |
| Chữ i | Chọn giao diện theo hệ thống, quản lý khóa, xóa lịch sử, kiểm tra APK |
| Micro | Nhập bằng giọng nói nếu trình duyệt hỗ trợ |

<details><summary>Xem chế độ tối trên điện thoại</summary>
<p><img src="preview/dark.png" width="320" alt="Giao diện tối trên điện thoại"></p>
</details>

## Dữ liệu và chi phí

- Web giữ khóa Gemini trong bộ nhớ đến khi bạn quên khóa, tải lại hoặc đóng trang. Lịch sử lưu trong trình duyệt. Trên máy dùng chung, hãy xóa cả lịch sử và khóa sau khi dùng.
- Nội dung gửi, ngữ cảnh liên quan và ảnh được chuyển đến Google để xử lý. Truy vấn tìm hình có thể được gửi đến Wikimedia Commons. Nhận dạng giọng nói tùy thuộc dịch vụ của trình duyệt. Bản web không yêu cầu GPS.
- Mô hình, hạn mức và chi phí phụ thuộc tài khoản Gemini. Hãy kiểm tra câu trả lời quan trọng và tránh gửi thông tin nhạy cảm.

## Android

Dùng Android 10 trở lên. Tệp trong [V1.1.2](https://github.com/atuannguyen189-it/tuangoogle89/releases/tag/V1.1.2) có tên **Tuan Search 1.3.0** trên thiết bị. Tệp ở thư mục gốc là bản cũ 1.1.0. Cả hai là bản thử nghiệm. Giao diện kính mới hiện có trên web.

APK có thể lưu khóa trên thiết bị và gửi vị trí kèm câu hỏi khi được cấp quyền. Bạn có thể từ chối quyền vị trí. Chỉ cấp quyền micro khi muốn dùng giọng nói.

SHA-256 của APK trong V1.1.2

```text
db39bde6ba5fc45c6071dd878ac4028aec90e4d78a45a61b9187104969c935b0
```

## Cập nhật

GitHub Pages triển khai thư mục [docs](docs/) từ nhánh `main`. Tải lại trang sau khi triển khai để dùng bản mới. Mở Cài đặt để kiểm tra bản APK mới nhất trên GitHub, kể cả bản thử nghiệm. Android cần người dùng xác nhận cài đặt.

Để chạy thử trên máy, mở máy chủ tĩnh trong thư mục `docs` bằng `python -m http.server 8080` rồi truy cập `http://localhost:8080`. Không đưa khóa cá nhân vào mã nguồn hoặc báo lỗi.
