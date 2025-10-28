import axios from 'axios';
import { useAuthStore } from '../../stores/auth';
import AuthService from '../AuthService';

const apiClient = axios.create({
    baseURL: 'http://localhost:8081/api', // URL gốc của API
});

// Interceptor cho Request: Tự động đính kèm token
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

// Interceptor cho Response: Tự động xử lý token hết hạn
apiClient.interceptors.response.use(
    (response) => response, // Trả về response nếu thành công
    async (error) => {
        const originalRequest = error.config;
        const authStore = useAuthStore();

        // Nếu lỗi là 401 và chưa thử lại lần nào
        if (error.response.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true; // Đánh dấu đã thử lại

            try {
                // Gọi API để lấy access token mới
                const response = await AuthService.refreshToken(authStore.refreshToken);
                const newAccessToken = response.data.accessToken;

                // Cập nhật lại token trong store
                authStore.setNewAccessToken(newAccessToken);

                // Cập nhật header cho request ban đầu và gửi lại
                originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                return apiClient(originalRequest);

            } catch (refreshError) {
                // Nếu refresh token cũng hết hạn, đăng xuất người dùng
                authStore.logout();
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default apiClient;