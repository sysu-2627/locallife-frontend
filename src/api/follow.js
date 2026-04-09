import request from '@/utils/request'

/**
 * 关注相关 API
 */
export const followApi = {
  // 关注或取关
  follow(followUserId, isFollow) {
    return request({
      url: `/follow/${followUserId}/${isFollow}`,
      method: 'put'
    })
  },

  // 是否关注
  isFollow(followUserId) {
    return request({
      url: `/follow/or/not/${followUserId}`,
      method: 'get'
    })
  },

  // 共同关注
  getFollowCommons(id) {
    return request({
      url: `/follow/common/${id}`,
      method: 'get'
    })
  },

  // 获取关注列表
  getFollowList(userId) {
    return request({
      url: `/follow/follows/${userId}`,
      method: 'get'
    })
  },

  // 获取粉丝列表
  getFansList(userId) {
    return request({
      url: `/follow/fans/${userId}`,
      method: 'get'
    })
  },

  // 获取关注数
  getFollowCount(userId) {
    return request({
      url: `/follow/follow-count/${userId}`,
      method: 'get'
    })
  },

  // 获取粉丝数
  getFansCount(userId) {
    return request({
      url: `/follow/fans-count/${userId}`,
      method: 'get'
    })
  }
}

