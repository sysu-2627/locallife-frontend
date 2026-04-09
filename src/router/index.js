import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes = [
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    redirect: '/home',
    children: [
      {
        path: 'home',
        name: 'Home',
        component: () => import('@/views/Home.vue'),
        meta: { title: '首页' }
      },
      {
        path: 'shop',
        name: 'ShopList',
        component: () => import('@/views/shop/ShopList.vue'),
        meta: { title: '店铺列表' }
      },
      {
        path: 'shop/:id',
        name: 'ShopDetail',
        component: () => import('@/views/shop/ShopDetail.vue'),
        meta: { title: '店铺详情' }
      },
      {
        path: 'voucher',
        name: 'VoucherList',
        component: () => import('@/views/voucher/VoucherList.vue'),
        meta: { title: '优惠券' }
      },
      {
        path: 'blog',
        name: 'BlogList',
        component: () => import('@/views/blog/BlogList.vue'),
        meta: { title: '博客' }
      },
      {
        path: 'blog/publish',
        name: 'BlogPublish',
        component: () => import('@/views/blog/BlogPublish.vue'),
        meta: { title: '发布博客', requiresAuth: true }
      },
      {
        path: 'blog/:id',
        name: 'BlogDetail',
        component: () => import('@/views/blog/BlogDetail.vue'),
        meta: { title: '博客详情' }
      },
      {
        path: 'user/:id',
        name: 'UserProfile',
        component: () => import('@/views/user/UserProfile.vue'),
        meta: { title: '用户主页' }
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/views/user/Profile.vue'),
        meta: { title: '个人中心', requiresAuth: true }
      }
    ]
  },
  // 管理端路由
  {
    path: '/admin',
    component: () => import('@/layouts/AdminLayout.vue'),
    redirect: '/admin/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: () => import('@/views/admin/Dashboard.vue'),
        meta: { title: '数据面板', requiresAdminAuth: true }
      },
      {
        path: 'user',
        name: 'AdminUser',
        component: () => import('@/views/admin/UserManage.vue'),
        meta: { title: '用户管理', requiresAdminAuth: true }
      },
      {
        path: 'shop',
        name: 'AdminShop',
        component: () => import('@/views/admin/ShopManage.vue'),
        meta: { title: '商铺管理', requiresAdminAuth: true }
      },
      {
        path: 'blog',
        name: 'AdminBlog',
        component: () => import('@/views/admin/BlogManage.vue'),
        meta: { title: '博客管理', requiresAdminAuth: true }
      },
      {
        path: 'voucher',
        name: 'AdminVoucher',
        component: () => import('@/views/admin/VoucherManage.vue'),
        meta: { title: '优惠券管理', requiresAdminAuth: true }
      },
      {
        path: 'comment',
        name: 'AdminComment',
        component: () => import('@/views/admin/CommentManage.vue'),
        meta: { title: '评论管理', requiresAdminAuth: true }
      }
    ]
  },
  // 管理端登录页
  {
    path: '/admin/login',
    name: 'AdminLogin',
    component: () => import('@/views/admin/Login.vue'),
    meta: { title: '管理端登录' }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/user/Login.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/user/Register.vue'),
    meta: { title: '注册' }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFound.vue'),
    meta: { title: '404' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach(async (to, from, next) => {
  const userStore = useUserStore()
  
  // 设置页面标题
  document.title = to.meta.title ? `${to.meta.title} - LocalLife` : 'LocalLife'
  
  // 检查管理端登录状态
  if (to.path.startsWith('/admin') && !to.path.endsWith('/admin/login')) {
    const adminToken = localStorage.getItem('admin_token')
    if (!adminToken) {
      next({ name: 'AdminLogin' })
      return
    }
  }
  
  // 如果本地有 token 但用户信息为空，尝试初始化（可能是页面刷新）
  if (userStore.token && !userStore.userInfo) {
    try {
      await userStore.getCurrentUser(true) // 静默模式
    } catch (error) {
      // 初始化失败，清除 token
      console.log('初始化用户信息失败，清除 token')
    }
  }
  
  // 检查是否需要登录
  if (to.meta.requiresAuth && !userStore.isLoggedIn()) {
    next({ name: 'Login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
})

export default router

