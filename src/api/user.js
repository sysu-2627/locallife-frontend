import request from '@/utils/request'

/**
 * 用户相关 API
 */
export const userApi = {
  // 发送手机验证码
  sendCode(phone) {
    return request({
      url: '/user/code',
      method: 'post',
      params: { phone }
    })
  },

  // 登录
  login(loginForm) {
    return request({
      url: '/user/login',
      method: 'post',
      data: loginForm
    })
  },

  // 登出
  logout() {
    return request({
      url: '/user/logout',
      method: 'post'
    })
  },

  // 获取当前用户信息
  getCurrentUser() {
    return request({
      url: '/user/me',
      method: 'get'
    })
  },

  // 获取用户信息
  getUserInfo(userId) {
    return request({
      url: `/user/info/${userId}`,
      method: 'get'
    })
  },

  // 根据 ID 查询用户
  getUserById(userId) {
    return request({
      url: `/user/${userId}`,
      method: 'get'
    })
  },

  // 签到
  sign() {
    return request({
      url: '/user/sign',
      method: 'post'
    })
  },

  // 统计本月签到次数
  getSignMonthCount() {
    return request({
      url: '/user/sign/count/month',
      method: 'get'
    })
  },

  // 统计本月连续签到次数
  getSignMonthContinuousCount() {
    return request({
      url: '/user/sign/count/month/continuous',
      method: 'get'
    })
  },

  // 更新用户头像
  updateIcon(icon) {
    return request({
      url: '/user/icon',
      method: 'put',
      data: { icon }
    })
  },

  // 修改昵称
  updateNickName(nickName) {
    return request({
      url: '/user/nickname',
      method: 'put',
      data: { nickName }
    })
  },

  // 修改密码
  updatePassword(oldPassword, newPassword, code) {
    return request({
      url: '/user/password',
      method: 'put',
      data: { oldPassword, newPassword, code }
    })
  },

  // 更新个性签名
  updateSignature(signature) {
    return request({
      url: '/user/signature',
      method: 'put',
      data: { signature }
    })
  }
}

