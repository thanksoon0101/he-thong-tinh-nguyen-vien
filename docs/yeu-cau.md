# User story và tiêu chí chấp nhận

Khớp Product Backlog trên Jira (CNPM-11 đến CNPM-20).

| Mã | Là | Tôi muốn | Để | Ưu tiên | Sprint |
|---|---|---|---|---|---|
| US01 | Sinh viên | đăng nhập bằng email trường | dùng hệ thống với đúng danh tính | High | 2 |
| US02 | Ban tổ chức | tạo sự kiện | sinh viên xem và đăng ký | High | 2 |
| US03 | Ban tổ chức | chia sự kiện thành các ca có giờ và số chỗ tối đa | quản lý số người từng ca | High | 2 |
| US04 | Sinh viên | xem chỗ còn lại và đăng ký một ca | đi tình nguyện đúng ca mình chọn | Highest | 2 |
| US05 | Sinh viên | hủy ca đã đăng ký | nhường chỗ khi có việc bận | High | 2 |
| US06 | Ban tổ chức | mở mã QR vào/ra của ca | sinh viên quét để điểm danh | High | 2 |
| US07 | Sinh viên | quét QR khi đến | được ghi nhận có mặt | Highest | 3 |
| US08 | Sinh viên | quét QR khi về | được cộng giờ tình nguyện | High | 3 |
| US09 | Ban tổ chức | chốt ai vắng sau ca | áp dụng quy định vắng không báo | High | 3 |
| US10 | Sinh viên | xem tổng giờ và lịch sử từng ca | tự theo dõi giờ tình nguyện | Medium | 3 |

## Tiêu chí chấp nhận

| Story | Mã AC | Cho trước | Khi | Thì |
|---|---|---|---|---|
| US01 | AC01.1 | Có tài khoản an@thanglong.edu.vn, mật khẩu đúng | Đăng nhập | Vào trang Danh sách sự kiện |
| US01 | AC01.2 | Email có đuôi @gmail.com | Đăng nhập | Báo "Chỉ chấp nhận email trường (@thanglong.edu.vn)", không vào được |
| US02 | AC02.1 | Đăng nhập vai Ban tổ chức | Nhập đủ tên, địa điểm, thời gian và bấm Tạo sự kiện | Sự kiện hiện trong danh sách |
| US02 | AC02.2 | Đăng nhập vai Ban tổ chức | Nhập thời gian kết thúc trước thời gian bắt đầu | Báo lỗi, không lưu sự kiện |
| US03 | AC03.1 | Có sự kiện của mình | Thêm ca 7h–11h, 20 chỗ | Ca hiện trong sự kiện với 20 chỗ |
| US03 | AC03.2 | Có sự kiện của mình | Thêm ca với số chỗ bằng 0 | Báo "Số chỗ phải là số nguyên lớn hơn 0" |
| US04 | AC04.1 | Ca còn chỗ, sinh viên không có ca trùng giờ | Bấm Đăng ký | Đăng ký thành công, số chỗ còn lại giảm 1 |
| US04 | AC04.2 | Ca đã đủ người, hoặc sinh viên đã có ca trùng giờ | Bấm Đăng ký | Báo "Ca đã đủ người" hoặc "Bạn đã có ca trùng giờ" |
| US05 | AC05.1 | Ca bắt đầu sau 25 giờ nữa | Bấm Hủy ca | Hủy thành công, chỗ được trả lại |
| US05 | AC05.2 | Ca bắt đầu sau dưới 24 giờ | Bấm Hủy ca | Báo "Chỉ được hủy trước 24 giờ" |
| US06 | AC06.1 | Đăng nhập vai Ban tổ chức của sự kiện | Bấm Mã QR của ca | Hiện mã vào, mã ra và khung giờ quét |
| US06 | AC06.2 | Đăng nhập vai sinh viên | Mở đường dẫn mã QR của ca | Bị chặn, không thấy mã |
| US07 | AC07.1 | Đã đăng ký ca, đang trong khung 15 phút trước đến 30 phút sau giờ bắt đầu | Quét mã vào | Báo "Điểm danh vào thành công" |
| US07 | AC07.2 | Đã quá 30 phút sau giờ bắt đầu | Quét mã vào | Báo "Mã QR đã hết hạn" |
| US08 | AC08.1 | Đã điểm danh vào | Quét mã ra | Ghi giờ ra và báo số giờ được cộng |
| US08 | AC08.2 | Chưa điểm danh vào | Quét mã ra | Báo "Bạn chưa điểm danh vào" |
| US09 | AC09.1 | Ca đã kết thúc, có người chưa điểm danh vào | Bấm Chốt vắng | Người đó bị ghi vắng; vắng lần 2 thì bị khóa 30 ngày |
| US09 | AC09.2 | Ca chưa kết thúc | Bấm Chốt vắng | Báo "Ca chưa kết thúc" |
| US10 | AC10.1 | Có ca đủ điểm danh vào và ra | Mở trang Giờ tình nguyện | Tổng giờ có cộng ca đó |
| US10 | AC10.2 | Có ca chỉ có giờ vào | Mở trang Giờ tình nguyện | Ca đó hiện "Thiếu điểm danh ra", không cộng giờ |

