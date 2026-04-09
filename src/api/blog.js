import request from '@/utils/request'

/**
 * 博客相关 API
 */
export const blogApi = {
  // 发布博客
  saveBlog(blog) {
    return request({
      url: '/blog',
      method: 'post',
      data: blog
    })
  },

  // 点赞博客
  likeBlog(id) {
    return request({
      url: `/blog/like/${id}`,
      method: 'put'
    })
  },

  // 查询博客点赞数量
  getBlogLikes(id) {
    return request({
      url: `/blog/likes/${id}`,
      method: 'get'
    })
  },

  // 查询我的博客
  getMyBlog(current = 1) {
    return request({
      url: '/blog/of/me',
      method: 'get',
      params: { current }
    })
  },

  // 查询关注用户的博客
  getBlogOfFollow(lastId = 0, offset = 0) {
    return request({
      url: '/blog/of/follow',
      method: 'get',
      params: { lastId, offset }
    })
  },

  // 根据用户 ID 查询博客
  getBlogByUserId(userId, current = 1) {
    return request({
      url: '/blog/of/user',
      method: 'get',
      params: { id: userId, current }
    })
  },

  // 查询热门博客
  getHotBlog(current = 1) {
    return request({
      url: '/blog/hot',
      method: 'get',
      params: { current }
    })
  },

  // 根据 ID 查询博客详情
  getBlogById(id) {
    return request({
      url: `/blog/${id}`,
      method: 'get'
    })
  }
}

