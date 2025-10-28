<template>
  <div class="login-container">
    <div class="login-card">

      <h2>Đăng nhập</h2>



      <div v-if="errorMessage" class="general-error">

        {{ errorMessage }}

      </div>



      <form @submit.prevent="handleLogin">

        <div class="form-group">

          <label for="username">Tên người dùng</label>

          <input type="text" id="username" v-model="username" required />

        </div>

        <div class="form-group">

          <label for="password">Mật khẩu</label>

          <input type="password" id="password" v-model="password" required />

        </div>

        <div class="forgot-password-link">

          <router-link to="/forgot-password">Quên mật khẩu?</router-link>

        </div>

       

        <button type="submit" :disabled="isLoading">

          {{ isLoading ? 'Đang đăng nhập...' : 'Đăng nhập' }}

        </button>

      </form>



      <div class="divider">HOẶC</div>



      <div class="social-logins">

        <a href="#" @click.prevent="handleOAuthLogin('google')" class="social-btn google-btn">

          <img src="https://developers.google.com/identity/images/g-logo.png" alt="Google logo" />

          Đăng nhập với Google

        </a>

        <a href="#" @click.prevent="handleOAuthLogin('facebook')" class="social-btn facebook-btn">

          <img src="https://upload.wikimedia.org/wikipedia/commons/f/fb/Facebook_icon_2013.svg" alt="Facebook logo" />

          Đăng nhập với Facebook

        </a>

      </div>

    </div>

    <div v-if="showLinkModal" class="modal-overlay">
      <div class="modal-content">
        <h3>Liên kết Tài khoản</h3>
        <p>
          Một tài khoản đã tồn tại với email <strong>{{ conflictingEmail }}</strong>. 
          Để liên kết tài khoản mạng xã hội này, vui lòng nhập mật khẩu của tài khoản đã có.
        </p>
        <div class="form-group">
            <label for="link-password">Mật khẩu</label>
            <input 
              type="password" 
              id="link-password" 
              v-model="linkPassword" 
              required 
              @keyup.enter="handleLinkAccount"
            />
        </div>
        <p v-if="linkError" class="error-message">{{ linkError }}</p>
        <div class="modal-actions">
            <button @click="handleLinkAccount" :disabled="isLinking" class="btn-primary">
              {{ isLinking ? 'Đang liên kết...' : 'Liên kết & Đăng nhập' }}
            </button>
            <button @click="closeLinkModal" class="btn-secondary">Hủy</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useToast } from 'vue-toastification';
import { useAuthStore } from '../stores/auth';
import UserService from '../services/UserService';

const username = ref('');
const password = ref('');
const isLoading = ref(false);
const errorMessage = ref(null); // Sử dụng một biến lỗi duy nhất
const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const toast = useToast();

// --- State MỚI cho Modal Liên kết ---
const showLinkModal = ref(false);
const linkPassword = ref('');
const isLinking = ref(false);
const linkError = ref(null);
const conflictingEmail = ref('');

onMounted(() => {
  const errorParam = route.query.error;
  const oauthInProgress = sessionStorage.getItem('oauth_in_progress');
// --- LOGIC MỚI: Xử lý tín hiệu yêu cầu liên kết ---
  if (errorParam === 'ACCOUNT_EXISTS_CONFIRM_LINK') {
    conflictingEmail.value = route.query.email; // Lấy email từ URL để hiển thị
    showLinkModal.value = true; // Kích hoạt modal
    router.replace({ query: {} }); // Dọn dẹp URL cho sạch
    return; // Dừng các xử lý lỗi khác
  }
  // Logic xử lý lỗi OAuth, giờ đây gán vào 'errorMessage'
  if (errorParam === 'oauth_cancelled') {
    errorMessage.value = 'Đăng nhập bằng tài khoản mạng xã hội đã bị hủy.';
  } else if (errorParam === 'oauth_email_missing') {
    errorMessage.value = 'Không thể lấy email từ tài khoản mạng xã hội. Vui lòng đảm bảo tài khoản có email chính và bạn đã cấp quyền.';
  } else if (oauthInProgress) {
    errorMessage.value = 'Quá trình đăng nhập chưa hoàn tất. Vui lòng thử lại.';
  }

  // Luôn dọn dẹp
  if (errorParam || oauthInProgress) {
    router.replace({ query: {} });
    sessionStorage.removeItem('oauth_in_progress');
  }
});

const handleLogin = async () => {
  isLoading.value = true;
  errorMessage.value = null; // Reset lỗi
  try {
    // authStore sẽ ném lỗi ra nếu thất bại
    await authStore.login({ username: username.value, password: password.value });
  } catch(error) {
    // Bắt lỗi từ store và hiển thị
    errorMessage.value = error.response?.data || 'Đã có lỗi xảy ra.';
  } 
  finally {
    isLoading.value = false;
  }
};

