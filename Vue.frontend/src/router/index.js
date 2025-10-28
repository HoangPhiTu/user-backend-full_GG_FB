import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { usePasswordResetStore } from '../stores/passwordReset'

// --- BỐ CỤC (LAYOUTS) ---
import AdminLayout from '../layouts/AdminLayout.vue'

// --- CÁC ROUTE CÔNG KHAI (AI CŨNG XEM ĐƯỢC) ---
const publicRoutes = [
  {
    path: '/',
    name: 'home',
    component: () => import('../views/HomeView.vue'),
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('../views/LoginView.vue'),
    meta: { publicOnly: true }, // Đánh dấu route này chỉ dành cho khách
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('../views/RegisterView.vue'),
    meta: { publicOnly: true }, // Đánh dấu route này chỉ dành cho khách
  },
  {
    path: '/login-success',
    name: 'login-success',
    component: () => import('../views/LoginSuccessView.vue'),
  },
  {
    path: '/forgot-password',
    name: 'forgot-password',
    component: () => import('../views/ForgotPasswordView.vue'),
  },
  {
    path: '/reset-password',
    name: 'reset-password',
    component: () => import('../views/ResetPasswordView.vue'),
  },
  {
    path: '/verify-email',
    name: 'verify-email',
    component: () => import('../views/VerifyEmailView.vue'),
  }
]

// --- CÁC ROUTE CỦA NGƯỜI DÙNG ĐÃ XÁC THỰC ---
const authenticatedRoutes = [
  {
    path: '/dashboard',
    name: 'dashboard',
    component: () => import('../views/DashboardView.vue'),
    meta: { requiresAuth: true },
  },
    {
    path: '/profile',
    name: 'profile',
    component: () => import('../views/ProfileView.vue'),
    meta: { requiresAuth: true },
  }
]

// --- CÁC ROUTE CỦA QUẢN TRỊ VIÊN (ADMIN) ---
const adminRoutes = [
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAuth: true, requiresAdmin: true },
    children: [
      // TỐI ƯU: Tự động redirect từ /admin -> /admin/users
      { path: '', redirect: '/admin/users' },
      {
        path: 'users',
        name: 'admin-users',
        component: () => import('../views/admin/UserManagementView.vue'),
      },
      {
        path: 'users/:id', // Dùng :id để tạo route động
        name: 'admin-user-details',
        component: () => import('../views/admin/UserDetailsView.vue'),
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [...publicRoutes, ...authenticatedRoutes, ...adminRoutes],
})

// === ROUTE GUARD: BỘ BẢO VỆ CỦA ỨNG DỤNG (ĐÃ TỐI ƯU) ===
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  const passwordResetStore = usePasswordResetStore()

  // 1. TỐI ƯU: Xử lý người dùng đã đăng nhập cố gắng truy cập trang login/register
  if (to.meta.publicOnly && authStore.isAuthenticated) {
    // Chuyển hướng về trang phù hợp với vai trò của họ
    return authStore.isAdmin ? next('/admin/users') : next('/dashboard')
  }

  // 2. Bảo vệ trang yêu cầu đăng nhập
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return next('/login')
  }

  // 3. Bảo vệ trang yêu cầu quyền ADMIN 🛡️
  if (to.meta.requiresAdmin && !authStore.isAdmin) {
    return next('/dashboard')
  }

  // 4. Bảo vệ luồng đặt lại mật khẩu
  if (to.name === 'reset-password' && !passwordResetStore.emailForReset ) {
    return next('/forgot-password')
  }

  // Nếu tất cả kiểm tra đều qua, cho phép đi tiếp
  next()
})

export default router
