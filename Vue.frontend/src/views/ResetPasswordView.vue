<template>
  <div class="reset-password-container">
    <div class="reset-password-card">
      <h2>Đặt Lại Mật Khẩu</h2>
      
      <!-- Email Method -->
      <div v-if="resetMethod === 'email'">
        <p class="info-text">
          Mã OTP đã được gửi đến <strong>{{ email }}</strong>. 
          Vui lòng nhập mã OTP bên dưới.
        </p>
      </div>
      

      <!-- Step 1: Verify OTP -->
      <form @submit.prevent="handleVerifyOtp" v-if="!isOtpVerified" class="otp-form">
        <div class="form-group">
          <label for="otp">Mã OTP:</label>
          <input 
            type="text" 
            id="otp"
            v-model="otp" 
            required 
            maxlength="6"
            placeholder="Nhập mã OTP 6 số"
            class="otp-input"
          />
          <small class="form-help">Nhập mã OTP 6 số bạn đã nhận được</small>
        </div>
        <button type="submit" :disabled="isVerifying" class="btn-primary">
          {{ isVerifying ? 'Đang xác thực...' : 'Xác Thực OTP' }}
        </button>
      </form>

      <!-- Step 2: Reset Password -->
      <form @submit.prevent="handleResetPassword" v-if="isOtpVerified" class="password-form">
        <div class="form-group">
          <label for="newPassword">Mật khẩu mới:</label>
          <input 
            type="password" 
            id="newPassword"
            v-model="newPassword" 
            required 
            minlength="6"
            placeholder="Nhập mật khẩu mới"
          />
          <small class="form-help">Mật khẩu phải có ít nhất 6 ký tự</small>
        </div>
        <div class="form-group">
          <label for="confirmPassword">Xác nhận mật khẩu:</label>
          <input 
            type="password" 
            id="confirmPassword"
            v-model="confirmPassword" 
            required 
            minlength="6"
            placeholder="Nhập lại mật khẩu mới"
          />
        </div>
        <button type="submit" :disabled="isResetting || !isPasswordMatch" class="btn-primary">
          {{ isResetting ? 'Đang đặt lại...' : 'Đặt Lại Mật Khẩu' }}
        </button>
        <p v-if="!isPasswordMatch && confirmPassword" class="error-message">
          Mật khẩu xác nhận không khớp
        </p>
      </form>
      
      <!-- Messages -->
      <div v-if="message" class="success-message">{{ message }}</div>
      <div v-if="error" class="error-message">{{ error }}</div>

      <!-- Back to Forgot Password -->
      <div class="back-section">
        <router-link to="/forgot-password">← Quay lại</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useToast } from 'vue-toastification';
import AuthService from '../services/AuthService';
import { useRouter } from 'vue-router';
import { usePasswordResetStore } from '../stores/passwordReset';

const passwordResetStore = usePasswordResetStore();
const router = useRouter();
const toast = useToast();

// Biến trạng thái để quản lý giao diện
const isOtpVerified = ref(false);
const isVerifying = ref(false);
const isResetting = ref(false);

const email = ref(passwordResetStore.emailForReset);
const resetMethod = ref(passwordResetStore.resetMethod);
const otp = ref('');
const newPassword = ref('');
const confirmPassword = ref('');
const message = ref('');
const error = ref('');

// Computed để kiểm tra mật khẩu khớp
const isPasswordMatch = computed(() => {
  return newPassword.value === confirmPassword.value;
});

// Hàm xử lý khi người dùng nhấn "Verify OTP"
const handleVerifyOtp = async () => {
  isVerifying.value = true;
  error.value = '';
  try {
    if (resetMethod.value === 'email') {
      await AuthService.verifyOtp({
        email: email.value,
        otp: otp.value
      });
    }
    
    // Nếu thành công, chuyển sang bước 2
    isOtpVerified.value = true; 
    message.value = 'OTP đã được xác thực thành công! Vui lòng nhập mật khẩu mới.';
    toast.success('OTP đã được xác thực thành công!');
  } catch (err) {
    error.value = 'Mã OTP không hợp lệ hoặc đã hết hạn. Vui lòng thử lại.';
    toast.error(error.value);
  } finally {
    isVerifying.value = false;
  }
};

// Hàm xử lý khi người dùng nhấn "Reset Password"
const handleResetPassword = async () => {
  if (!isPasswordMatch.value) {
    error.value = 'Mật khẩu xác nhận không khớp.';
    return;
  }

  isResetting.value = true;
  error.value = '';
  try {
    if (resetMethod.value === 'email') {
      await AuthService.resetPassword({
        email: email.value,
        otp: otp.value,
        newPassword: newPassword.value
      });
    }

    message.value = 'Mật khẩu đã được đặt lại thành công! Đang chuyển hướng đến trang đăng nhập...';
    passwordResetStore.clearAll();
    toast.success('Mật khẩu đã được đặt lại thành công!');
    
    setTimeout(() => router.push('/login'), 3000);

  } catch (err) {
    error.value = 'Có lỗi xảy ra. Vui lòng thử lại.';
    toast.error(error.value);
  } finally {
    isResetting.value = false;
  }
};
</script>

<style scoped>
.reset-password-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 100px);
  background-color: #f4f6f9;
  padding: 2rem;
}

.reset-password-card {
  background: white;
  padding: 2.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 450px;
  text-align: center;
}

.reset-password-card h2 {
  margin-top: 0;
  margin-bottom: 1.5rem;
  color: #2c3e50;
}

.info-text {
  color: #6c757d;
  margin-bottom: 2rem;
  line-height: 1.5;
  padding: 1rem;
  background-color: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #007bff;
}

.otp-form, .password-form {
  text-align: left;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #495057;
}

.form-group input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ced4da;
  border-radius: 6px;
  font-size: 1rem;
  box-sizing: border-box;
  transition: border-color 0.2s;
}

.form-group input:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.otp-input {
  text-align: center;
  font-size: 1.2rem;
  letter-spacing: 0.5rem;
  font-weight: bold;
}

.form-help {
  display: block;
  margin-top: 0.25rem;
  font-size: 0.875rem;
  color: #6c757d;
}

.btn-primary {
  width: 100%;
  padding: 0.875rem;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 500;
  transition: background-color 0.2s;
}

.btn-primary:hover:not(:disabled) {
  background-color: #0056b3;
}

.btn-primary:disabled {
  background-color: #6c757d;
  cursor: not-allowed;
}

.success-message {
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
  padding: 0.75rem;
  border-radius: 6px;
  margin-top: 1rem;
}

.error-message {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
  padding: 0.75rem;
  border-radius: 6px;
  margin-top: 1rem;
}

.back-section {
  margin-top: 2rem;
  padding-top: 1rem;
  border-top: 1px solid #e9ecef;
}

.back-section a {
  color: #007bff;
  text-decoration: none;
  font-weight: 500;
}

.back-section a:hover {
  text-decoration: underline;
}
</style>