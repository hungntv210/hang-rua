# AGENTS.md — Quy tắc bắt buộc cho dự án `hang-rua`

Mọi agent phải đọc và tuân thủ các quy tắc dưới đây ngay khi bắt đầu làm việc trên dự án này. Xem thêm kiến trúc và lệnh kiểm tra trong `README.md`.

## #0 — Luôn dùng `/caveman` khi trao đổi

- Mọi phản hồi trong hội thoại với người dùng phải tuân theo skill `caveman` (`.agents/skills/caveman/SKILL.md`): trả lời thẳng trọng tâm trước, bỏ lời chào/rào đón/tóm tắt thừa, giữ nguyên đầy đủ thông tin kỹ thuật.
- Giữ nguyên văn code, lệnh, đường dẫn, con số, thông báo lỗi và mọi từ phủ định (`không`, `chưa`, `chỉ`, `tuyệt đối không`).
- Nén phong cách, không đổi ngôn ngữ người dùng (tiếng Việt khi người dùng trao đổi bằng tiếng Việt).
- Tạm dùng văn đầy đủ (rồi quay lại `/caveman`) khi: cảnh báo bảo mật, xác nhận thao tác không thể hoàn tác, mô tả thứ tự bước dễ hiểu nhầm, người dùng hỏi lại vì chưa rõ, khi đặt câu hỏi/đưa lựa chọn cho người dùng, và mọi nội dung lưu ngoài chat (code, comment, commit, PR, tài liệu).
- Duy trì xuyên suốt phiên cho tới khi người dùng yêu cầu tắt (`stop caveman` / `normal mode`).

## #1 — Luôn dùng `/unslop-anything` khi thiết kế và chỉnh sửa giao diện

- Mọi tác vụ thiết kế, đánh giá, chỉnh sửa hoặc nâng cấp UI/UX phải nạp và làm theo skill `unslop-anything` (`.agents/skills/unslop-anything/SKILL.md` — `review`, `treat`, `style`, `scan`, `chart`, `follow-up`).
- Tôn trọng hệ thống thiết kế sẵn có của dự án (pop-art kawaii, bảng màu trong `tailwind.config.ts`, quy ước trong `README.md`) — không đánh đổi bản sắc sản phẩm lấy giao diện mẫu chung chung.
- Sau khi thay đổi giao diện, chạy các cổng kiểm của dự án (`npm run check:design`, `npm run check:ui`).

## #2 — Đề xuất chuyển yêu cầu lặp lại thành skill

- Khi phát hiện một quy trình, quy ước hoặc yêu cầu mà người dùng nhắc đi nhắc lại nhiều lần, chủ động đề xuất đóng gói thành một skill riêng tại `.agents/skills/<ten-skill>/SKILL.md` (nêu ngắn gọn tên đề xuất và nội dung sẽ gom).
- Chờ người dùng đồng ý rồi mới tạo skill.
