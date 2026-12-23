# Hệ thống đăng ký tình nguyện viên sự kiện

Bài tập lớn môn Công nghệ phần mềm. Sinh viên đăng ký ca tình nguyện, điểm danh bằng mã QR và được cộng giờ. Ban tổ chức tạo sự kiện, chia ca và theo dõi điểm danh.

- Giao diện: React 18 + Vite
- API: Node.js 20 + Express 5
- Cơ sở dữ liệu: MySQL 8 (từ 8.0.16 trở lên, để dùng được ràng buộc CHECK)
- Quản lý dự án: Jira, dự án CNPM

## Thành viên nhóm

| Họ và tên | Vai trò (Scrum) | Phụ trách chính |
| :--- | :--- | :--- |
| Thùy Duyên | Product Owner | Yêu cầu, phỏng vấn, Chương 1–2 |
| Đức Duy | Scrum Master / Dev (Backend) | Jira, kiến trúc, CSDL, Backend, Chương 6 |
| Hải Duy | Dev (Frontend) | Figma, giao diện, Frontend, mục 3.2–3.3 |
| Thành Trung | Dev (Kiểm thử) | GitHub, kiểm thử, Chương 4–5, gộp báo cáo, video |

## Cấu trúc thư mục

```
database/
  schema.sql        tạo cơ sở dữ liệu và 6 bảng
  seed.sql          dữ liệu mẫu: 6 tài khoản, 2 sự kiện sắp tới, 1 sự kiện đã diễn ra
backend/
  src/rules.js      các quy tắc BR01–BR06 viết thành hàm
  src/routes/       auth, events, shifts, registrations
  src/middleware/   kiểm tra đăng nhập và quyền
  tests/            kiểm thử các ca biên của BR
frontend/
  src/pages/        9 màn hình (6 của sinh viên, 3 của Ban tổ chức)
```

## Cài đặt và chạy

Cần cài trước: Node.js 20 trở lên, MySQL 8.

**1. Tạo cơ sở dữ liệu**

```
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

**2. Chạy API (cổng 4000)**

```
cd backend
npm install
cp .env.example .env      # Windows: copy .env.example .env
```

Mở file `.env`, điền mật khẩu MySQL vào `DB_PASSWORD` và đổi `JWT_SECRET` thành một chuỗi bất kỳ. Sau đó:

```
npm run dev
```

**3. Chạy giao diện (cổng 5173)**

```
cd frontend
npm install
npm run dev
```

Mở http://localhost:5173.

## Giao diện

Tên hiển thị của ứng dụng là **Tình Nguyện+**. Màu và khoảng cách dùng chung nằm ở đầu `frontend/src/styles.css` (màu chính `#0f766e`, bo góc 12 px), dùng lại khi vẽ Figma cho khớp với code.

| Màn hình | Đường dẫn | Ai dùng |
| --- | --- | --- |
| 1. Đăng nhập | /login | Cả hai |
| 2. Danh sách sự kiện | / | Sinh viên |
| 3. Chi tiết sự kiện và ca | /events/:id | Sinh viên |
| 4. Lịch của tôi | /mine | Sinh viên |
| 5. Quét QR | /scan | Sinh viên |
| 6. Giờ tình nguyện | /hours | Sinh viên |
| 7. Quản lý sự kiện | /manage | Ban tổ chức |
| 8. Mã QR của ca | /shifts/:id/qr | Ban tổ chức |
| 9. Danh sách điểm danh | /shifts/:id/attendance | Ban tổ chức |

Trên điện thoại, thanh điều hướng của sinh viên chuyển xuống đáy màn hình.

## Chế độ demo (không cần backend)

Khi giao diện không gọi được backend (ví dụ mở trong Figma, hoặc chỉ chạy `frontend` mà không chạy API), app tự chuyển sang chế độ demo:

- Dữ liệu mẫu lưu ngay trên trình duyệt, các quy tắc BR01–BR06 vẫn chạy (file `frontend/src/rules.js` là bản sao của `backend/src/rules.js`, sửa quy tắc thì sửa cả hai).
- Trang đăng nhập có nút vào nhanh với vai Sinh viên hoặc Ban tổ chức.
- Sự kiện "Đón tân sinh viên" luôn bắt đầu sau vài phút, và trang Quét QR có nút giả lập quét, để thử điểm danh mà không cần camera.
- Thanh vàng trên cùng có nút "Làm mới dữ liệu" để đưa demo về ban đầu.

Muốn ép chạy demo: đặt `VITE_DEMO=true` khi chạy `npm run dev`.

## Tài khoản mẫu

Mật khẩu của mọi tài khoản mẫu: `123456`

