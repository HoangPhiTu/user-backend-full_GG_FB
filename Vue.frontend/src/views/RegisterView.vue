<template>
  <div class="register-container">
    <div class="register-card">
      <div v-if="registrationSuccess" class="success-message">
        <h2>Đăng ký thành công!</h2>
        <p>Chúng tôi đã gửi một email xác thực đến địa chỉ của bạn. Vui lòng kiểm tra hộp thư đến và làm theo hướng dẫn để kích hoạt tài khoản.</p>
        <router-link to="/login" class="btn-primary">Đi đến trang Đăng nhập</router-link>
      </div>

      <form @submit.prevent="handleRegister" v-if="!registrationSuccess">
        <h2>Tạo tài khoản</h2>
        
        <div v-if="generalError" class="general-error">
          {{ generalError }}
        </div>

        <div class="form-group">
          <label for="username">Tên người dùng</label>
          <input type="text" id="username" v-model="form.username" required />
          <p v-if="errors.username" class="error-message">{{ errors.username }}</p>
        </div>
        
        <div class="form-group">
          <label for="email">Địa chỉ Email</label>
          <input type="email" id="email" v-model="form.email" required />
          <p v-if="errors.email" class="error-message">{{ errors.email }}</p>
        </div>


        <div class="form-group">
          <label for="password">Mật khẩu</label>
          <input type="password" id="password" v-model="form.password" required />
          <p v-if="errors.password" class="error-message">{{ errors.password }}</p>
        </div>
        
        <button type="submit" :disabled="isLoading">
          {{ isLoading ? 'Đang xử lý...' : 'Đăng ký' }}
        </button>

        <p class="login-link">
          Đã có tài khoản? <router-link to="/login">Đăng nhập</router-link>
        </p>
      </form>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useAuthStore } from '../stores/auth';

const form = reactive({
  username: '',
  email: '',
  password: ''
});

const errors = reactive({
  username: null,
  email: null,
  password: null,
});

const generalError = ref(null);
const isLoading = ref(false);
const registrationSuccess = ref(false); // <-- Thêm trạng thái thành công
const authStore = useAuthStore();

const handleRegister = async () => {
  Object.keys(errors).forEach(key => errors[key] = null);
  generalError.value = null;
  isLoading.value = true;
  
  try {
    await authStore.register(form);
    // CẬP NHẬT: Gán trạng thái thành công để thay đổi giao diện
    registrationSuccess.value = true;
  } catch (error) {
    if (error.response && error.response.status === 400) {
      const errorData = error.response.data;
      if (typeof errorData === 'object' && !errorData.errorCode) {
        Object.assign(errors, errorData);
      } else {
        generalError.value = errorData;
      }
    } else {
      generalError.value = "Đã có lỗi không mong muốn xảy ra. Vui lòng thử lại.";
    }
  } finally {
    isLoading.value = false;
  }
};
</script>

<style scoped>
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 100px);
  background-color: #f4f6f9;
}
.register-card {
  background: white;
  padding: 2.5rem;
  border-radius: 8px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 450px; /* Tăng chiều rộng một chút */
}
.success-message {
  text-align: center;
}
.success-message h2 {
  color: #28a745;
}
.success-message p {
  line-height: 1.6;
  color: #555;
}
.btn-primary {
  display: inline-block;
  margin-top: 1.5rem;
  padding: 12px 25px;
  background-color: #007bff;
  color: white;
  text-decoration: none;
  border-radius: 5px;
  font-weight: bold;
}
.form-group {
  text-align: left;
  margin-bottom: 1rem;
}
.error-message {
  color: #dc3545;
  font-size: 13px;
  margin-top: 5px;
}
.general-error {
  color: #721c24;
  background-color: #f8d7da;
  border: 1px solid #f5c6cb;
  padding: 1rem;
  border-radius: 5px;
  margin-bottom: 1.5rem;
  text-align: center;
}

h2 {
  margin-top: 0;
  margin-bottom: 1.5rem;
}


.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
}

.form-group input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-sizing: border-box;
}

button[type='submit'] {
  width: 100%;
  padding: 12px;
  background-color: #28a745; /* Màu xanh lá cho đăng ký */
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  font-weight: bold;
  margin-top: 1rem;
}

button:disabled {
  background-color: #94d3a2;
  cursor: not-allowed;
}

.login-link {
  margin-top: 1.5rem;
  font-size: 14px;
  color: #6c757d;
}
.error-message {
  color: #dc3545;
  font-size: 13px;
  margin-top: 5px;
  text-align: left;
}

.form-help {
  display: block;
  margin-top: 0.25rem;
  font-size: 0.875rem;
  color: #6c757d;
}
</style>