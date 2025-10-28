<template>
  <div class="verification-container">
    <div class="verification-card">
      <div v-if="isLoading">
        <h2>Đang xác thực Email...</h2>
        <p>Vui lòng đợi trong giây lát.</p>
      </div>

      <div v-if="message" class="success-message">
        <h2>Xác thực thành công!</h2>
        <p>{{ message }}</p>
        <router-link to="/login" class="btn-primary">Đi đến trang Đăng nhập</router-link>
      </div>

      <div v-if="error" class="error-message">
        <h2>Xác thực thất bại</h2>
        <p>{{ error }}</p>
        <router-link to="/register">Quay lại trang Đăng ký</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import AuthService from '../services/AuthService';

const route = useRoute();
const isLoading = ref(true);
const message = ref(null);
const error = ref(null);

// Hàm này sẽ tự động chạy ngay khi trang được tải
onMounted(async () => {
  // 1. Lấy token từ URL
  const token = route.query.token;

  if (!token) {
    error.value = "Đường dẫn xác thực không hợp lệ hoặc thiếu mã token.";
    isLoading.value = false;
    return;
  }

  // 2. Gửi token đến backend để xác minh
  try {
    const response = await AuthService.verifyEmail(token);
    message.value = response.data; // "Xác thực email thành công. Bây giờ bạn có thể đăng nhập."
  } catch (err) {
    error.value = err.response?.data || "Mã xác thực không hợp lệ hoặc đã hết hạn.";
  } finally {
    isLoading.value = false; // Luôn tắt trạng thái loading sau khi hoàn tất
  }
});
</script>

<style scoped>
.verification-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px;
}
.verification-card {
  text-align: center;
  padding: 2rem;
  border: 1px solid #eee;
  border-radius: 8px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
  max-width: 500px;
}
.success-message h2 {
  color: #28a745;
}
.error-message h2 {
  color: #dc3545;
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
</style>