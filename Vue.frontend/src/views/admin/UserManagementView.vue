<template>
  <div>
    <div class="header">
      <h2>User Management</h2>
      <button @click="openCreateModal">Create New User</button>
    </div>

    <table v-if="users.length > 0">
      <thead>
        <tr>
          <th>ID</th>
          <th>Avatar</th>
          <th>Username</th>
          <th>Email</th>
          <th>Role</th>
          <th>Provider</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="user in users" :key="user.id">
          <td>{{ user.id }}</td>
          <td><img :src="getFullAvatarUrl(user.avatarUrl)" alt="Avatar" class="avatar-thumb" /></td>
          <td>{{ user.username }}</td>
          <td>{{ user.email }}</td>
          <td><span :class="['role-badge', user.role.toLowerCase()]">{{ user.role }}</span></td>
          <td>{{ user.provider }}</td>
          <td class="actions">
            <router-link :to="{ name: 'admin-user-details', params: { id: user.id } }" class="btn-view">View</router-link>
            <button class="edit" @click="openEditModal(user)">Edit</button>
            <button class="delete" @click="deleteUser(user.id)">Delete</button>
          </td>
        </tr>
      </tbody>
    </table>

    <div v-if="isModalOpen" class="modal-overlay" @click.self="closeModal">
      <div class="modal-content">
        <h3>{{ isEditing ? 'Edit User' : 'Create User' }}</h3>
        <form @submit.prevent="handleSubmit">
          
          <div v-if="isEditing" class="modal-avatar-section">
            <div class="avatar-wrapper" @click="triggerFileInput" title="Click to change avatar">
              <img :src="getFullAvatarUrl(currentUser.avatarUrl)" alt="Avatar" class="avatar-large-modal" />
              <div v-if="isUploading" class="avatar-overlay">
                <span>Uploading...</span>
              </div>
            </div>
            <input type="file" @change="onFileSelected" accept="image/*" ref="fileInput" style="display: none;" />
          </div>

          <div><label>Username:</label><input v-model="currentUser.username" type="text" required /></div>
          <div><label>Email:</label><input v-model="currentUser.email" type="email" required /></div>
          <div v-if="!isEditing"><label>Password:</label><input v-model="currentUser.password" type="password" required /></div>
          <div>
            <label>Role:</label>
            <select v-model="currentUser.role">
              <option value="USER">USER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </div>
          <p v-if="modalError" class="modal-error">{{ modalError }}</p>
          <div class="modal-actions">
            <button type="submit" :disabled="isSubmitting">{{ isSubmitting ? (isEditing ? 'Updating...' : 'Creating...') : (isEditing ? 'Update' : 'Create') }}</button>
            <button type="button" @click="closeModal">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import AdminService from '../../services/AdminService';

const backendUrl = 'http://localhost:8081';
const users = ref([]);
const isModalOpen = ref(false);
const isEditing = ref(false); // Thêm lại trạng thái edit
const currentUser = ref({});
const isLoading = ref(true);
const isSubmitting = ref(false);
const isUploading = ref(false); // Added to track the uploading state
const fileInput = ref(null); // Define a ref for file input
const fetchError = ref(null);
const modalError = ref(null);

// CẬP NHẬT: Hàm xử lý URL ảnh thông minh
const getFullAvatarUrl = (avatarUrl) => {
  if (!avatarUrl) return '/default-avatar.png';
  if (avatarUrl.startsWith('http')) return avatarUrl;
  return `${backendUrl}${avatarUrl}`;
};

const fetchUsers = async () => {
  isLoading.value = true;
  fetchError.value = null;
  try {
    const response = await AdminService.getAllUsers();
    users.value = response.data;
  } catch (error) {
    console.error('Failed to fetch users:', error);
    fetchError.value = 'Could not load user data. Please try again later.';
  } finally {
    isLoading.value = false;
  }
};

const openCreateModal = () => {
  isEditing.value = false;
  currentUser.value = { role: 'USER' };
  modalError.value = null;
  isModalOpen.value = true;
};

// CẬP NHẬT: Thêm lại hàm mở modal edit
const openEditModal = (user) => {
  isEditing.value = true;
  currentUser.value = { ...user }; // Copy dữ liệu để tránh thay đổi trực tiếp
  modalError.value = null;
  isModalOpen.value = true;
};

