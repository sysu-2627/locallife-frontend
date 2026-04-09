import request from '@/utils/request'

/**
 * 店铺评价相关 API
 */
export const shopReviewApi = {
  // 根据店铺ID查询评价列表
  getReviewsByShopId(shopId, current = 1) {
    return request({
      url: `/shop-review/shop/${shopId}`,
      method: 'get',
      params: { current }
    })
  },

  // 添加评价
  addReview(review) {
    return request({
      url: '/shop-review',
      method: 'post',
      data: review
    })
  },

  // 点赞评价
  likeReview(id) {
    return request({
      url: `/shop-review/like/${id}`,
      method: 'put'
    })
  }
}

