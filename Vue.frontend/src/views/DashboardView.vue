<template>
  <div>
    <h1>Welcome to the Dashboard!</h1>
    <p>You have successfully logged in.</p>
    <button @click="handleLogout">Logout</button>
  </div>
</template>

<script setup>
import { useAuthStore } from '../stores/auth';

const authStore = useAuthStore();

const handleLogout = () => {
  authStore.logout();
};
</script>