import { defineStore } from 'pinia'
import { ref } from 'vue'
import { userApi } from '@/api/user'
import router from '@/router'

export const useUserStore = defineStore('user', () => {
  const userInfo = ref(null)
  const token = ref(localStorage.getItem('token') || '')

  // 登录
  const login = async (loginForm) => {
    try {
      const res = await userApi.login(loginForm)
      if (res.success) {
        // 登录成功后，后端返回 token
        // 保存 token 到 localStorage
        if (res.data) {
          token.value = res.data
          localStorage.setItem('token', res.data)
        }
        // 立即获取用户信息
        await getCurrentUser()
        return res
      }
      return res
    } catch (error) {
      console.error('登录失败:', error)
      throw error
    }
  }

  // 获取当前用户信息
  const getCurrentUser = async (silent = false) => {
    try {
      const res = await userApi.getCurrentUser()
      if (res.success && res.data) {
        userInfo.value = res.data
        return res
      } else {
        // 如果获取失败，清空用户信息
        userInfo.value = null
        return res
      }
    } catch (error) {
      // silent 为 true 时不输出错误日志（用于初始化时）
      if (!silent) {
        console.error('获取用户信息失败:', error)
      }
      userInfo.value = null
      throw error
    }
  }

  // 登出
  const logout = async () => {
    try {
      await userApi.logout()
    } catch (error) {
      console.error('登出失败:', error)
    } finally {
      userInfo.value = null
      token.value = ''
      localStorage.removeItem('token')
      router.push('/login')
    }
  }

  // 检查是否已登录
  const isLoggedIn = () => {
    return !!userInfo.value
  }

  // 初始化：尝试获取用户信息（用于页面刷新后恢复登录状态）
  const init = async () => {
    // 如果本地有 token，尝试获取用户信息
    if (token.value) {
      try {
        await getCurrentUser(true) // 静默模式，不输出错误
      } catch (error) {
        // 如果获取失败，可能是 token 过期，清除 token
        token.value = ''
        localStorage.removeItem('token')
        userInfo.value = null
      }
    }
    // 返回 Promise，确保调用者知道初始化完成
    return Promise.resolve()
  }

  return {
    userInfo,
    token,
    login,
    getCurrentUser,
    logout,
    isLoggedIn,
    init
  }
})

