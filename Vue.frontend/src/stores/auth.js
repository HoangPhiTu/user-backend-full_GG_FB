import { defineStore } from 'pinia'
import AuthService from '../services/AuthService'
import { jwtDecode } from 'jwt-decode'

/**
 * Pinia store để quản lý trạng thái xác thực của người dùng trong toàn bộ ứng dụng.
 */
export const useAuthStore = defineStore('auth', {
  /**
   * State: Nơi lưu trữ dữ liệu cốt lõi.
   * - token: JWT token để xác thực với backend.
   * - user: Thông tin cơ bản của người dùng được giải mã từ token (username, roles).
   */
  state: () => ({
    token: localStorage.getItem('token') || null,
    user: JSON.parse(localStorage.getItem('user')) || null,
  }),

  /**
   * Getters: Các thuộc tính tính toán (computed properties) dựa trên state.
   */
  getters: {
    /**
     * Kiểm tra xem người dùng đã đăng nhập hay chưa.
     * @returns {boolean} True nếu có token, ngược lại là false.
     */
    isAuthenticated: (state) => !!state.token,
    /**
     * Kiểm tra xem người dùng có phải là Admin hay không.
     * @returns {boolean} True nếu người dùng có vai trò 'ADMIN'.
     */
    isAdmin: (state) => state.user?.roles?.includes('ADMIN'),
  },

  /**
   * Actions: Các phương thức để thay đổi state.
   */
  actions: {
    /**
     * Hàm tiện ích nội bộ để xử lý token sau khi đăng nhập/đăng ký thành công.
     * Nó sẽ giải mã token, lưu thông tin vào state và localStorage, sau đó chuyển hướng.
     * @param {string} token - JWT token nhận được từ backend.
     * @private
     */
    _processToken(token) {
      this.token = token
      localStorage.setItem('token', token)

      const decodedToken = jwtDecode(token)
      this.user = {
        username: decodedToken.sub, // 'sub' (subject) là username
        roles: decodedToken.roles,
      }
      localStorage.setItem('user', JSON.stringify(this.user))

      // Chuyển hướng thông minh dựa trên vai trò
      if (this.isAdmin) {
        this.router.push('/admin/users')
      } else {
        this.router.push('/dashboard')
      }
    },

    /**
     * Xử lý logic đăng nhập.
     * @param {object} userCredentials - Thông tin đăng nhập { username, password }.
     */
    async login(user) {
        try {
          const response = await AuthService.login(user);
          this._processToken(response.data.accessToken);
        } catch (error) {
          // Dòng này sẽ lấy thông báo "Tài khoản của bạn chưa được kích hoạt..."
          // từ backend và gán vào state.error
          this.error = error.response?.data || 'Sai tên người dùng hoặc mật khẩu.';
          console.error('Login failed:', error);
        }
      },

    /**
     * Xử lý logic đăng ký.
     * @param {object} userData - Thông tin đăng ký { username, email, password }.
     */
    async register(userData) {
      try {
        await AuthService.register(userData)
        // Không tự động đăng nhập, người dùng phải xác thực email
      } catch (error) {
        console.error('Registration failed:', error)
        throw error // Ném lỗi ra ngoài để component RegisterView có thể bắt và xử lý
      }
    },

    /**
     * Xử lý callback sau khi đăng nhập thành công qua OAuth2 (Google, Facebook).
     * @param {string} token - JWT token nhận được từ URL.
     */
    handleLoginSuccess(token) {
      this._processToken(token)
    },

    /**
     * Xử lý logic đăng xuất.
     */
    logout() {
      this.token = null
      this.user = null
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      this.router.push('/login')
    },
    
    /**
     * Kiểm tra tính hợp lệ của token trong localStorage khi ứng dụng khởi động.
     * Tự động đăng xuất nếu token không hợp lệ hoặc đã hết hạn.
     */
    checkAuth() {
      if (this.token && typeof this.token === 'string') {
        try {
          const decodedToken = jwtDecode(this.token)
          // So sánh thời gian hết hạn (tính bằng mili giây) với thời gian hiện tại
          if (decodedToken.exp * 1000 < Date.now()) {
            console.warn("Session expired, logging out.")
            this.logout()
          }
        } catch (error) {
          // Nếu token có định dạng sai, dọn dẹp và đăng xuất
          console.error("Invalid token found, logging out.", error)
          this.logout()
        }
      }
    },
    setNewAccessToken(accessToken) {
        this.token = accessToken;
        localStorage.setItem('token', accessToken);
    },
    
  },
})