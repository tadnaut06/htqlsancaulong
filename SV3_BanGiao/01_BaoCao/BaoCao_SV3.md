# 5.1 – Mô hình ca sử dụng (Use Case Model)

## 5.1.1 Tác nhân của hệ thống

Hệ thống quản lý sân cầu lông có ba tác nhân. Mỗi tác nhân biểu diễn một vai trò tương tác trực tiếp với phần mềm.

| Tác nhân | Trách nhiệm và phạm vi thao tác |
|---|---|
| Khách hàng | Tra cứu lịch, đặt sân, xem và thay đổi phiên của mình. |
| Nhân viên quản lý | Tra cứu và đặt hộ, xác nhận lịch, check-in, nhập yêu cầu dịch vụ của khách, ghi nhận trả vợt, thu cọc và thanh toán. |
| Quản trị viên | Thực hiện các nghiệp vụ của nhân viên, quản lý danh mục, kho, tài khoản, bảng giá và xem báo cáo. |

Quản trị viên kế thừa quyền của Nhân viên quản lý. Hai vai trò Khách hàng và Nhân viên quản lý có các thao tác chung nhưng khác phạm vi dữ liệu. Nhân viên thao tác thay khách khi tiếp nhận yêu cầu tại quầy.

## 5.1.2 Danh sách use case

Bảng ghi tác nhân trực tiếp. Quản trị viên có thể thực hiện mọi use case của Nhân viên quản lý theo quan hệ kế thừa. Dấu “—” chỉ hành vi dùng chung do một use case khác gọi.

| Mã | Tên use case | Tác nhân trực tiếp | Kết quả hoặc quy tắc chính |
|---|---|---|---|
| UC01 | Xem lịch sân trống | Khách hàng, Nhân viên quản lý | Tra cứu lịch theo sân, ngày và khung giờ. |
| UC02 | Đặt sân | Khách hàng, Nhân viên quản lý | Khách tự đặt tạo phiên PENDING. Nhân viên đặt hộ tạo phiên CONFIRMED sau khi xác định khách. |
| UC03 | Đổi hoặc hủy lịch | Khách hàng, Nhân viên quản lý | Chỉ đổi hoặc hủy phiên PENDING, CONFIRMED. Khi đổi, kiểm tra lịch và tính lại giá. Khi hủy, giải phóng sân và hoàn kho phần chưa hoàn. |
| UC04 | Xem chi tiết phiên | Khách hàng, Nhân viên quản lý | Xem sân, khung giờ, giá và trạng thái. Khách chỉ xem phiên của mình. |
| UC05 | Xác nhận đặt sân | Nhân viên quản lý | Chuyển phiên PENDING sang CONFIRMED. |
| UC06 | Check-in | Nhân viên quản lý | Ghi nhận khách đến và chuyển phiên CONFIRMED sang CHECKED_IN. |
| UC07 | Kiểm tra sân trống | — | Kiểm tra sân hoạt động và không trùng lịch trước khi lưu. |
| UC08 | Tính giá sân | — | Tính tiền sân theo bảng giá và khung giờ áp dụng. |
| UC09 | Gọi dịch vụ | Nhân viên quản lý | Nhân viên nhập yêu cầu của khách ở phiên CONFIRMED hoặc CHECKED_IN, ghi đơn giá và trừ kho. |
| UC10 | Ghi nhận trả vợt | Nhân viên quản lý | Cho trả từng phần, không vượt số còn thuê. Chỉ cộng kho phần thực trả. |
| UC11 | Thanh toán hóa đơn | Nhân viên quản lý | Trừ giảm giá và khoản đã thu. Chặn tất toán khi còn đồ thuê. Khi thu đủ, hóa đơn chuyển PAID và phiên đang CHECKED_IN chuyển COMPLETED. |
| UC12 | Kiểm tra tồn kho | — | Đối chiếu số lượng yêu cầu với tồn khả dụng trước khi ghi dịch vụ. |
| UC13 | Quản lý sản phẩm và kho | Quản trị viên | Cập nhật sản phẩm, đơn giá và số lượng tồn. |
| UC14 | Quản lý sân | Quản trị viên | Thêm, sửa thông tin và thay đổi trạng thái khai thác sân. |
| UC15 | Quản lý bảng giá | Quản trị viên | Thiết lập giá theo sân, loại ngày và khung giờ. |
| UC16 | Quản lý tài khoản | Quản trị viên | Tạo, cập nhật, khóa tài khoản và phân quyền. |
| UC17 | Xem báo cáo doanh thu | Quản trị viên | Tính mỗi hóa đơn PAID một lần theo ngày giao dịch SUCCESS cuối cùng. |
| UC18 | Xem thống kê đặt sân | Quản trị viên | Theo dõi số lượt đặt, tỷ lệ lấp đầy và khung giờ cao điểm. |
| UC19 | Đăng nhập | Khách hàng, Nhân viên quản lý | Xác thực bằng email hoặc số điện thoại và mật khẩu, mở giao diện theo vai trò. |
| UC20 | Ghi nhận tiền cọc | Nhân viên quản lý | Ghi giao dịch DEPOSIT theo hóa đơn khi có thu cọc. Khoản cọc được tính vào số đã thu. |
| UC21 | Tìm hoặc tạo hồ sơ khách | Nhân viên quản lý | Khi đặt hộ, tìm khách theo số điện thoại và tạo hồ sơ nếu chưa có. |

## 5.1.3 Sơ đồ use case

![Hình 5.1a – Đặt sân và check-in](hinh/5.1a.png)

