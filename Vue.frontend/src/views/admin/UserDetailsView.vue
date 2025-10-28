
<template>
  <div v-if="user">
    <h2>User Details: {{ user.username }}</h2>
    <div class="details-grid">
      <div class="avatar-section">
        <div class="avatar-wrapper" @click="triggerFileInput">
          <img :src="fullAvatarUrl" alt="Avatar" class="avatar-large" />
          <div v-if="isUploading" class="avatar-overlay">
            <span>Uploading...</span>
          </div>
        </div>
        <input type="file" @change="onFileSelected" accept="image/*" ref="fileInput" style="display: none;" />
        <p class="upload-hint">Click on the avatar to change it.</p>
      </div>

      <div class="info-section">
        <p><strong>ID:</strong> {{ user.id }}</p>
        <p><strong>Username:</strong> {{ user.username }}</p>
        <p><strong>Email:</strong> {{ user.email }}</p>
        <p><strong>Role:</strong> {{ user.role }}</p>
        <p><strong>Provider:</strong> {{ user.provider }}</p>
      </div>
    </div>
  </div>
  <div v-else>
    <p>Loading user details...</p>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import AdminService from '../../services/AdminService';

const route = useRoute();
const user = ref(null);
const fileInput = ref(null); // Ref để tham chiếu đến input file
const isUploading = ref(false); // Trạng thái đang upload
const backendUrl = 'http://localhost:8081';

const fullAvatarUrl = computed(() => {
  if (!user.value?.avatarUrl) return '/default-avatar.png';
  if (user.value.avatarUrl.startsWith('http')) return user.value.avatarUrl;
  return `${backendUrl}${user.value.avatarUrl}`;
});

const fetchUser = async () => {
  const userId = route.params.id
  try {
    const response = await AdminService.getUserById(userId)
    user.value = response.data
  } catch (error) {
    console.error('Failed to fetch user details:', error)
  }
}
// CẬP NHẬT: Hàm này sẽ kích hoạt input file bị ẩn
const triggerFileInput = () => {
  if (!isUploading.value) { // Chỉ cho phép chọn file khi không đang upload
    fileInput.value.click();
  }
};

// CẬP NHẬT: Hàm này sẽ được gọi ngay khi người dùng chọn file và tự động upload
const onFileSelected = async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  isUploading.value = true;
  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await AdminService.uploadAvatar(user.value.id, formData);
    user.value.avatarUrl = response.data.avatarUrl; // Cập nhật ảnh ngay lập tức
  } catch (error) {
    console.error('Failed to upload avatar:', error);
    alert('Upload failed. See console for details.');
  } finally {
    isUploading.value = false;
    // Reset input để có thể chọn lại cùng một file
    event.target.value = ''; 
  }
};

onMounted(fetchUser);
</script>

<style scoped>
.details-grid { display: grid; grid-template-columns: 200px 1fr; gap: 2rem; }
.avatar-wrapper { position: relative; cursor: pointer; display: inline-block; }
.avatar-large { 
  width: 150px; height: 150px; border-radius: 50%; object-fit: cover; 
  border: 3px solid #ccc; transition: filter 0.2s; 
}
.avatar-wrapper:hover .avatar-large { filter: brightness(0.7); }
.avatar-overlay {
  position: absolute; top: 0; left: 0; width: 100%; height: 100%;
  border-radius: 50%; background-color: rgba(0, 0, 0, 0.5);
  display: flex; justify-content: center; align-items: center;
  color: white; font-weight: bold;
}
.upload-hint { color: #888; font-size: 12px; margin-top: 10px; }
.info-section p { font-size: 1.1rem; }
</style>