| Email | Vai trò |
| --- | --- |
| btc@thanglong.edu.vn | Ban tổ chức |
| an@thanglong.edu.vn | Sinh viên (đã có lịch sử 1 ca hoàn thành, 1 ca thiếu điểm danh ra) |
| binh@thanglong.edu.vn | Sinh viên (chưa đăng ký ca nào) |
| chau@, dung@, han@thanglong.edu.vn | Sinh viên khác, để danh sách điểm danh có dữ liệu |

Nếu đổi `SCHOOL_EMAIL_DOMAIN` trong `.env`, cần đổi đuôi email trong `seed.sql` cho khớp.

## Thử điểm danh QR

1. Đăng nhập tài khoản Ban tổ chức, thêm một ca bắt đầu sau khoảng 10 phút, rồi bấm "Mã QR".
2. Đăng nhập sinh viên ở trình duyệt khác (hoặc cửa sổ ẩn danh), đăng ký ca đó.
3. Vào "Quét QR", quét mã bằng camera, hoặc dán mã nhập tay hiện dưới mã QR.

Để thử bằng điện thoại thật, máy tính và điện thoại cần chung wifi. Mở địa chỉ "Network" mà `npm run dev` in ra. Camera trên điện thoại có thể đòi HTTPS; nếu không mở được camera thì dùng ô nhập mã tay.

## Kiểm thử

```
cd backend
npm test
```

Có 7 nhóm test cho các ca biên: hủy khi còn đúng 24 giờ, quét QR ở phút thứ 15 trước và phút thứ 30, 31 sau giờ bắt đầu, vắng lần 2 bị khóa 30 ngày, ca liền kề không tính trùng giờ.

## Quy tắc nghiệp vụ nằm ở đâu trong code

| Mã | Quy tắc | Code |
| --- | --- | --- |
| BR01 | Mỗi ca có số chỗ tối đa | `rules.hasSeat`, `routes/shifts.js` (đăng ký, có khóa dòng để không lấy trùng chỗ cuối) |
| BR02 | Không đăng ký hai ca trùng giờ | câu SQL kiểm tra trùng trong `routes/shifts.js` |
| BR03 | Hủy trước giờ bắt đầu ít nhất 24 giờ | `rules.canCancel`, `routes/registrations.js` |
| BR04 | QR vào hợp lệ từ 15 phút trước đến 30 phút sau giờ bắt đầu | `rules.checkInStatus` |
| BR05 | Vắng không báo 2 lần thì khóa đăng ký 30 ngày | `rules.applyNoShow`, `rules.isLocked`, chốt vắng ở `routes/shifts.js` |
| BR06 | Chỉ cộng giờ khi có cả điểm danh vào và ra | `rules.hoursWorked`, `routes/registrations.js` |

Các con số nằm trong `RULES` ở `backend/src/rules.js`. Sau khi phỏng vấn, nếu nhóm đổi quy tắc thì chỉ cần sửa ở đó và sửa test tương ứng.

Hai điểm code đang tự đặt, cần chốt khi phỏng vấn:

- Quét QR ra được từ giờ bắt đầu ca đến 60 phút sau giờ kết thúc ca.
- Sau khi bị khóa, số lần vắng được đếm lại từ 0.

## Cách làm việc trên GitHub

- Không ai commit thẳng vào `main`. Mỗi người tạo branch riêng cho việc của mình, ví dụ `feature/CNPM-14-dang-ky-ca`, rồi mở Pull Request để người khác xem trước khi merge.
- Mỗi người commit bằng tài khoản GitHub của mình.
- Ghi mã Jira ở đầu nội dung commit để Jira tự liên kết, ví dụ: `CNPM-15: chặn hủy ca khi còn dưới 24 giờ`.

Mã Jira của các user story:

| Story | Jira |
| --- | --- |
| US01 Đăng nhập bằng email trường | CNPM-11 |
| US02 Tạo sự kiện | CNPM-12 |
| US03 Chia ca | CNPM-13 |
| US04 Đăng ký ca | CNPM-14 |
| US05 Hủy ca | CNPM-15 |
| US06 Mở mã QR | CNPM-16 |
| US07 Điểm danh vào | CNPM-17 |
| US08 Điểm danh ra | CNPM-18 |
| US09 Chốt vắng | CNPM-19 |
| US10 Xem tổng giờ | CNPM-20 |

## Khai báo sử dụng AI

Bộ khung code ban đầu, file schema.sql và test được tạo với sự hỗ trợ của Claude (Anthropic). Nhóm cần ghi phần này vào Phụ lục AI, kèm những gì nhóm đã sửa.
