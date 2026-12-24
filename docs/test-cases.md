# Test case (bảng 5.1)

| Mã | Story/AC/BR | Mục đích | Dữ liệu | Các bước | Mong đợi | Thực tế | Đạt |
|---|---|---|---|---|---|---|---|
| TC01 | US01 / AC01.1 | Đăng nhập đúng | Dữ liệu mẫu seed.sql | Mở MH01; nhập an@thanglong.edu.vn, 123456; bấm Đăng nhập | Vào MH02 | Vào MH02 | Đạt |
| TC02 | US01 / AC01.2 / BR07 | Chặn email ngoài trường | Không cần | Nhập a@gmail.com, mật khẩu bất kỳ; bấm Đăng nhập | Báo "Chỉ chấp nhận email trường (@thanglong.edu.vn)" | Đúng thông báo | Đạt |
| TC03 | US01 | Sai mật khẩu | Dữ liệu mẫu seed.sql | Nhập an@thanglong.edu.vn, mật khẩu sai | Báo "Sai email hoặc mật khẩu" | Đúng thông báo | Đạt |
| TC04 | US02 / AC02.1 | Tạo sự kiện hợp lệ | Tài khoản btc@ | Vào MH07; điền tên, địa điểm, giờ; bấm Tạo sự kiện | Sự kiện hiện trong danh sách | Tạo được, có trong danh sách | Đạt |
| TC05 | US02 / AC02.2 | Giờ kết thúc trước giờ bắt đầu | Tài khoản btc@ | Nhập kết thúc 01/01, bắt đầu 02/01; bấm Tạo | Báo lỗi, không lưu | Báo lỗi, không lưu | Đạt |
| TC06 | US03 / AC03.2 / BR01 | Số chỗ bằng 0 | Có sự kiện của btc@ | Thêm ca với số chỗ 0 | Báo "Số chỗ phải là số nguyên lớn hơn 0" | Đúng thông báo | Đạt |
| TC07 | US02 / NFR03 | Phân quyền | Tài khoản an@ | Gọi API tạo sự kiện bằng tài khoản sinh viên | Bị chặn (403) | Trả 403 | Đạt |
| TC08 | US04 / AC04.1 / BR01 | Đăng ký ca còn chỗ | Ca chiều Ngày hội hiến máu (1 chỗ) | Đăng nhập an@; vào MH03; bấm Đăng ký ca chiều | Thành công, còn 0/1 chỗ | Thành công, còn 0/1 | Đạt |
| TC09 | US04 / AC04.2 / BR01 | Ca đã đủ người | Sau TC08 | Đăng nhập binh@; đăng ký ca chiều | Báo "Ca đã đủ người" | Đúng thông báo | Đạt |
| TC10 | US04 / BR01 / NFR02 | Hai người cùng lấy chỗ cuối | Ca còn 1 chỗ | Hai tài khoản bấm Đăng ký cùng lúc (hoặc script gửi 2 yêu cầu song song) | Chỉ 1 người thành công | chưa chạy |   |
| TC11 | US04 / AC04.2 / BR02 | Trùng giờ | an@ đã có ca 7h–11h | Đăng ký ca 8h–10h cùng ngày | Báo "Bạn đã có ca trùng giờ" | Đúng thông báo | Đạt |
| TC12 | US04 / BR02 (biên) | Ca liền kề | an@ đã có ca 7h–11h | Đăng ký ca 11h–13h cùng ngày | Thành công, không tính trùng | Đúng (unit test) | Đạt |
| TC13 | US04 | Đăng ký lại ca đã đăng ký | an@ đã có ca | Gửi đăng ký lần 2 cùng ca | Báo "Bạn đã đăng ký ca này" | Đúng thông báo | Đạt |
| TC14 | US05 / AC05.1 / BR03 | Hủy khi còn 25 giờ | Ca sau 3 ngày | Vào MH04; bấm Hủy ca; xác nhận | Hủy được, trả lại chỗ | Hủy được | Đạt |
| TC15 | US05 / BR03 (biên) | Hủy khi còn đúng 24 giờ | Ca bắt đầu sau đúng 24 giờ | Bấm Hủy ca | Hủy được | Đúng (unit test) | Đạt |
| TC16 | US05 / AC05.2 / BR03 | Hủy khi còn 23 giờ 59 phút | Ca trong vòng 24 giờ | Bấm Hủy ca | Báo "Chỉ được hủy trước 24 giờ" | Đúng thông báo | Đạt |
| TC17 | US07 / BR04 (biên) | Quét vào sớm 15 phút | Ca bắt đầu sau 15 phút | Quét mã vào | Thành công | Đúng (unit test) | Đạt |
| TC18 | US07 / BR04 (biên) | Quét vào sớm 16 phút | Ca bắt đầu sau 16 phút | Quét mã vào | Báo "Chưa đến giờ điểm danh" | Đúng (unit test) | Đạt |
| TC19 | US07 / AC07.1 / BR04 (biên) | Quét vào ở phút thứ 30 | Ca đã bắt đầu 30 phút | Quét mã vào | Thành công | Đúng (unit test) | Đạt |
| TC20 | US07 / AC07.2 / BR04 (biên) | Quét vào ở phút thứ 31 | Ca đã bắt đầu 31 phút | Quét mã vào | Báo "Mã QR đã hết hạn" | Đúng (unit test) | Đạt |
| TC21 | US07 | Chưa đăng ký ca | binh@ chưa đăng ký ca | binh@ quét mã vào của ca | Báo "Bạn chưa đăng ký ca này" | Đúng thông báo | Đạt |
| TC22 | US07 | Quét vào lần 2 | Sau khi đã quét vào | Quét lại mã vào | Báo "Bạn đã điểm danh vào" | Đúng thông báo | Đạt |
| TC23 | US08 / AC08.2 / BR06 | Quét ra khi chưa quét vào | Đã đăng ký, chưa quét vào | Quét mã ra | Báo "Bạn chưa điểm danh vào" | Đúng thông báo | Đạt |
| TC24 | US08 / AC08.1 / BR06 | Cộng giờ khi đủ vào và ra | Vào 7:00 | Quét mã ra lúc 11:00 | Cộng 4 giờ | Cộng đúng số giờ | Đạt |
| TC25 | US10 / AC10.2 / BR06 | Chỉ có giờ vào | an@ có ca thiếu giờ ra (seed) | Mở MH06 | Ca đó không được cộng giờ | Không cộng, có nhãn Thiếu điểm danh ra | Đạt |
| TC26 | US09 / AC09.1 / BR05 | Vắng 2 lần bị khóa | binh@ đăng ký 2 ca đã qua, không quét | BTC chốt vắng ca 1, rồi ca 2 | Lần 1 chưa khóa; lần 2 khóa 30 ngày | Đúng như mong đợi | Đạt |
| TC27 | US04 / BR05 | Tài khoản bị khóa đăng ký | Sau TC26 | binh@ đăng ký một ca | Báo ngày mở khóa | Đúng thông báo | Đạt |
| TC28 | US04 / BR05 (biên) | Hết 30 ngày khóa | locked_until đã qua | Đăng ký một ca | Đăng ký được | Đúng (unit test) | Đạt |
