import axios from 'axios'
import { useAuthStore } from '../stores/auth'
import AuthService from './AuthService'

const API_URL = 'http://localhost:8081/api/admin/'

const apiClient = axios.create({
  baseURL: API_URL,
})

// --- Interceptors ---

// 1. Request Interceptor: Tự động đính kèm token vào mỗi request
apiClient.interceptors.request.use(
  (config) => {
    const authStore = useAuthStore()
    if (authStore.token) {
      config.headers.Authorization = `Bearer ${authStore.token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

// 2. Response Interceptor: Tự động xử lý lỗi xác thực (401/403)
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const authStore = useAuthStore()

    // Nếu lỗi là 401 (Token hết hạn) và request này chưa được thử lại
    if (error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true // Đánh dấu là đã thử lại để tránh lặp vô hạn

      try {
        // Gọi API để lấy Access Token mới
        const response = await AuthService.refreshToken(authStore.refreshToken)
        const newAccessToken = response.data.accessToken

        // Cập nhật token mới vào store
        authStore.setNewAccessToken(newAccessToken)

        // Cập nhật header cho request ban đầu và gửi lại
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${newAccessToken}`
        originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`
        
        return apiClient(originalRequest)
      } catch (refreshError) {
        // Nếu refresh cũng thất bại -> đăng xuất
        authStore.logout()
        console.error('Refresh token failed, logging out user.', refreshError)
        return Promise.reject(refreshError)
      }
    }

    // Nếu lỗi là 403 (Không có quyền), đăng xuất để tránh kẹt
    if (error.response.status === 403) {
      authStore.logout()
      console.error('Authorization Error (403): Logging out user.')
    }

    return Promise.reject(error)
  }
)
// --- Service Class ---

class AdminService {
  getAllUsers() {
    return apiClient.get('users')
  }

  getUserById(id) {
    return apiClient.get(`users/${id}`)
  }

  createUser(user) {
    return apiClient.post('users', user)
  }

  updateUser(id, user) {
    return apiClient.put(`users/${id}`, user)
  }

  deleteUser(id) {
    return apiClient.delete(`users/${id}`)
  }

  // THÊM MỚI: Phương thức để upload ảnh đại diện
  uploadAvatar(id, formData) {
    return apiClient.post(`users/${id}/avatar`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  }
}

export default new AdminService()