**Hình 5.1a – Đặt sân và check-in.** UC02 luôn bao gồm kiểm tra sân trống (UC07) và tính giá sân (UC08). Nhân viên dùng UC21 khi cần tìm hoặc tạo hồ sơ khách đặt hộ.

![Hình 5.1b – Dịch vụ, kho và thanh toán](hinh/5.1b.png)

**Hình 5.1b – Dịch vụ, kho và thanh toán.** Nhân viên nhập yêu cầu của khách (UC09). Hệ thống kiểm tra tồn kho (UC12) trước khi ghi dịch vụ. Nhân viên ghi nhận cọc (UC20) khi phát sinh khoản thu.

![Hình 5.1c – Quản lý, tài khoản và báo cáo](hinh/5.1c.png)

**Hình 5.1c – Quản lý, tài khoản và báo cáo.** Quản trị viên kế thừa quyền đăng nhập của nhân viên như thể hiện ở hình 5.1a và 5.1b. Với các nghiệp vụ cần xác thực, đăng nhập là tiền điều kiện.

# 5.2 – Đặc tả Use Case

Tám đặc tả dưới đây dùng mã và tên tại mục 5.1. Quản trị viên kế thừa quyền của Nhân viên quản lý. Với nghiệp vụ cần xác thực, đăng nhập là tiền điều kiện. Ký hiệu **3a** chỉ nhánh phát sinh tại bước 3. Nếu nhánh kết thúc trước khi lưu, hệ thống giữ nguyên dữ liệu nghiệp vụ.

## 5.2.1 UC02 – Đặt sân

| Thành phần | Nội dung |
|---|---|
| Mã / Tên | UC02 – Đặt sân |
| Tác nhân | Khách hàng, Nhân viên quản lý |
| Mô tả | Khách đặt sân cho mình hoặc nhân viên đặt hộ khách tại quầy. |
| Tiền điều kiện | Người dùng đã đăng nhập và có quyền đặt sân. |
| Luồng chính | 1. Khách xem lịch sân trống theo ngày (UC01).<br>2. Khách chọn sân, giờ bắt đầu và giờ kết thúc.<br>3. Hệ thống kiểm tra khung giờ, trạng thái sân và lịch trùng (UC07).<br>4. Hệ thống tính tiền theo bảng giá (UC08), hiển thị giá sân, mức giảm áp dụng và số tiền dự kiến.<br>5. Khách kiểm tra thông tin và gửi yêu cầu.<br>6. Hệ thống kiểm tra lại lịch khi lưu, tạo phiên PENDING và hiển thị mã phiên. |
| Luồng thay thế và ngoại lệ | **1a.** Nhân viên đặt hộ chọn hồ sơ khách. Nếu cần tìm hoặc tạo hồ sơ, thực hiện UC21. Tiếp tục từ bước 2 với thông tin khách đã chọn. Tại bước 6, hệ thống ghi mã nhân viên và tạo phiên CONFIRMED.<br>**3a.** Giờ không hợp lệ, sân ngừng hoạt động hoặc lịch bị trùng. Hệ thống nêu lý do và cho chọn lại ở bước 2.<br>**4a.** Thiếu bảng giá cho một phần khung giờ. Hệ thống dừng báo giá và cho chọn lại ở bước 2.<br>**6a.** Người khác vừa đặt cùng sân và trùng giờ. Hệ thống từ chối lưu, cập nhật lịch và quay lại bước 1. |
| Hậu điều kiện | Khi thành công, phiên giữ khung giờ đã chọn. Phiên PENDING chờ nhân viên xác nhận (UC05). Phiên đặt hộ đã CONFIRMED. Việc tạo phiên không tự ghi nhận tiền cọc (UC20). |

## 5.2.2 UC06 – Check-in

| Thành phần | Nội dung |
|---|---|
| Mã / Tên | UC06 – Check-in |
| Tác nhân | Nhân viên quản lý |
| Mô tả | Nhân viên xác nhận khách đã đến và bắt đầu phiên chơi. |
| Tiền điều kiện | Nhân viên đã đăng nhập. Phiên cần check-in đã được xác nhận (CONFIRMED). |
| Luồng chính | 1. Nhân viên tìm và mở chi tiết phiên (UC04).<br>2. Nhân viên đối chiếu tên khách, sân, ngày và khung giờ.<br>3. Nhân viên chọn Check-in.<br>4. Hệ thống kiểm tra lại trạng thái và chuyển phiên từ CONFIRMED sang CHECKED_IN.<br>5. Hệ thống hiển thị trạng thái Đang chơi. |
| Luồng thay thế và ngoại lệ | **1a.** Không tìm thấy phiên. Nhân viên kiểm tra thông tin và tìm lại.<br>**2a.** Thông tin không khớp. Nhân viên quay lại bước 1.<br>**2b.** Khi xác định khách không đến, nhân viên dừng check-in và thực hiện hủy theo UC03. Phiên chuyển sang CANCELLED với lý do NO_SHOW.<br>**4a.** Phiên đã đổi trạng thái. Hệ thống từ chối check-in và hiển thị trạng thái mới nhất. |
| Hậu điều kiện | Check-in thành công đưa phiên sang CHECKED_IN. Nhánh khách vắng mặt kết thúc theo kết quả hủy phiên của UC03. |

## 5.2.3 UC03 – Đổi hoặc hủy lịch

