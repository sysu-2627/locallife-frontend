import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '@/router'

// 创建 axios 实例
const service = axios.create({
  baseURL: '/api',
  timeout: 15000
  // 后端使用 Token 认证，不需要 withCredentials
})

// 请求拦截器
service.interceptors.request.use(
  config => {
    // 根据请求路径选择不同的 token
    const url = config.url || ''
    if (url.startsWith('/api/admin')) {
      // 管理端请求
      const adminToken = localStorage.getItem('admin_token')
      if (adminToken) {
        config.headers['admin-token'] = adminToken
      }
    } else if (url.startsWith('/admin')) {
      // 管理端请求（不带 /api 前缀）
      const adminToken = localStorage.getItem('admin_token')
      if (adminToken) {
        config.headers['admin-token'] = adminToken
      }
    } else {
      // 用户端请求
      const token = localStorage.getItem('token')
      if (token) {
        config.headers['authorization'] = token
      }
    }
    return config
  },
  error => {
    console.error('请求错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  response => {
    const res = response.data
    
    // 根据后端 Result 结构处理响应
    if (res.success === false) {
      ElMessage.error(res.errorMsg || '请求失败')
      return Promise.reject(new Error(res.errorMsg || '请求失败'))
    }
    
    return res
  },
  error => {
    console.error('响应错误:', error)
    let message = '请求失败'
    let shouldShowMessage = true
    let shouldRedirect = false
    let redirectToLogin = 'Login' // 默认跳转到用户登录
    
    if (error.response) {
      switch (error.response.status) {
        case 401:
          message = '未授权，请重新登录'
          // 清除 token
          const url = error.config?.url || ''
          if (url.startsWith('/api/admin') || url.startsWith('/admin')) {
            // 管理端请求，清除 admin_token，跳转到管理端登录
            localStorage.removeItem('admin_token')
            redirectToLogin = 'AdminLogin'
          } else {
            // 用户端请求，清除 token，跳转到用户登录
            localStorage.removeItem('token')
            redirectToLogin = 'Login'
          }
          // 只有在非登录页面时才跳转
          const currentPath = router.currentRoute.value?.path || ''
          if (currentPath !== '/login' && currentPath !== '/register' && currentPath !== '/admin/login') {
            shouldRedirect = true
          } else {
            shouldShowMessage = false
          }
          break
        case 403:
          message = '拒绝访问'
          break
        case 404:
          message = '请求地址不存在'
          break
        case 500:
          message = '服务器内部错误'
          break
        default:
          message = `请求失败: ${error.response.status}`
      }
    } else if (error.request) {
      message = '网络连接失败'
    }
    
    if (shouldShowMessage) {
      ElMessage.error(message)
    }
    
    if (shouldRedirect) {
      router.push({ name: redirectToLogin })
    }
    
    return Promise.reject(error)
  }
)

export default service

