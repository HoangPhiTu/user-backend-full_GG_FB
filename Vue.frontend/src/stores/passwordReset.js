import { defineStore } from 'pinia';

export const usePasswordResetStore = defineStore('passwordReset', {
  state: () => ({
    // Biến này sẽ lưu email tạm thời
    emailForReset: null,
    // Phương thức reset được chọn
    resetMethod: 'email', // 'email' hoặc 'phone'
  }),
  actions: {
    setEmail(email) {
      this.emailForReset = email;
    },
    setResetMethod(method) {
      this.resetMethod = method;
    },
    clearEmail() {
      this.emailForReset = null;
    },

    clearAll() {
      this.emailForReset = null;
      this.resetMethod = 'email';
    },
  },
});