const handleOAuthLogin = (provider) => {
  errorMessage.value = null; // Reset lỗi trước khi chuyển hướng
  sessionStorage.setItem('oauth_in_progress', 'true');
  window.location.href = `http://localhost:8081/oauth2/authorization/${provider}`;
};

// --- HÀM MỚI: Đóng modal và reset trạng thái ---
const closeLinkModal = () => {
  showLinkModal.value = false;
  linkPassword.value = '';
  linkError.value = null;
  sessionStorage.removeItem('oauth_in_progress'); // Dọn dẹp cờ hiệu
};

// --- HÀM MỚI: Xử lý quá trình liên kết ---
const handleLinkAccount = async () => {
  isLinking.value = true;
  linkError.value = null;
  try {
    // 1. Gọi API liên kết tài khoản với mật khẩu đã nhập
    const response = await UserService.linkAccount(linkPassword.value);
    
    // 2. Nếu thành công, backend sẽ trả về token mới. Xử lý token đó để hoàn tất đăng nhập.
    authStore.handleLoginSuccess(response.data.accessToken);
    toast.success('Tài khoản đã được liên kết thành công!');
    closeLinkModal();
    
  } catch (error) {
    // Dòng này sẽ lấy thông báo "Mật khẩu không chính xác." từ backend
    linkError.value = error.response?.data || "Liên kết thất bại...";
    toast.error(linkError.value);
    } finally {
    isLinking.value = false;
  }
};
</script>
<style scoped>
/* Thêm CSS cho Modal */
.modal-overlay {
  position: fixed; top: 0; left: 0;
  width: 100%; height: 100%;
  background-color: rgba(0, 0, 0, 0.6);
  display: flex; justify-content: center; align-items: center; z-index: 1000;
}
.modal-content {
  background: white; padding: 2rem; border-radius: 8px;
  width: 90%; max-width: 450px; box-shadow: 0 5px 15px rgba(0,0,0,0.3);
}
.modal-content h3 { margin-top: 0; }
.modal-actions {
  margin-top: 1.5rem; display: flex; justify-content: flex-end; gap: 10px;
}
.error-message { color: #dc3545; font-size: 14px; margin-top: 10px; }
.btn-primary {
    background-color: #007bff; color: white;
    border: none; padding: 10px 15px; border-radius: 4px; cursor: pointer;
}
.btn-secondary {
    background-color: #6c757d; color: white;
    border: none; padding: 10px 15px; border-radius: 4px; cursor: pointer;
}
/* CSS hiện có cho trang đăng nhập */
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 100px);
  background-color: #f4f6f9;
}
.login-card {
  background: white;
  padding: 2.5rem;
  border-radius: 8px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 400px;
  text-align: center;
}
.general-error {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
  padding: 1rem;
  border-radius: 5px;
  margin-bottom: 1.5rem;
}
.error-message {
  color: #dc3545;
  margin-top: 10px;
  font-size: 14px;
}
.oauth-error {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
  padding: 1rem;
  border-radius: 5px;
  margin-bottom: 1.5rem;
}

h2 {
  margin-top: 0;
  margin-bottom: 1.5rem;
}

.form-group {
  text-align: left;
  margin-bottom: 1rem;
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
  box-sizing: border-box; /* Quan trọng */
}

.forgot-password-link {
  text-align: right;
  margin-bottom: 1rem;
  font-size: 14px;
}

button[type='submit'] {
  width: 100%;
  padding: 12px;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  font-weight: bold;
}

button:disabled {
  background-color: #a0c7e4;
  cursor: not-allowed;
}

.error {
  color: #dc3545;
  margin-top: 10px;
}

.oauth-error {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
  padding: 1rem;
  border-radius: 5px;
  margin-bottom: 1.5rem;
}

.divider {
  display: flex;
  align-items: center;
  text-align: center;
  color: #aaa;
  margin: 1.5rem 0;
}
.divider::before, .divider::after {
  content: '';
  flex: 1;
  border-bottom: 1px solid #ddd;
}
.divider:not(:empty)::before {
  margin-right: .25em;
}
.divider:not(:empty)::after {
  margin-left: .25em;
}

.social-logins {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.social-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px 15px;
  border: 1px solid #ccc;
  border-radius: 5px;
  text-decoration: none;
  font-family: sans-serif;
  font-weight: 500;
  cursor: pointer;
}
.social-btn img {
  width: 18px;
  height: 18px;
  margin-right: 10px;
}
.google-btn { background-color: #fff; color: #555; }
.facebook-btn { background-color: #1877F2; color: white; border-color: #1877F2; }
.facebook-btn img { filter: brightness(0) invert(1); }
</style>