import request from '@/utils/request'

// 博客评论相关 API
export const blogCommentApi = {
  // 新增评论/回复
  addComment(data) {
    return request({
      url: '/blog-comments',
      method: 'post',
      data
    })
  },
  // 点赞/取消点赞评论
  likeComment(id) {
    return request({
      url: `/blog-comments/like/${id}`,
      method: 'put'
    })
  },
  // 查询某博客的评论（含回复）
  getCommentsByBlogId(blogId) {
    return request({
      url: `/blog-comments/of/blog/${blogId}`,
      method: 'get'
    })
  }
}


