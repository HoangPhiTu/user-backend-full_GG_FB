import axios from 'axios';
import { useAuthStore } from '../stores/auth';
import AuthService from './AuthService'; // Import AuthService để gọi API refresh

const API_URL = 'http://localhost:8081/api/users/';

/**
 * Tạo một instance của Axios đã được cấu hình sẵn.
 * Mọi request từ service này sẽ tự động có baseURL là /api/users/
 * và được xử lý bởi các interceptor bên dưới.
 */
const apiClient = axios.create({
  baseURL: API_URL,
});

// --- INTERCEPTORS (Bộ lọc tự động) ---

/**
 * Request Interceptor: "Người gác cổng" cho mỗi request GỬI ĐI.
 * Nhiệm vụ: Tự động lấy JWT token từ Pinia store và đính kèm vào header 'Authorization'.
 */
apiClient.interceptors.request.use(
  (config) => {
    const authStore = useAuthStore();
    if (authStore.token) {
      config.headers.Authorization = `Bearer ${authStore.token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Response Interceptor: "Người giám sát" cho mỗi response NHẬN VỀ.
 * Nhiệm-vụ: Tự động xử lý khi Access Token hết hạn.
 */
apiClient.interceptors.response.use(
  (response) => response, // Nếu response thành công, không làm gì cả
  async (error) => {
    const originalRequest = error.config;
    const authStore = useAuthStore();

    // Nếu lỗi là 401 (Unauthorized - Token hết hạn) và request này chưa được thử lại
    if (error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true; // Đánh dấu là đã thử lại để tránh lặp vô hạn

      try {
        // Gọi API để lấy Access Token mới bằng Refresh Token
        const response = await AuthService.refreshToken(authStore.refreshToken);
        const newAccessToken = response.data.accessToken;

        // Cập nhật token mới vào store
        authStore.setNewAccessToken(newAccessToken);

        // Cập nhật header cho request ban đầu và gửi lại
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${newAccessToken}`;
        originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
        
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Nếu refresh token cũng thất bại (hết hạn), mới thực hiện đăng xuất
        authStore.logout();
        console.error('Refresh token failed, logging out user.', refreshError);
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);


// --- SERVICE CLASS ---

/**
 * Lớp UserService chứa các phương thức để tương tác với các API
 * liên quan đến quản lý thông tin cá nhân của người dùng.
 */
class UserService {
  /**
   * Lấy thông tin hồ sơ của người dùng đang đăng nhập.
   */
  getMe() {
    return apiClient.get('me');
  }

  /**
   * Cập nhật thông tin hồ sơ (ví dụ: username).
   * @param {object} profileData - Dữ liệu cần cập nhật.
   */
  updateProfile(profileData) {
    return apiClient.put('me', profileData);
  }

  /**
   * Đổi mật khẩu cho tài khoản LOCAL.
   * @param {object} passwordData - Chứa oldPassword và newPassword.
   */
  changePassword(passwordData) {
    return apiClient.put('me/password', passwordData);
  }

  /**
   * Tải lên ảnh đại diện mới.
   * @param {FormData} formData - Đối tượng FormData chứa file ảnh.
   */
  uploadAvatar(formData) {
    return apiClient.post('me/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }
  
  /**
   * Cập nhật địa chỉ email cho tài khoản (thường dùng cho tài khoản social).
   * @param {object} emailData - Chứa địa chỉ email mới.
   */
  updateEmail(emailData) {
    return apiClient.put('me/email', emailData);
  }


/**
     * Liên kết tài khoản mạng xã hội vào tài khoản LOCAL đã tồn tại.
     * @param {string} password - Mật khẩu của tài khoản LOCAL để xác nhận.
     */
    linkAccount(password) {
        // API này không cần token, nhưng cần gửi cookie session
        return axios.post('http://localhost:8081/api/users/link-account', { password }, {
            withCredentials: true // Gửi cookie session cùng request
        });
    }
}

export default new UserService();