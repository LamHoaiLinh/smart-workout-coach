# Smart Workout Coach 1.0 validation

Bản 1.0 được kiểm tra theo ba lớp trước khi đưa lên `main`:

1. `npm test`: kiểm tra giáo án sức mạnh + vận động, block 6 tuần, tuần nhẹ, plateau, lịch tuần linh hoạt, ngày bận, tránh dồn tải chân, quick workout và tổng hợp hoạt động.
2. `npm run build`: TypeScript strict + Vite production build.
3. GitHub Pages workflow: mọi branch đều chạy test/build; chỉ `main` mới upload và deploy Pages.

Bản 1.0 dùng IndexedDB riêng `smart-workout-coach-1-0` và schema `1`.

## Calisthenic công viên – Level 1–10 và lộ trình kỹ năng

- Kiểm tra tất cả lựa chọn trong lịch ở cả 10 cấp: mục tiêu, đơn vị, thời gian nghỉ, số hiệp, biến thể đã ngừng và dữ liệu cũ.
- Lịch đồng cấp dự kiến (thứ 3 / thứ 5 / thứ 7): L1–2 = 16/12/16; L3 = 19/13/16; L10 = 24/21/16. Thứ 7 luôn hai hiệp mỗi bài trong buổi mới; không xóa hiệp đã nhập.
- Kỹ năng: sáu tuyến, mỗi tuyến tám cấp (3–10). Nhật ký và cấp kỹ năng độc lập, không dùng cấp sức mạnh để tự mở. Chỉ mở cấp sau hai buổi đạt mốc khác ngày; các tư thế khó yêu cầu hướng dẫn trực tiếp. Một kỹ năng/ngày; khuyến nghị thay hiệp bổ trợ, không cộng thêm khối lượng.
- Kiểm thử riêng: điều kiện lên/xuống cấp, chặn lần lưu thứ hai cùng ngày, giữ dữ liệu cũ, chặn mức nâng cao nếu chưa xác nhận bảo hộ, lưu IndexedDB, thời gian giữ và nghỉ, tương thích giao diện mobile.
