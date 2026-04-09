import request from '@/utils/request'

/**
 * 店铺相关 API
 */
export const shopApi = {
  // 根据 ID 查询店铺
  getShopById(id) {
    return request({
      url: `/shop/${id}`,
      method: 'get'
    })
  },

  // 新增店铺
  saveShop(shop) {
    return request({
      url: '/shop',
      method: 'post',
      data: shop
    })
  },

  // 更新店铺
  updateShop(shop) {
    return request({
      url: '/shop',
      method: 'put',
      data: shop
    })
  },

  // 根据店铺类型分页查询
  getShopByType(typeId, current = 1, x, y) {
    return request({
      url: '/shop/of/type',
      method: 'get',
      params: { typeId, current, x, y }
    })
  },

  // 根据店铺名称关键字分页查询
  getShopByName(name, current = 1) {
    return request({
      url: '/shop/of/name',
      method: 'get',
      params: { name, current }
    })
  },

  // 查询热门商家（按评论数排序）
  getHotShops(limit = 2) {
    return request({
      url: '/shop/hot',
      method: 'get',
      params: { limit }
    })
  }
}