| Thành phần | Nội dung |
|---|---|
| Mã / Tên | UC03 – Đổi hoặc hủy lịch |
| Tác nhân | Khách hàng, Nhân viên quản lý |
| Mô tả | Người dùng thay đổi sân hoặc thời gian chơi, hoặc hủy phiên đã đặt. |
| Tiền điều kiện | Người dùng đã đăng nhập. Khách chỉ được thao tác trên phiên của mình. Phiên đang ở trạng thái PENDING hoặc CONFIRMED. |
| Luồng chính | 1. Người dùng mở chi tiết phiên (UC04).<br>2. Hệ thống kiểm tra quyền thao tác và trạng thái phiên.<br>3. Người dùng chọn đổi lịch và nhập sân, ngày, khung giờ mới.<br>4. Hệ thống kiểm tra lịch trùng, bỏ qua chính phiên đang sửa (UC07), rồi tính lại giá (UC08).<br>5. Người dùng xác nhận lịch mới.<br>6. Hệ thống kiểm tra lại lịch, cập nhật phiên và hiển thị thông tin mới. |
| Luồng thay thế và ngoại lệ | **2a.** Sai quyền hoặc trạng thái không cho phép. Hệ thống từ chối thao tác.<br>**3a.** Người dùng chọn hủy và xác nhận. Hệ thống kiểm tra lại trạng thái, chuyển phiên sang CANCELLED, giải phóng sân và hoàn kho đúng một lần cho số lượng chưa hoàn. Kết thúc use case.<br>**4a.** Lịch mới không hợp lệ, đã có người đặt hoặc chưa có giá. Hệ thống giữ lịch cũ và quay lại bước 3.<br>**5a.** Người dùng không xác nhận. Hệ thống giữ lịch cũ và kết thúc.<br>**6a.** Lịch vừa bị người khác đặt. Hệ thống không lưu thay đổi và quay lại bước 3. |
| Hậu điều kiện | Đổi thành công giữ nguyên mã và trạng thái phiên, cập nhật lịch và tiền sân. Hủy thành công làm trống khung giờ. Hoàn kho không tự tạo giao dịch hoàn tiền. |

## 5.2.4 UC09 – Gọi dịch vụ

| Thành phần | Nội dung |
|---|---|
| Mã / Tên | UC09 – Gọi dịch vụ |
| Tác nhân | Nhân viên quản lý |
| Mô tả | Nhân viên tiếp nhận yêu cầu mua nước, cầu hoặc thuê dụng cụ của khách và ghi vào phiên. |
| Tiền điều kiện | Nhân viên đã đăng nhập. Phiên đang ở trạng thái CONFIRMED hoặc CHECKED_IN. |
| Luồng chính | 1. Nhân viên mở phiên và chọn thêm dịch vụ.<br>2. Nhân viên chọn sản phẩm và nhập số lượng.<br>3. Hệ thống kiểm tra trạng thái phiên, số lượng và tồn kho (UC12).<br>4. Hệ thống hiển thị đơn giá và thành tiền để nhân viên xác nhận.<br>5. Hệ thống kiểm tra lại tồn, ghi dòng dịch vụ theo đơn giá lúc gọi và trừ kho trong cùng một giao dịch.<br>6. Hệ thống hiển thị danh sách dịch vụ và tổng tiền mới. |
| Luồng thay thế và ngoại lệ | **3a.** Phiên không còn hợp lệ. Hệ thống dừng ghi dịch vụ.<br>**3b.** Số lượng không phải số nguyên dương hoặc vượt tồn khả dụng. Hệ thống thông báo số còn lại và quay lại bước 2.<br>**5a.** Tồn kho vừa thay đổi và không còn đủ. Hệ thống không ghi dòng dịch vụ, không trừ kho và quay lại bước 2. |
| Hậu điều kiện | Dòng dịch vụ lưu số lượng và đơn giá lúc gọi. Tồn kho giảm đúng số lượng đã ghi. Với đồ thuê, số lượng đã trả ban đầu bằng 0. |

## 5.2.5 UC10 – Ghi nhận trả vợt

| Thành phần | Nội dung |
|---|---|
| Mã / Tên | UC10 – Ghi nhận trả vợt |
| Tác nhân | Nhân viên quản lý |
| Mô tả | Nhân viên ghi nhận số vợt khách thực trả trong một hoặc nhiều lần. |
| Tiền điều kiện | Nhân viên đã đăng nhập. Phiên chưa hủy và có dòng thuê vợt còn số lượng chưa trả. |
| Luồng chính | 1. Nhân viên mở danh sách dịch vụ của phiên và chọn dòng thuê vợt.<br>2. Hệ thống hiển thị số còn phải trả bằng số đã thuê trừ số đã trả.<br>3. Nhân viên kiểm đếm vợt, nhập số thực trả và xác nhận.<br>4. Hệ thống kiểm tra loại sản phẩm, trạng thái phiên và số lượng còn phải trả.<br>5. Hệ thống tăng số đã trả và cộng kho đúng số vợt vừa nhận.<br>6. Hệ thống hiển thị số vợt còn phải trả. |
| Luồng thay thế và ngoại lệ | **3a.** Khách trả một phần. Tiếp tục từ bước 4 với số thực trả. Nếu còn đồ thuê, phiên chưa đủ điều kiện tất toán.<br>**4a.** Số nhập không phải số nguyên dương hoặc vượt số còn thuê. Hệ thống báo lỗi và quay lại bước 3.<br>**4b.** Dòng dịch vụ là hàng bán, phiên đã hủy hoặc vợt đã trả đủ. Hệ thống từ chối và không cộng kho. |
| Hậu điều kiện | Tổng số đã trả không vượt số đã thuê. Chỉ vợt thực nhận mới được cộng lại vào kho. Tiền thuê đã ghi không bị tính thêm khi trả. |

