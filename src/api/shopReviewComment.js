import request from '@/utils/request'

/**
 * 店铺评价评论相关 API
 */
export const shopReviewCommentApi = {
  // 根据评价ID查询评论列表
  getCommentsByReviewId(reviewId) {
    return request({
      url: `/shop-review-comment/review/${reviewId}`,
      method: 'get'
    })
  },

  // 添加评论
  addComment(comment) {
    return request({
      url: '/shop-review-comment',
      method: 'post',
      data: comment
    })
  },

  // 点赞评论
  likeComment(id) {
    return request({
      url: `/shop-review-comment/like/${id}`,
      method: 'put'
    })
  }
}

