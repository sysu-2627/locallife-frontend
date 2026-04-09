import axios from '@/utils/request'

export const adminApi = {
  login: (username, password) => {
    return axios.post('/admin/auth/login', null, {
      params: { username, password }
    })
  },
  logout: () => {
    return axios.post('/admin/auth/logout')
  },
  getMe: () => {
    return axios.get('/admin/auth/me')
  }
}
