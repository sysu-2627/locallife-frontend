import request from '@/utils/request'

/**
 * AI相关 API
 */
export const aiApi = {
  // 获取店铺评价AI总结
  getShopReviewSummary(shopId) {
    return request({
      url: `/ai/shop-review-summary/${shopId}`,
      method: 'get'
    })
  }
}

