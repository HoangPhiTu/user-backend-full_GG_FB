<template>
  <div class="container">
    <p>Login successful, you are being redirected...</p>
    <div class="spinner"></div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

onMounted(() => {
  const token = route.query.token;
  if (token && typeof token === 'string') {
    // Gọi action trong store để lưu token và chuyển hướng
    authStore.handleLoginSuccess(token);
  } else {
    // Nếu không có token, quay về trang login với lỗi
    authStore.error = "Login with Google failed. No token received.";
    router.push('/login');
  }
});
</script>

<style scoped>
.container { text-align: center; margin-top: 100px; }
.spinner {
  margin: 20px auto;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #3498db;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
}
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>