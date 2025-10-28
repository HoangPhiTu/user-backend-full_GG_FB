<template>
  <div v-if="user" class="profile-container">
    <h1>My Profile</h1>
    
    <div class="avatar-section">
      <div class="avatar-wrapper" @click="triggerFileInput" title="Click to change avatar">
        <img :src="fullAvatarUrl" alt="Avatar" class="avatar-large" />
        <div v-if="isUploading" class="avatar-overlay">
          <span>Uploading...</span>
        </div>
      </div>
      <input type="file" @change="onFileSelected" accept="image/*" ref="fileInput" style="display: none;" />
    </div>

    <div class="info-section">
      <h3>Account Information</h3>
      <p><strong>Username:</strong> {{ user.username }}</p>
      <p><strong>Provider:</strong> {{ user.provider }}</p>

      <div v-if="user.email">
        <p><strong>Email:</strong> {{ user.email }}</p>
      </div>
      <div v-else class="update-email-section">
        <p class="warning">Your account is missing an email address. Please add one to secure your account.</p>
        <form @submit.prevent="handleUpdateEmail">
          <input v-model="newEmail" type="email" placeholder="Enter your email" required />
          <button type="submit" :disabled="isSubmittingEmail">{{ isSubmittingEmail ? 'Saving...' : 'Save Email' }}</button>
          <p v-if="emailError" class="error">{{ emailError }}</p>
        </form>
      </div>


    </div>

    <div v-if="user.provider === 'LOCAL'" class="password-section">
      <h3>Change Password</h3>
      <form @submit.prevent="handleChangePassword">
        <div><label>Old Password:</label><input v-model="passwords.oldPassword" type="password" required /></div>
        <div><label>New Password:</label><input v-model="passwords.newPassword" type="password" required /></div>
        <button type="submit" :disabled="isSubmittingPassword">{{ isSubmittingPassword ? 'Updating...' : 'Update Password' }}</button>
        <p v-if="passwordMessage" class="success">{{ passwordMessage }}</p>
        <p v-if="passwordError" class="error">{{ passwordError }}</p>
      </form>
    </div>
  </div>
  <div v-else><p>Loading profile...</p></div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue';
import { useToast } from 'vue-toastification';
import UserService from '../services/UserService';

const backendUrl = 'http://localhost:8081';
const toast = useToast();
const user = ref(null);
const fileInput = ref(null);
const isUploading = ref(false);
const isSubmittingPassword = ref(false);
const isSubmittingEmail = ref(false); // Thêm trạng thái loading cho email
const newEmail = ref(''); // Biến cho email mới
const emailError = ref(''); // Lỗi khi cập nhật email
const passwords = reactive({ oldPassword: '', newPassword: '' });
const passwordMessage = ref('');
const passwordError = ref('');



const fullAvatarUrl = computed(() => {
  if (!user.value?.avatarUrl) return '/default-avatar.png';
  if (user.value.avatarUrl.startsWith('http')) return user.value.avatarUrl;
  return `${backendUrl}${user.value.avatarUrl}`;
});

onMounted(async () => {
  try {
    const response = await UserService.getMe();
    user.value = response.data;
  } catch (error) {
    console.error("Failed to fetch profile:", error);
  }
});

const triggerFileInput = () => {
  if (!isUploading.value) fileInput.value.click();
};

const onFileSelected = async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  isUploading.value = true;
  const formData = new FormData();
  formData.append('file', file);
  try {
    const response = await UserService.uploadAvatar(formData);
    user.value.avatarUrl = response.data.avatarUrl;
  } catch (error) {
    console.error("Upload failed:", error);
    alert('Failed to upload avatar.');
  } finally {
    isUploading.value = false;
    event.target.value = '';
  }
};

// THÊM MỚI: Hàm để xử lý việc cập nhật email
const handleUpdateEmail = async () => {
  isSubmittingEmail.value = true;
  emailError.value = '';
  try {
    const response = await UserService.updateEmail({ email: newEmail.value });
    user.value.email = response.data.email; // Cập nhật email trên giao diện
    newEmail.value = ''; // Xóa input sau khi thành công
    toast.success('Email đã được cập nhật thành công!');
  } catch (error) {
    emailError.value = error.response?.data || 'Không thể cập nhật email. Email có thể đã được sử dụng.';
    toast.error(emailError.value);
  } finally {
    isSubmittingEmail.value = false;
  }
};


const handleChangePassword = async () => {
  isSubmittingPassword.value = true;
  passwordMessage.value = '';
  passwordError.value = '';
  try {
    await UserService.changePassword(passwords);
    passwordMessage.value = 'Mật khẩu đã được cập nhật thành công!';
    passwords.oldPassword = '';
    passwords.newPassword = '';
    toast.success('Mật khẩu đã được cập nhật thành công!');
  } catch (error) {
    passwordError.value = error.response?.data || 'Không thể cập nhật mật khẩu.';
    toast.error(passwordError.value);
  } finally {
    isSubmittingPassword.value = false;
  }
};
</script>

<style scoped>
.profile-container { max-width: 800px; margin: auto; padding: 2rem; }
.avatar-section { text-align: center; margin-bottom: 2rem; }
.avatar-wrapper { position: relative; cursor: pointer; display: inline-block; }
.avatar-large { 
  width: 150px; height: 150px; border-radius: 50%; object-fit: cover; 
  border: 4px solid #e9ecef; box-shadow: 0 4px 8px rgba(0,0,0,0.1); 
  transition: filter 0.2s; 
}
.avatar-wrapper:hover .avatar-large { filter: brightness(0.8); }
.avatar-overlay {
  position: absolute; top: 0; left: 0; width: 100%; height: 100%;
  border-radius: 50%; background-color: rgba(0, 0, 0, 0.5);
  display: flex; justify-content: center; align-items: center;
  color: white; font-weight: bold;
}
.info-section, .password-section {
  background-color: #f8f9fa;
  padding: 1.5rem;
  border-radius: 8px;
  margin-top: 2rem;
}
.update-email-section {
  background-color: #fffbe6;
  border: 1px solid #ffe58f;
  padding: 1rem;
  border-radius: 5px;
  margin-top: 1rem;
}
.warning { color: #d97706; }
.success { color: #28a745; margin-top: 10px; }
.error { color: #dc3545; margin-top: 10px; }





.info {
  color: #6c757d;
  font-style: italic;
  margin-bottom: 1rem;
}


.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #495057;
}

.form-group input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ced4da;
  border-radius: 4px;
  font-size: 1rem;
  box-sizing: border-box;
}

.form-group input:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.form-help {
  display: block;
  margin-top: 0.25rem;
  font-size: 0.875rem;
  color: #6c757d;
}

.form-actions {
  display: flex;
  gap: 0.5rem;
  margin-top: 1rem;
}

.btn-primary {
  background-color: #007bff;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 500;
  transition: background-color 0.2s;
}

.btn-primary:hover:not(:disabled) {
  background-color: #0056b3;
}

.btn-primary:disabled {
  background-color: #6c757d;
  cursor: not-allowed;
}

.btn-secondary {
  background-color: #6c757d;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 500;
  transition: background-color 0.2s;
}

.btn-secondary:hover {
  background-color: #545b62;
}
</style>