## 5.2.6 UC11 – Thanh toán hóa đơn

| Thành phần | Nội dung |
|---|---|
| Mã / Tên | UC11 – Thanh toán hóa đơn |
| Tác nhân | Nhân viên quản lý |
| Mô tả | Nhân viên đối chiếu hóa đơn, xác nhận khoản thu và kết thúc phiên chơi khi khách đã thanh toán đủ. |
| Tiền điều kiện | Nhân viên đã đăng nhập. Phiên cần tất toán đang ở trạng thái CHECKED_IN. Các khoản đã thu trước đó, nếu có, được ghi nhận trên cùng hóa đơn. |
| Luồng chính | 1. Nhân viên mở phiên và chọn thanh toán.<br>2. Hệ thống lập hoặc cập nhật hóa đơn duy nhất của phiên. Tổng hóa đơn bằng tiền sân cộng tiền dịch vụ trừ giảm giá.<br>3. Hệ thống trừ tổng giao dịch SUCCESS, kể cả tiền cọc, để hiển thị số còn phải thu.<br>4. Nhân viên đối chiếu với khách, chọn tiền mặt hoặc chuyển khoản và nhập số tiền.<br>5. Hệ thống kiểm tra số tiền và tình trạng trả đồ thuê trước khi cho tất toán.<br>6. Nhân viên xác nhận đã nhận tiền. Hệ thống ghi giao dịch SUCCESS và cập nhật hóa đơn.<br>7. Khi thu đủ, hệ thống chuyển hóa đơn sang PAID, chuyển phiên CHECKED_IN sang COMPLETED và hiển thị kết quả. |
| Luồng thay thế và ngoại lệ | **3a.** Hóa đơn đã thanh toán đủ. Hệ thống hiển thị lịch sử thu và không tạo giao dịch trùng.<br>**4a.** Khách chưa đồng ý với số tiền. Nhân viên dừng thu để đối chiếu chi tiết.<br>**5a.** Số tiền không dương hoặc vượt số còn phải thu. Hệ thống yêu cầu nhập lại ở bước 4.<br>**5b.** Còn đồ thuê chưa trả. Hệ thống chặn khoản FINAL hoặc bất kỳ khoản nào làm hóa đơn được trả đủ. Nhân viên thực hiện UC10 rồi kiểm tra lại từ bước 3.<br>**6a.** Chưa nhận được tiền. Nhân viên không xác nhận, hệ thống giữ nguyên số đã thu.<br>**7a.** Nếu mới thu một phần, hóa đơn ở trạng thái PARTIAL và phiên chưa kết thúc. |
| Hậu điều kiện | Mỗi khoản thu thành công được tính một lần. Khi tất toán thành công, hóa đơn PAID và phiên COMPLETED. |

## 5.2.7 UC17 – Xem báo cáo doanh thu

| Thành phần | Nội dung |
|---|---|
| Mã / Tên | UC17 – Xem báo cáo doanh thu |
| Tác nhân | Quản trị viên |
| Mô tả | Quản trị viên xem doanh thu đã tất toán trong khoảng ngày, theo ngày và theo sân. |
| Tiền điều kiện | Người dùng đã đăng nhập với quyền Quản trị viên. |
| Luồng chính | 1. Quản trị viên mở báo cáo doanh thu.<br>2. Quản trị viên chọn ngày bắt đầu, ngày kết thúc và yêu cầu xem báo cáo.<br>3. Hệ thống kiểm tra khoảng ngày.<br>4. Hệ thống chọn hóa đơn PAID có ngày giao dịch SUCCESS cuối cùng nằm trong khoảng đã chọn, kể cả hai ngày đầu và cuối.<br>5. Hệ thống cộng mỗi hóa đơn một lần, tổng hợp tiền sân, dịch vụ, giảm giá và doanh thu.<br>6. Hệ thống hiển thị kết quả tổng hợp, biểu đồ theo ngày và bảng theo sân. |
| Luồng thay thế và ngoại lệ | **3a.** Ngày không hợp lệ hoặc ngày bắt đầu sau ngày kết thúc. Hệ thống yêu cầu chọn lại ở bước 2.<br>**4a.** Không có hóa đơn phù hợp. Hệ thống hiển thị tổng bằng 0 và danh sách trống. |
| Hậu điều kiện | Báo cáo phản ánh khoảng ngày đã chọn. Dữ liệu nghiệp vụ không thay đổi. Khoản cọc không được cộng riêng lần thứ hai. |

## 5.2.8 UC19 – Đăng nhập

| Thành phần | Nội dung |
|---|---|
| Mã / Tên | UC19 – Đăng nhập |
| Tác nhân | Khách hàng, Nhân viên quản lý, Quản trị viên |
| Mô tả | Người dùng xác thực bằng email hoặc số điện thoại và mật khẩu để sử dụng chức năng theo vai trò. |
| Tiền điều kiện | Người dùng đang ở màn hình đăng nhập và chưa có phiên đăng nhập hợp lệ. |
| Luồng chính | 1. Người dùng nhập email hoặc số điện thoại cùng mật khẩu.<br>2. Người dùng chọn Đăng nhập.<br>3. Hệ thống kiểm tra dữ liệu nhập, xác thực thông tin và kiểm tra trạng thái tài khoản.<br>4. Hệ thống tạo phiên đăng nhập và xác định quyền theo vai trò.<br>5. Hệ thống mở màn hình đặt sân cho khách hoặc màn hình tổng quan cho nhân viên và quản trị viên. |
| Luồng thay thế và ngoại lệ | **3a.** Thiếu thông tin. Hệ thống yêu cầu nhập đủ và quay lại bước 1.<br>**3b.** Tài khoản không tồn tại hoặc mật khẩu sai. Hệ thống báo thông tin đăng nhập không hợp lệ và cho nhập lại.<br>**3c.** Tài khoản đã bị khóa. Hệ thống từ chối đăng nhập và kết thúc. |
| Hậu điều kiện | Thành công tạo phiên đăng nhập theo đúng vai trò. Nếu thất bại, hệ thống không cấp quyền truy cập. |

