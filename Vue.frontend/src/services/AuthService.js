import axios from 'axios'

const API_URL = 'http://localhost:8081/api/auth/' // Đảm bảo đúng cổng backend của bạn

class AuthService {
  login(user) {
    return axios.post(API_URL + 'signin', {
      username: user.username,
      password: user.password,
    })
  }

  register(user) {
    return axios.post(API_URL + 'signup', {
      username: user.username,
      email: user.email,
      password: user.password,
    })
  }
  forgotPassword(email) {
    return axios.post(API_URL.replace('/auth/', '/password/') + 'forgot', { email })
  }

  resetPassword(data) {
    return axios.post(API_URL.replace('/auth/', '/password/') + 'reset', {
      email: data.email,
      otp: data.otp,
      newPassword: data.newPassword,
    })
  }
  verifyOtp(data) {
    return axios.post(API_URL.replace('/auth/', '/password/') + 'verify-otp', {
      email: data.email,
      otp: data.otp,
    })
  }

  // Xác thực email
  verifyEmail(token) {
    return axios.get(API_URL + `verify-email?token=${token}`);
}

  refreshToken(refreshToken) {
        // API này không cần token xác thực
        return axios.post(API_URL + 'refresh-token', { refreshToken });
    }
}

export default new AuthService()