const closeModal = () => {
  isModalOpen.value = false;
};
// Thêm hàm để kích hoạt input file bị ẩn
const triggerFileInput = () => {
  if (!isUploading.value) {
    fileInput.value.click();
  }
};

// Thêm hàm tự động upload sau khi chọn file
const onFileSelected = async (event) => {
  const file = event.target.files[0];
  if (!file || !isEditing.value) return;

  isUploading.value = true;
  const formData = new FormData();
  formData.append('file', file);
  try {
    const response = await AdminService.uploadAvatar(currentUser.value.id, formData);
    // Cập nhật URL ảnh trong modal
    currentUser.value.avatarUrl = response.data.avatarUrl;
    // Tìm và cập nhật URL ảnh trong danh sách user nền
    const userInList = users.value.find(u => u.id === currentUser.value.id);
    if (userInList) {
      userInList.avatarUrl = response.data.avatarUrl;
    }
  } catch (error) {
    console.error("Upload failed:", error);
    alert('Failed to upload avatar.');
  } finally {
    isUploading.value = false;
    event.target.value = '';
  }
};

// CẬP NHẬT: handleSubmit giờ xử lý cả Create và Update
const handleSubmit = async () => {
  isSubmitting.value = true;
  modalError.value = null;
  try {
    if (isEditing.value) {
      await AdminService.updateUser(currentUser.value.id, currentUser.value);
    } else {
      await AdminService.createUser(currentUser.value);
    }
    closeModal();
    fetchUsers();
  } catch (error) {
    console.error('Failed to save user:', error);
    modalError.value = error.response?.data || `Failed to ${isEditing.value ? 'update' : 'create'} user.`;
  } finally {
    isSubmitting.value = false;
  }
};

const deleteUser = async (id) => {
  if (confirm('Are you sure you want to delete this user?')) {
    try {
      await AdminService.deleteUser(id);
      fetchUsers();
    } catch (error) {
      console.error("Failed to delete user:", error);
      const errorMessage = error.response?.data || 'Could not delete the user.';
      alert(errorMessage); 
    }
  }
};

onMounted(fetchUsers);
</script>

<style scoped>
/* (Giữ nguyên style của bạn, nó đã khá tốt) */
.header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
table { width: 100%; border-collapse: collapse; }
.header h2 { margin: 0; }
th, td { border: 1px solid #ddd; padding: 12px; text-align: left; vertical-align: middle; }
th { background-color: #f4f6f9; font-weight: 600; }
.avatar-thumb { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; }
.actions button, .btn-view { margin-right: 5px; padding: 5px 10px; border: none; border-radius: 4px; cursor: pointer; }
.btn-view { background-color: #17a2b8; color: white; text-decoration: none; display: inline-block; font-size: 14px; }
.edit { background-color: #ffc107; }
.delete { background-color: #dc3545; color: white; }
.loading-state, .empty-state, .error-state { text-align: center; padding: 40px; color: #666; }
.error-state { color: #dc3545; }
.role-badge { padding: 3px 8px; border-radius: 12px; color: white; font-size: 12px; }
.role-badge.user { background-color: #6c757d; }
.role-badge.admin { background-color: #28a745; }
.modal-avatar-section { text-align: center; margin-bottom: 1.5rem; }
.avatar-wrapper { position: relative; cursor: pointer; display: inline-block; }
.avatar-large-modal {
  width: 100px; height: 100px; border-radius: 50%; object-fit: cover;
  border: 3px solid #eee; transition: filter 0.2s;
}
.avatar-wrapper:hover .avatar-large-modal { filter: brightness(0.8); }
.avatar-overlay {
  position: absolute; top: 0; left: 0; width: 100%; height: 100%;
  border-radius: 50%; background-color: rgba(0, 0, 0, 0.5);
  display: flex; justify-content: center; align-items: center;
  color: white; font-weight: bold;
}
.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background-color: rgba(0, 0, 0, 0.6); display: flex; justify-content: center; align-items: center; z-index: 1000; }
.modal-content { background: white; padding: 2rem; border-radius: 8px; width: 400px; box-shadow: 0 5px 15px rgba(0,0,0,0.3); }
.modal-error { color: red; margin-top: 10px; }
.modal-content div { margin-bottom: 1rem; }
.modal-content label { display: block; margin-bottom: 5px; }
.modal-content input, .modal-content select { width: 100%; padding: 8px; box-sizing: border-box; }
.modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 1.5rem; }
</style>