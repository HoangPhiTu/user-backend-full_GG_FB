<template>
  <div class="welcome-container">
    <h1>Welcome to Chess Game</h1>
    <p>Please log in or register to continue.</p>
    <div class="actions">
      <router-link to="/login" class="btn btn-primary">Login</router-link>
      <router-link to="/register" class="btn btn-secondary">Register</router-link>
    </div>
  </div>
</template>

<style scoped>
.welcome-container { text-align: center; margin-top: 50px; }
.actions { margin-top: 20px; }
.btn { padding: 10px 20px; margin: 0 10px; text-decoration: none; border-radius: 5px; }
.btn-primary { background-color: #007bff; color: white; }
.btn-secondary { background-color: #6c757d; color: white; }
</style>