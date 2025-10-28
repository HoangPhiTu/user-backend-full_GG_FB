# Hướng dẫn sử dụng Frontend - Chess Application

## Tổng quan

Frontend của ứng dụng Chess đã được cập nhật với các chức năng mới để hỗ trợ:
- Liên kết tài khoản Google với tài khoản LOCAL
- Quản lý số điện thoại
- Đặt lại mật khẩu bằng OTP qua email hoặc SMS
- Giao diện thân thiện với người dùng

## Các chức năng chính

### 1. Liên kết tài khoản Google

**Cách hoạt động:**
- Khi người dùng đăng nhập bằng Google với email đã tồn tại trong hệ thống
- Hệ thống sẽ hiển thị modal yêu cầu nhập mật khẩu của tài khoản LOCAL
- Sau khi xác thực thành công, tài khoản Google sẽ được liên kết với tài khoản LOCAL

**Giao diện:**
- Modal popup với form nhập mật khẩu
- Thông báo toast khi thành công/thất bại
- Tự động chuyển hướng sau khi liên kết thành công

### 2. Quản lý số điện thoại

**Vị trí:** Trang Profile (`/profile`)

**Chức năng:**
- Thêm số điện thoại mới
- Cập nhật số điện thoại hiện có
- Validation format số điện thoại
- Kiểm tra trùng lặp số điện thoại

**Giao diện:**
- Section riêng biệt trong trang Profile
- Form động hiển thị khi cần thiết
- Validation real-time
- Toast notifications cho feedback

### 3. Đặt lại mật khẩu bằng OTP

**Trang Forgot Password (`/forgot-password`):**
- Lựa chọn phương thức: Email hoặc SMS
- Giao diện tab để chuyển đổi giữa 2 phương thức
- Validation input theo từng phương thức
- Toast notifications khi gửi OTP thành công

**Trang Reset Password (`/reset-password`):**
- 2 bước: Xác thực OTP → Đặt mật khẩu mới
- Hiển thị thông tin phương thức đã chọn
- Validation mật khẩu mới và xác nhận
- Progress indicator và loading states

### 4. Toast Notifications

**Tích hợp:** Vue Toastification
- Thông báo thành công/thất bại
- Tự động ẩn sau 3 giây
- Có thể đóng thủ công
- Responsive và đẹp mắt

## Cấu trúc file đã cập nhật

### Backend (demo/)
```
src/main/java/com/users_google/demo/
├── model/User.java (thêm phoneNumber)
├── repository/UserRepository.java (thêm findByPhoneNumber)
├── user/
│   ├── UserController.java (thêm updatePhone endpoint)
│   ├── UserService.java (thêm updatePhone method)
│   └── dto/UpdatePhoneRequest.java (mới)
└── resources/db/migration/
    └── V3__Add_Phone_Number_Field.sql (mới)
```

### Frontend (chess-frontend/)
```
src/
├── main.js (cấu hình toast)
├── services/
│   ├── AuthService.js (thêm phone OTP methods)
│   └── UserService.js (thêm updatePhone)
├── stores/
│   └── passwordReset.js (thêm phone support)
├── views/
│   ├── ProfileView.vue (thêm phone management)
│   ├── ForgotPasswordView.vue (thêm phone option)
│   ├── ResetPasswordView.vue (hỗ trợ phone)
│   └── LoginView.vue (cải thiện account linking)
└── router/index.js (cập nhật route guards)
```

## API Endpoints mới

### Backend
- `PUT /api/users/me/phone` - Cập nhật số điện thoại
- `POST /api/password/forgot-by-phone` - Gửi OTP qua SMS
- `POST /api/password/verify-otp-by-phone` - Xác thực OTP qua phone
- `POST /api/password/reset-by-phone` - Đặt lại mật khẩu qua phone

### Frontend Services
- `UserService.updatePhone(phoneData)` - Cập nhật số điện thoại
- `AuthService.forgotPasswordByPhone(phoneNumber)` - Gửi OTP qua SMS
- `AuthService.verifyOtpByPhone(data)` - Xác thực OTP qua phone
- `AuthService.resetPasswordByPhone(data)` - Đặt lại mật khẩu qua phone

## Cách sử dụng

### 1. Thêm số điện thoại
1. Đăng nhập vào hệ thống
2. Vào trang Profile
3. Tìm section "Phone Number"
4. Nhấn "Add Phone Number" hoặc "Update Phone"
5. Nhập số điện thoại với mã quốc gia
6. Nhấn "Save Phone"

### 2. Đặt lại mật khẩu qua SMS
1. Vào trang Forgot Password
2. Chọn tab "📱 Số điện thoại"
3. Nhập số điện thoại đã đăng ký
4. Nhấn "Gửi OTP qua SMS"
5. Vào trang Reset Password
6. Nhập mã OTP nhận được
7. Nhập mật khẩu mới và xác nhận

### 3. Liên kết tài khoản Google
1. Đăng nhập bằng Google với email đã tồn tại
2. Hệ thống sẽ hiển thị modal liên kết
3. Nhập mật khẩu của tài khoản LOCAL
4. Nhấn "Liên kết & Đăng nhập"
5. Tài khoản sẽ được liên kết và đăng nhập tự động

## Tính năng UX/UI

### Responsive Design
- Tất cả components đều responsive
- Mobile-friendly forms
- Touch-friendly buttons

### Loading States
- Loading indicators cho tất cả async operations
- Disabled states khi đang xử lý
- Progress feedback cho user

### Error Handling
- Validation messages rõ ràng
- Error boundaries cho các lỗi không mong muốn
- Fallback UI khi có lỗi

### Accessibility
- Proper labels cho form inputs
- Keyboard navigation support
- Screen reader friendly
- Color contrast compliance

## Dependencies mới

```json
{
  "vue-toastification": "^2.0.0-rc.5"
}
```

## Chạy ứng dụng

```bash
# Backend
cd demo
mvn spring-boot:run

# Frontend
cd chess-frontend
npm run dev
```

## Lưu ý

1. **Database Migration**: Cần chạy migration để thêm trường phone_number
2. **SMS Service**: Backend cần cấu hình SMS service để gửi OTP
3. **Environment Variables**: Cần cấu hình các biến môi trường cho SMS
4. **Testing**: Nên test các chức năng mới trên nhiều trình duyệt

## Troubleshooting

### Lỗi thường gặp:
1. **Phone number validation**: Đảm bảo nhập đúng format với mã quốc gia
2. **OTP timeout**: OTP có thời hạn 24 giờ
3. **Account linking**: Cần đảm bảo session không bị timeout
4. **Toast not showing**: Kiểm tra cấu hình vue-toastification

### Debug:
- Mở Developer Tools để xem console logs
- Kiểm tra Network tab để debug API calls
- Sử dụng Vue DevTools để debug state