# 5.3 – Activity Diagram

Mỗi sơ đồ có hai làn. Làn trái thể hiện thao tác của người dùng, làn phải thể hiện xử lý của hệ thống. Hình thoi biểu diễn quyết định hoặc điểm hợp luồng. Khi gặp vòng tròn có chữ, tiếp tục tại vòng tròn cùng chữ trong chính sơ đồ đó. Các nghiệp vụ từ hình 5.3.1 đến 5.3.7 và hình 5.3.9 yêu cầu đăng nhập đúng vai trò.

## 5.3.1 Đặt sân (UC02)

![Đặt sân](hinh/5.3.1.png)

**Hình 5.3.1 – Đặt sân.** Khách tự đặt tạo phiên chờ xác nhận. Nhân viên đặt hộ tạo phiên đã xác nhận. Thu cọc là nghiệp vụ riêng (UC20).

## 5.3.2 Check-in (UC06)

![Check-in](hinh/5.3.2.png)

**Hình 5.3.2 – Check-in.** Chỉ phiên CONFIRMED được check-in. Khi khách vắng mặt, NO_SHOW là lý do hủy, không phải trạng thái phiên.

## 5.3.3 Đổi lịch (UC03)

![Đổi lịch](hinh/5.3.3.png)

**Hình 5.3.3 – Đổi lịch.** Khi kiểm tra trùng, hệ thống bỏ qua chính phiên đang sửa. Nếu đổi thất bại, lịch cũ vẫn còn hiệu lực.

## 5.3.4 Hủy lịch (UC03)

![Hủy lịch](hinh/5.3.4.png)

**Hình 5.3.4 – Hủy lịch.** Khi hủy, hệ thống chỉ hoàn phần tồn kho chưa hoàn. Hoàn kho không tự tạo giao dịch hoàn tiền.

## 5.3.5 Gọi dịch vụ (UC09, UC12)

![Gọi dịch vụ](hinh/5.3.5.png)

**Hình 5.3.5 – Gọi dịch vụ.** Nhân viên có thể giữ dịch vụ trước khi khách đến hoặc thêm dịch vụ trong lúc chơi. Đơn giá được chốt tại thời điểm gọi.

## 5.3.6 Ghi nhận trả vợt (UC10)

![Ghi nhận trả vợt](hinh/5.3.6.png)

**Hình 5.3.6 – Ghi nhận trả vợt.** Số còn thuê bằng số đã thuê trừ số đã trả. Hệ thống chỉ cộng kho số vợt thực nhận trong lần trả này.

## 5.3.7 Thanh toán hóa đơn (UC11)

![Thanh toán hóa đơn](hinh/5.3.7.png)

**Hình 5.3.7 – Thanh toán hóa đơn.** Cọc được trừ một lần trong tổng các giao dịch SUCCESS. Hệ thống chặn FINAL hoặc khoản thu đủ khi còn đồ thuê. PAID thuộc hóa đơn, COMPLETED thuộc phiên.

## 5.3.8 Đăng nhập (UC19)

![Đăng nhập](hinh/5.3.8.png)

**Hình 5.3.8 – Đăng nhập.** Đăng nhập thành công tạo phiên xác thực. Các nghiệp vụ cần xác thực sử dụng phiên này làm tiền điều kiện.

## 5.3.9 Xem báo cáo doanh thu (UC17)

![Xem báo cáo doanh thu](hinh/5.3.9.png)

**Hình 5.3.9 – Xem báo cáo doanh thu.** Mỗi hóa đơn PAID được tính một lần theo ngày giao dịch SUCCESS cuối cùng, bao gồm cả ngày đầu và ngày cuối của kỳ báo cáo.

# 5.4 – Analysis Classes

## 5.4.1 Xác định lớp phân tích

Từ các bước ở mục 5.2 và các làn hoạt động ở mục 5.3, nhóm xác định ba loại lớp theo trách nhiệm.

- **«boundary» – Lớp biên** nhận thao tác của tác nhân và hiển thị kết quả. Ví dụ, BookingView nhận ngày, sân và khung giờ khách chọn.
- **«control» – Lớp điều khiển** phối hợp các bước của một nghiệp vụ. Ví dụ, BookingService kiểm tra lịch, tính giá và chỉ tạo phiên khi khung giờ vẫn còn trống.
- **«entity» – Lớp thực thể** biểu diễn đối tượng nghiệp vụ cùng trạng thái và quy tắc liên quan. Ví dụ, Booking lưu khoảng thời gian đặt và chỉ cho phép check-in từ trạng thái CONFIRMED.

Tên lớp trong phần này dùng chung thuật ngữ với thiết kế ở mục 6.3. Các lớp biên và điều khiển mô tả trách nhiệm logic. Trong prototype, một màn hình có thể được triển khai bằng một mô-đun JavaScript.

