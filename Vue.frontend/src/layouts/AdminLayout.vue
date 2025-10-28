<template>
  <div class="admin-layout">
    <header class="admin-header">
      <h1>Admin Dashboard</h1>
      <a href="#" @click.prevent="authStore.logout()">Logout</a>
    </header>
    <div class="admin-main">
      <nav class="admin-sidebar">
        <router-link to="/admin/users">User Management</router-link>
      </nav>
      <main class="admin-content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { useAuthStore } from '../stores/auth'
const authStore = useAuthStore()
</script>

<style scoped>
.admin-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
}
.admin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #2c3e50;
  color: white;
  padding: 0 2rem;
}
.admin-header a {
  color: white;
}
.admin-main {
  display: flex;
  flex-grow: 1;
}
.admin-sidebar {
  background: #f4f6f9;
  width: 220px;
  padding: 1.5rem 1rem;
  border-right: 1px solid #e0e0e0;
}
.admin-sidebar a {
  display: block;
  padding: 10px 15px;
  text-decoration: none;
  color: #333;
  border-radius: 5px;
}
.admin-sidebar a.router-link-exact-active {
  background-color: #007bff;
  color: white;
}
.admin-content {
  flex-grow: 1;
  padding: 2rem;
  background-color: #fff;
}
</style>