## Quy tắc nghiệp vụ

| Mã | Quy tắc | Nguồn | Story |
|---|---|---|---|
| BR01 | Mỗi ca có số chỗ tối đa; đủ chỗ thì không nhận đăng ký nữa. | Phỏng vấn …, ngày …/12 (Phụ lục B) | US03, US04 |
| BR02 | Một sinh viên không được đăng ký hai ca trùng giờ. Ca liền kề (ca trước kết thúc đúng lúc ca sau bắt đầu) không tính là trùng. | Phỏng vấn …, ngày …/12 (Phụ lục B) | US04 |
| BR03 | Chỉ được hủy ca khi còn ít nhất 24 giờ trước giờ bắt đầu. | Phỏng vấn …, ngày …/12 (Phụ lục B) | US05 |
| BR04 | Mã QR vào chỉ hợp lệ từ 15 phút trước đến 30 phút sau giờ bắt đầu ca. | Phỏng vấn …, ngày …/12 (Phụ lục B) | US06, US07 |
| BR05 | Vắng không báo 2 lần thì bị khóa đăng ký 30 ngày. | Phỏng vấn …, ngày …/12 (Phụ lục B) | US04, US09 |
| BR06 | Chỉ cộng giờ khi có cả điểm danh vào và điểm danh ra. | Phỏng vấn …, ngày …/12 (Phụ lục B) | US08, US10 |
| BR07 | Chỉ email có đuôi của trường mới được tạo tài khoản và đăng nhập. | Phỏng vấn …, ngày …/12 (Phụ lục B) | US01 |
| BR08 | Mã QR ra quét được từ giờ bắt đầu ca đến 60 phút sau giờ kết thúc ca. | Nhóm tự đặt khi cài đặt, cần xác nhận khi phỏng vấn | US08 |

## Yêu cầu phi chức năng

| Mã | Loại | Yêu cầu |
|---|---|---|
| NFR01 | Hiệu năng | 95% yêu cầu API trả kết quả dưới 1 giây khi có 100 người dùng cùng lúc (kiểm tra bằng k6 hoặc JMeter). |
| NFR02 | Toàn vẹn dữ liệu | 50 người cùng đăng ký một ca còn 1 chỗ thì chỉ đúng 1 người thành công (API dùng transaction và khóa dòng). |
| NFR03 | Bảo mật | Mật khẩu lưu dạng băm bcrypt; phiên đăng nhập hết hạn sau 8 giờ; sinh viên gọi chức năng của Ban tổ chức bị chặn (lỗi 403). |
| NFR04 | Khả dụng | Từ danh sách sự kiện, sinh viên đăng ký xong 1 ca trong tối đa 3 lần bấm; từ lúc quét QR đến lúc có kết quả không quá 5 giây. |
| NFR05 | Tương thích | Chạy đúng trên Chrome và Safari điện thoại, màn hình rộng từ 360 px. |