## 5.4.2 Phân tích lớp theo use case

### Phân tích chi tiết UC02 – Đặt sân

| Lớp | Phân loại | Trách nhiệm trong UC02 |
|---|---|---|
| BookingView | «boundary» | Hiển thị lịch và báo giá, nhận sân, ngày, khung giờ và khách được chọn khi đặt hộ. Trả về mã phiên hoặc lý do từ chối. |
| BookingService | «control» | Điều phối kiểm tra sân và thời gian, chọn quy tắc tính giá, kiểm tra lại lịch trước khi lưu và quyết định trạng thái ban đầu theo người đặt. |
| User | «entity» | Xác định chủ phiên, hạng khách dùng để xét giảm giá và vai trò của người đặt hộ. |
| Court | «entity» | Xác định sân được chọn và trạng thái khai thác. Sân đang bảo trì không được nhận lịch mới. |
| PricingRule | «entity» | Xác định đơn giá theo sân, loại ngày và khoảng giờ. Một phiên có thể đi qua nhiều khung giá. |
| Booking | «entity» | Biểu diễn khách, sân, khoảng giờ, tiền sân và trạng thái của phiên. Các phiên hiện có là căn cứ kiểm tra trùng lịch. |

Ở bước 3 và 4, BookingService kiểm tra lịch và lập báo giá. Khi người dùng gửi yêu cầu ở bước 5, báo giá chưa đảm bảo sân vẫn còn trống. Vì vậy, ở bước 6, hệ thống kiểm tra lại trước khi lưu. Nếu có người vừa đặt trùng, BookingView hiển thị lịch mới và hệ thống không tạo phiên thứ hai.

Nếu cần tìm hoặc tạo hồ sơ khách khi đặt hộ, nhân viên thực hiện UC21 trước khi tiếp tục UC02. Phiên do khách tự đặt có trạng thái PENDING. Phiên do nhân viên đặt hộ có trạng thái CONFIRMED và lưu người thực hiện.

### Đối chiếu các nhóm nghiệp vụ

| Use case | «boundary» | «control» | «entity» chính |
|---|---|---|---|
| UC01, UC04 – Tra cứu lịch và phiên | DashboardView, BookingView | BookingService | Court, Booking, User |
| UC02, UC07, UC08 – Đặt sân, kiểm tra lịch, tính giá | BookingView | BookingService | User, Court, PricingRule, Booking |
| UC03 – Đổi hoặc hủy lịch | BookingView | BookingService, InventoryService | Booking, Court, PricingRule, BookingServiceLine, Product |
| UC05, UC06 – Xác nhận và check-in | BookingView | BookingService | Booking, User |
| UC09, UC10, UC12 – Dịch vụ, trả vợt và kiểm tra tồn | ServiceBillingView | InventoryService | Booking, Product, BookingServiceLine |
| UC11, UC20 – Thanh toán và thu cọc | ServiceBillingView | BillingService, InventoryService, BookingService | Booking, BookingServiceLine, Invoice, Payment |
| UC13 – Quản lý sản phẩm và kho | CourtsPricingView | InventoryService | Inventory, Product |
| UC14, UC15 – Quản lý sân và giá | CourtsPricingView | CourtService | Court, PricingRule |
| UC16 – Quản lý tài khoản | AccountView | AccountService | User |
| UC17 – Báo cáo doanh thu | ReportView | BillingService | Booking, Court, Invoice, Payment |
| UC18 – Thống kê đặt sân | ReportView | BookingStatisticsService | Court, Booking |
| UC19 – Đăng nhập | LoginView | AuthService | User |
| UC21 – Tìm hoặc tạo hồ sơ khách | BookingView | AuthService | User |

AccountView, AccountService và BookingStatisticsService là các lớp đề xuất cho UC16 và UC18. Prototype hiện có hàm tìm hoặc tạo khách trong AuthService, còn biểu mẫu đặt hộ cho phép chọn hồ sơ có sẵn.

## 5.4.3 Các lớp thực thể chính

| Lớp | Thông tin chính | Trách nhiệm nghiệp vụ |
|---|---|---|
| User – Người dùng | Mã người dùng, họ tên, số điện thoại, email, vai trò, hạng khách, trạng thái | Phân biệt khách, nhân viên và quản trị viên. Xác định quyền đặt hộ và hạng ưu đãi. |
| Court – Sân | Mã sân, tên, loại, trạng thái | Xác định sân đang khai thác hay bảo trì. |
| PricingRule – Quy tắc giá | Sân, loại ngày, giờ bắt đầu và kết thúc, đơn giá theo giờ, hiệu lực | Xác định khoảng giờ được áp dụng và tiền sân tương ứng. |
| Booking – Phiên đặt sân | Mã phiên, khách, sân, nhân viên nếu có, ngày, giờ, tiền sân, trạng thái, ghi chú | Quản lý vòng đời phiên từ lúc đặt đến khi hoàn thành hoặc hủy. |
| Product – Sản phẩm | Mã sản phẩm, tên, loại, đơn vị, đơn giá, số lượng tồn | Phân biệt hàng bán và đồ thuê. Kiểm tra tồn khả dụng, ghi nhận xuất và hoàn kho. |
| BookingServiceLine – Dòng dịch vụ | Phiên, sản phẩm, số lượng, đơn giá khi gọi, số đã trả | Tính thành tiền theo giá đã chốt và số đồ thuê còn phải trả. |
| Invoice – Hóa đơn | Mã hóa đơn, phiên, tiền sân, tiền dịch vụ, giảm giá, tổng tiền, trạng thái thanh toán | Tổng hợp chi phí và xác định số còn phải thu sau các giao dịch thành công. |
| Payment – Giao dịch thu tiền | Hóa đơn, số tiền, thời điểm, phương thức, loại thu, trạng thái | Ghi nhận từng lần thu cọc hoặc tất toán và cung cấp căn cứ đối chiếu doanh thu. |

