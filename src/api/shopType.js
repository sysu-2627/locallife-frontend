import request from '@/utils/request'

/**
 * 店铺类型相关 API
 */
export const shopTypeApi = {
  // 查询店铺类型列表
  getTypeList() {
    return request({
      url: '/shop-type/list',
      method: 'get'
    })
  }
}

