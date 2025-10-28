<template>
  <div class="forgot-password-container">
    <div class="forgot-password-card">
      <h2>Quên Mật Khẩu</h2>
      <p>Nhập email để nhận mã OTP đặt lại mật khẩu.</p>
      
      <!-- Method Selection -->
      <div class="method-selection">
        <button 
          @click="resetMethod = 'email'" 
          :class="{ active: resetMethod === 'email' }"
          class="method-btn"
        >
          📧 Email
        </button>

      </div>

      <!-- Email Form -->
      <form v-if="resetMethod === 'email'" @submit.prevent="handleForgotPasswordByEmail">
        <div class="form-group">
          <label for="email">Email:</label>
          <input 
            type="email" 
            id="email"
            v-model="email" 
            required 
            :disabled="isLoading"
            placeholder="Nhập địa chỉ email của bạn"
          />
        </div>
        <button type="submit" :disabled="isLoading" class="btn-primary">
          {{ isLoading ? 'Đang gửi...' : 'Gửi OTP qua Email' }}
        </button>
      </form>



      <!-- Messages -->
      <div v-if="message" class="success-message">{{ message }}</div>
      <div v-if="error" class="error-message">{{ error }}</div>

      <!-- Back to Login -->
      <div class="back-to-login">
        <router-link to="/login">← Quay lại đăng nhập</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useToast } from 'vue-toastification';
import AuthService from '../services/AuthService';
import { useRouter } from 'vue-router';
import { usePasswordResetStore } from '../stores/passwordReset';

const email = ref('');
const resetMethod = ref('email'); // Default to email
const message = ref('');
const error = ref('');
const isLoading = ref(false);
const router = useRouter();
const passwordResetStore = usePasswordResetStore();
const toast = useToast();

const handleForgotPasswordByEmail = async () => {
  isLoading.value = true;
  error.value = '';
  message.value = '';
  try {
    await AuthService.forgotPassword(email.value);
    
    // Lưu email vào store
    passwordResetStore.setEmail(email.value);
    passwordResetStore.setResetMethod('email');
    
    toast.success('OTP đã được gửi đến email của bạn!');
    // Chuyển hướng đến trang reset password
    router.push('/reset-password');

  } finally {
    isLoading.value = false;
  }
};


</script>

<style scoped>
.forgot-password-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 100px);
  background-color: #f4f6f9;
  padding: 2rem;
}

.forgot-password-card {
  background: white;
  padding: 2.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 450px;
  text-align: center;
}

.forgot-password-card h2 {
  margin-top: 0;
  margin-bottom: 1rem;
  color: #2c3e50;
}

.forgot-password-card p {
  color: #6c757d;
  margin-bottom: 2rem;
  line-height: 1.5;
}

.method-selection {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  justify-content: center;
}

.method-btn {
  flex: 1;
  padding: 0.75rem 1rem;
  border: 2px solid #e9ecef;
  background: white;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 500;
  transition: all 0.2s;
}

.method-btn:hover {
  border-color: #007bff;
  background-color: #f8f9ff;
}

.method-btn.active {
  border-color: #007bff;
  background-color: #007bff;
  color: white;
}

.form-group {
  text-align: left;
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

.form-group input:disabled {
  background-color: #f8f9fa;
  cursor: not-allowed;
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

.back-to-login {
  margin-top: 2rem;
  padding-top: 1rem;
  border-top: 1px solid #e9ecef;
}

.back-to-login a {
  color: #007bff;
  text-decoration: none;
  font-weight: 500;
}

.back-to-login a:hover {
  text-decoration: underline;
}
</style>