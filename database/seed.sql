-- Dữ liệu mẫu để chạy thử. Mật khẩu của mọi tài khoản: 123456
-- Đổi đuôi email nếu nhóm đặt SCHOOL_EMAIL_DOMAIN khác thanglong.edu.vn
SET NAMES utf8mb4;
USE volunteer_db;

INSERT INTO users (full_name, student_code, email, password_hash, role) VALUES
('Ban tổ chức Đoàn trường', NULL, 'btc@thanglong.edu.vn',
 '$2a$10$PzjLSVmz8XaovxbVb89vJOm.Y231G16NYuDG7nTWe.t0nKLuJl.b2', 'organizer'),
('Nguyễn Văn An', 'SV001', 'an@thanglong.edu.vn',
 '$2a$10$PzjLSVmz8XaovxbVb89vJOm.Y231G16NYuDG7nTWe.t0nKLuJl.b2', 'student'),
('Trần Thị Bình', 'SV002', 'binh@thanglong.edu.vn',
 '$2a$10$PzjLSVmz8XaovxbVb89vJOm.Y231G16NYuDG7nTWe.t0nKLuJl.b2', 'student');

INSERT INTO events (organizer_id, name, location, description, start_at, end_at) VALUES
(1, 'Ngày hội hiến máu', 'Hội trường A', 'Hỗ trợ đón tiếp và hướng dẫn người hiến máu',
 DATE_ADD(CURDATE(), INTERVAL 3 DAY) + INTERVAL 7 HOUR,
 DATE_ADD(CURDATE(), INTERVAL 3 DAY) + INTERVAL 17 HOUR);

INSERT INTO shifts (event_id, name, start_at, end_at, capacity) VALUES
(1, 'Ca sáng', DATE_ADD(CURDATE(), INTERVAL 3 DAY) + INTERVAL 7 HOUR,
               DATE_ADD(CURDATE(), INTERVAL 3 DAY) + INTERVAL 11 HOUR, 20),
(1, 'Ca chiều', DATE_ADD(CURDATE(), INTERVAL 3 DAY) + INTERVAL 13 HOUR,
                DATE_ADD(CURDATE(), INTERVAL 3 DAY) + INTERVAL 17 HOUR, 1);

INSERT INTO events (organizer_id, name, location, description, start_at, end_at) VALUES
(1, 'Chủ nhật xanh', 'Khuôn viên trường', 'Dọn vệ sinh, trồng cây quanh khu ký túc xá',
 DATE_ADD(CURDATE(), INTERVAL 5 DAY) + INTERVAL 6 HOUR,
 DATE_ADD(CURDATE(), INTERVAL 5 DAY) + INTERVAL 11 HOUR);

INSERT INTO shifts (event_id, name, start_at, end_at, capacity) VALUES
(2, 'Ca 1', DATE_ADD(CURDATE(), INTERVAL 5 DAY) + INTERVAL 6 HOUR,
            DATE_ADD(CURDATE(), INTERVAL 5 DAY) + INTERVAL 8 HOUR + INTERVAL 30 MINUTE, 30),
(2, 'Ca 2', DATE_ADD(CURDATE(), INTERVAL 5 DAY) + INTERVAL 8 HOUR + INTERVAL 30 MINUTE,
            DATE_ADD(CURDATE(), INTERVAL 5 DAY) + INTERVAL 11 HOUR, 30);

-- Một sự kiện đã diễn ra, để có sẵn lịch sử điểm danh và giờ tình nguyện khi demo
INSERT INTO users (full_name, student_code, email, password_hash) VALUES
('Lê Minh Châu', 'SV003', 'chau@thanglong.edu.vn', '$2a$10$PzjLSVmz8XaovxbVb89vJOm.Y231G16NYuDG7nTWe.t0nKLuJl.b2'),
('Phạm Quốc Dũng', 'SV004', 'dung@thanglong.edu.vn', '$2a$10$PzjLSVmz8XaovxbVb89vJOm.Y231G16NYuDG7nTWe.t0nKLuJl.b2'),
('Hoàng Gia Hân', 'SV005', 'han@thanglong.edu.vn', '$2a$10$PzjLSVmz8XaovxbVb89vJOm.Y231G16NYuDG7nTWe.t0nKLuJl.b2');

INSERT INTO events (organizer_id, name, location, description, start_at, end_at) VALUES
(1, 'Tiếp sức mùa thi', 'Cổng trường', 'Hướng dẫn thí sinh và phụ huynh',
 DATE_SUB(CURDATE(), INTERVAL 10 DAY) + INTERVAL 7 HOUR,
 DATE_SUB(CURDATE(), INTERVAL 10 DAY) + INTERVAL 15 HOUR);

INSERT INTO shifts (event_id, name, start_at, end_at, capacity) VALUES
(3, 'Ca sáng', DATE_SUB(CURDATE(), INTERVAL 10 DAY) + INTERVAL 7 HOUR,
               DATE_SUB(CURDATE(), INTERVAL 10 DAY) + INTERVAL 11 HOUR, 10),
(3, 'Ca chiều', DATE_SUB(CURDATE(), INTERVAL 10 DAY) + INTERVAL 11 HOUR,
                DATE_SUB(CURDATE(), INTERVAL 10 DAY) + INTERVAL 15 HOUR, 10);

-- An (id 2): hoàn thành ca sáng; ca chiều quên điểm danh ra (không được cộng giờ)
-- Châu (4), Hân (6): hoàn thành; Dũng (5): vắng
INSERT INTO registrations (shift_id, user_id, status) VALUES
(5, 2, 'completed'), (6, 2, 'registered'), (5, 4, 'completed'), (5, 5, 'absent'), (5, 6, 'completed');

INSERT INTO attendance (registration_id, check_in_at, check_out_at, hours) VALUES
(1, DATE_SUB(CURDATE(), INTERVAL 10 DAY) + INTERVAL 6 HOUR + INTERVAL 52 MINUTE,
    DATE_SUB(CURDATE(), INTERVAL 10 DAY) + INTERVAL 11 HOUR + INTERVAL 5 MINUTE, 4.22),
(2, DATE_SUB(CURDATE(), INTERVAL 10 DAY) + INTERVAL 11 HOUR + INTERVAL 5 MINUTE, NULL, NULL),
(3, DATE_SUB(CURDATE(), INTERVAL 10 DAY) + INTERVAL 7 HOUR,
    DATE_SUB(CURDATE(), INTERVAL 10 DAY) + INTERVAL 11 HOUR, 4.00),
(5, DATE_SUB(CURDATE(), INTERVAL 10 DAY) + INTERVAL 7 HOUR + INTERVAL 10 MINUTE,
    DATE_SUB(CURDATE(), INTERVAL 10 DAY) + INTERVAL 11 HOUR, 3.83);

UPDATE users SET no_show_count = 1 WHERE id = 5;

-- Đăng ký sẵn cho sự kiện sắp tới
INSERT INTO registrations (shift_id, user_id) VALUES (1, 2), (1, 4), (1, 5), (3, 4);