**Phân biệt các khái niệm dễ nhầm.** BookingService điều phối nghiệp vụ đặt sân. BookingServiceLine là một dòng dịch vụ gắn với phiên, tương ứng bảng BookingServices. Inventory biểu diễn danh mục kho ở mức phân tích. Số lượng tồn được lưu tại Products.stock_quantity, số đã trả tại BookingServices.returned_quantity. Vì vậy, mô hình có tám thực thể lưu trữ chính và một lớp tập hợp Inventory.

## 5.4.4 Sơ đồ lớp phân tích

Các trang 13–20 của tệp SV3_Chuong5.drawio lần lượt minh họa tám đặc tả ở mục 5.2. Trang 21 trình bày quan hệ tổng thể. Mũi tên nét đứt biểu diễn quan hệ sử dụng. Thứ tự thông điệp được mô tả ở mục 6.2.

![5.4a – UC02 – Đặt sân](hinh/5.4a.png)

**Hình 5.4a – UC02 – Đặt sân.** BookingView nhận sân và khung giờ. BookingService kiểm tra lịch, áp dụng giá theo sân và hạng khách, rồi tạo phiên khi sân vẫn còn trống.

![5.4b – UC06 – Check-in](hinh/5.4b.png)

**Hình 5.4b – UC06 – Check-in.** BookingService đối chiếu người thực hiện và phiên đã chọn. Chỉ phiên CONFIRMED được chuyển sang CHECKED_IN.

![5.4c – UC03 – Đổi hoặc hủy lịch](hinh/5.4c.png)

**Hình 5.4c – UC03 – Đổi hoặc hủy lịch.** Khi đổi lịch, BookingService kiểm tra sân và tính lại giá. Khi hủy, sự kiện đổi trạng thái đi qua EventBus để InventoryService hoàn kho phần chưa hoàn. Mũi tên giữa hai lớp điều khiển biểu diễn phối hợp qua sự kiện.

![5.4d – UC09 – Gọi dịch vụ](hinh/5.4d.png)

**Hình 5.4d – UC09 – Gọi dịch vụ.** InventoryService kiểm tra trạng thái phiên và tồn kho trước khi ghi BookingServiceLine. Dòng dịch vụ lưu đơn giá lúc gọi.

![5.4e – UC10 – Ghi nhận trả vợt](hinh/5.4e.png)

**Hình 5.4e – UC10 – Ghi nhận trả vợt.** InventoryService đối chiếu số đã thuê và số đã trả trên BookingServiceLine. Mỗi lần trả chỉ làm tăng tồn kho Product theo số thực nhận.

![5.4f – UC11 – Thanh toán hóa đơn](hinh/5.4f.png)

**Hình 5.4f – UC11 – Thanh toán hóa đơn.** BillingService kiểm tra đồ thuê qua InventoryService trước khi tất toán. Khi hóa đơn PAID, BookingService chỉ kết thúc phiên đang CHECKED_IN.

![5.4g – UC17 – Xem báo cáo doanh thu](hinh/5.4g.png)

**Hình 5.4g – UC17 – Xem báo cáo doanh thu.** BillingService lọc hóa đơn PAID theo ngày giao dịch SUCCESS cuối cùng. Mỗi hóa đơn được tính một lần và được phân nhóm theo sân của phiên đặt.

![5.4h – UC19 – Đăng nhập](hinh/5.4h.png)

**Hình 5.4h – UC19 – Đăng nhập.** AuthService kiểm tra thông tin đăng nhập và trạng thái tài khoản User. Khi xác thực thành công, hệ thống dùng vai trò của người dùng để xác định các chức năng được phép truy cập.

![5.4i – Quan hệ thực thể](hinh/5.4i.png)

**Hình 5.4i – Quan hệ thực thể.** Hình thoi đặc chỉ quan hệ hợp thành, hình thoi rỗng chỉ quan hệ tập hợp. Bội số ở mỗi đầu cho biết số đối tượng có thể liên kết với một đối tượng ở đầu đối diện.

## 5.4.5 Quan hệ giữa các lớp

| Quan hệ | Bội số | Ý nghĩa |
|---|---|---|
| User – Booking | 1 ↔ 0..* | Mỗi phiên thuộc một khách. Một khách có thể chưa đặt hoặc đã đặt nhiều phiên. |
| Court – Booking | 1 ↔ 0..* | Một phiên sử dụng một sân. Một sân có nhiều phiên ở các khoảng giờ không trùng nhau khi lịch còn hiệu lực. |
| Court – PricingRule | 1 ↔ 1..* | Mỗi quy tắc giá thuộc một sân. Mô hình xét sân đã cấu hình giá để nhận đặt. |
| Booking – BookingServiceLine | 1 ↔ 0..* | Phiên có thể chưa gọi dịch vụ. Mỗi dòng dịch vụ thuộc đúng một phiên. |
| Product – BookingServiceLine | 1 ↔ 0..* | Một dòng dịch vụ ghi một sản phẩm. Một sản phẩm có thể xuất hiện ở nhiều dòng. |
| Inventory – Product | 1 ↔ 0..* | Kho tập hợp các sản phẩm được quản lý tại cơ sở. |
| Booking – Invoice | 1 ↔ 0..1 | Mỗi phiên có tối đa một hóa đơn. Phiên mới đặt có thể chưa lập hóa đơn. |
| Invoice – Payment | 1 ↔ 0..* | Một hóa đơn có thể chưa thu tiền hoặc đã thu nhiều đợt, bao gồm tiền cọc. |

