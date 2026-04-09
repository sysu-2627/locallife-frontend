import { defineStore } from 'pinia'
import { adminApi } from '@/api/adminAuth'

export const useAdminStore = defineStore('admin', {
  state: () => ({
    token: localStorage.getItem('admin_token') || ''
  }),
  actions: {
    setToken(token) {
      this.token = token
      localStorage.setItem('admin_token', token)
    },
    clearToken() {
      this.token = ''
      localStorage.removeItem('admin_token')
    },
    async logout() {
      try {
        await adminApi.logout()
      } catch (error) {
        console.error('登出失败:', error)
      } finally {
        this.clearToken()
      }
    }
  }
})
