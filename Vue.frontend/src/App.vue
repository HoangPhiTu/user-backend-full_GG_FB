<template>
  <header v-if="!isAdminRoute">
    <nav>
      <div class="nav-left">
        <router-link to="/">Home</router-link>
        <router-link v-if="authStore.isAdmin" to="/admin/users" class="admin-link">Admin</router-link>
      </div>

      <div class="nav-right">
        <template v-if="!authStore.isAuthenticated">
          <router-link to="/login">Login</router-link>
          <router-link to="/register">Register</router-link>
        </template>
        <template v-else>
          <router-link to="/dashboard">Dashboard</router-link>
          <router-link to="/profile">Profile</router-link>
          <a href="#" @click.prevent="authStore.logout()">Logout</a>
        </template>
      </div>
    </nav>
  </header>

  <main>
    <router-view />
  </main>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from './stores/auth'

const authStore = useAuthStore()
const route = useRoute()

const isAdminRoute = computed(() => route.path.startsWith('/admin'))
</script>

<style scoped>
nav {
  display: flex;
  justify-content: space-between; /* Cải tiến: Tự động tách 2 nhóm link ra 2 bên */
  align-items: center;
  background-color: #f8f9fa;
  padding: 0.75rem 2rem; /* Thêm padding ngang */
  border-bottom: 1px solid #dee2e6;
}

.nav-left, .nav-right {
  display: flex;
  align-items: center;
  gap: 1.25rem; /* Tăng khoảng cách giữa các link */
}

nav a {
  text-decoration: none;
  color: #343a40;
  font-weight: 500;
  padding: 6px 12px;
  border-radius: 5px;
  transition: background-color 0.2s ease-in-out;
}

nav a:hover {
  background-color: #e9ecef;
}

/* Làm nổi bật link đang active */
nav a.router-link-exact-active {
  color: #007bff;
  background-color: #e7f1ff;
}

.admin-link {
    font-weight: bold;
    color: #dc3545 !important; /* Dùng !important để ghi đè màu */
}

main {
  padding: 2rem;
}
</style>