Hình 5.4b thể hiện User trong vai trò chủ phiên. Ngoài chủ phiên, mỗi Booking có thể lưu thêm một nhân viên đặt hộ hoặc xác nhận qua staff_id. Quan hệ này là tùy chọn vì khách có thể tự gửi yêu cầu trước khi nhân viên tiếp nhận.

**Ví dụ liên kết giữa các nghiệp vụ.** Một phiên thuê hai vợt và đã trả một. BookingServiceLine ghi số thuê bằng 2 và số đã trả bằng 1. InventoryService chỉ cộng lại một vợt vào kho. Khi nhân viên yêu cầu tất toán, BillingService kiểm tra số còn thuê và yêu cầu trả vợt còn lại. Sau khi thu đủ, Invoice chuyển sang PAID và Booking đang CHECKED_IN chuyển sang COMPLETED.

# 9.4. Đặt sân và quản lý phiên chơi (SV3)

Màn hình **Đặt sân & Phiên chơi** giúp khách chọn lịch và xem số tiền dự kiến trước khi gửi yêu cầu. Nhân viên sử dụng cùng màn hình để đặt hộ, xác nhận lịch và ghi nhận khách đến sân. Hai khu vực đặt cạnh nhau giúp người dùng đối chiếu yêu cầu mới với các phiên đã lưu.

## 9.4.1. Tạo yêu cầu đặt sân

Khách chọn sân, ngày chơi, giờ bắt đầu, giờ kết thúc và có thể nhập ghi chú. Khi đặt hộ, nhân viên chọn thêm một khách hàng có sẵn. Hệ thống kiểm tra lịch (UC07) và tính giá theo khung giờ (UC08). Biểu mẫu hiển thị tình trạng sân, giá gốc, chiết khấu và số tiền dự kiến.

![Biểu mẫu đặt sân của khách VIP](hinh/9.4a_DatSan.png)

*Hình 9.4a – Khách VIP chọn sân S01 từ 10:00 đến 12:00 ngày 21/12/2026. Tiền sân gốc là 120.000 đồng. Sau khi giảm 10%, khách dự kiến trả 108.000 đồng.*

Trong UC02, khách chọn **Gửi yêu cầu đặt sân** để tạo phiên chờ xác nhận (PENDING). Nhân viên chọn **Tạo & Xác nhận đặt sân** khi đặt hộ để tạo phiên đã xác nhận (CONFIRMED). Khoản dự kiến trên biểu mẫu chỉ gồm tiền sân sau ưu đãi. Tiền dịch vụ và các khoản đã thu được đối chiếu khi thanh toán ở mục 9.5.

## 9.4.2. Xem chi tiết và xử lý phiên

Người dùng lọc danh sách theo ngày và chọn một dòng để xem mã phiên, trạng thái, khách hàng, hạng khách, sân, thời gian và tiền sân sau ưu đãi (UC04). Khách chỉ xem phiên của mình. Nhân viên và quản trị viên có thể thao tác trên phiên của khách.

![Chi tiết phiên đặt hộ trên giao diện nhân viên](hinh/9.4b_ChiTiet.png)

*Hình 9.4b – Nhân viên xem phiên đã xác nhận ở bên phải. Biểu mẫu bên trái dùng cho yêu cầu mới và có thể chọn ngày khác với phiên đang xem.*

| Trạng thái | Thao tác trên phiên |
|---|---|
| Chờ xác nhận (PENDING) | Khách có thể đổi hoặc hủy lịch của mình (UC03). Nhân viên có thể xác nhận yêu cầu (UC05). |
| Đã xác nhận (CONFIRMED) | Có thể đổi hoặc hủy lịch. Nhân viên có thể check-in (UC06) hoặc chuyển sang Dịch vụ & Thanh toán để giữ dịch vụ trước. |
| Đang chơi (CHECKED_IN) | Nhân viên có thể chuyển sang Dịch vụ & Thanh toán. Giao diện không còn hiển thị nút đổi hoặc hủy lịch. |
| Đã hoàn thành (COMPLETED) hoặc Đã hủy (CANCELLED) | Người dùng xem lại thông tin phiên. Các thao tác thay đổi lịch và check-in không còn khả dụng. |

Để đổi lịch, người dùng sửa sân hoặc thời gian trong **Đổi lịch nhanh** và chọn **Cập nhật lịch**. Hệ thống kiểm tra trùng giờ và tính lại tiền sân trước khi lưu. Để hủy phiên, người dùng chọn **Hủy đặt sân** và xác nhận.

## 9.4.3. Xử lý trùng lịch

Hệ thống kiểm tra lại sân khi người dùng gửi yêu cầu. Nếu khung giờ đã được đặt, biểu mẫu hiển thị lỗi và giữ các trường đã nhập để người dùng chọn giờ hoặc sân khác. Phiên đã lưu vẫn hiển thị trong danh sách.

![Thông báo trùng lịch khi gửi yêu cầu](hinh/9.4c_TrungLich.png)

*Hình 9.4c – Yêu cầu thứ hai trùng sân và giờ với phiên số 9 bị từ chối. Hệ thống không tạo thêm phiên.*
