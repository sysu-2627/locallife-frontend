import request from '@/utils/request'

// ==================== 用户管理 ====================

/**
 * 分页查询用户列表
 */
export const queryUserList = (params) => {
  return request({
    url: '/admin/user/list',
    method: 'get',
    params
  })
}

/**
 * 禁用/启用用户
 */
export const updateUserStatus = (id, status) => {
  return request({
    url: `/admin/user/status/${id}`,
    method: 'put',
    params: { status }
  })
}

// ==================== 商铺管理 ====================

/**
 * 分页查询商铺列表
 */
export const queryShopList = (params) => {
  return request({
    url: '/admin/shop/list',
    method: 'get',
    params
  })
}

/**
 * 根据ID查询商铺详情
 */
export const queryShopById = (id) => {
  return request({
    url: `/admin/shop/${id}`,
    method: 'get'
  })
}

/**
 * 新增商铺
 */
export const saveShop = (data) => {
  return request({
    url: '/admin/shop',
    method: 'post',
    data
  })
}

/**
 * 更新商铺
 */
export const updateShop = (data) => {
  return request({
    url: '/admin/shop',
    method: 'put',
    data
  })
}

/**
 * 删除商铺
 */
export const deleteShop = (id) => {
  return request({
    url: `/admin/shop/${id}`,
    method: 'delete'
  })
}

// ==================== 博客管理 ====================

/**
 * 分页查询博客列表
 */
export const queryBlogList = (params) => {
  return request({
    url: '/admin/blog/list',
    method: 'get',
    params
  })
}

/**
 * 根据ID查询博客详情
 */
export const queryBlogById = (id) => {
  return request({
    url: `/admin/blog/${id}`,
    method: 'get'
  })
}

/**
 * 删除博客
 */
export const deleteBlog = (id) => {
  return request({
    url: `/admin/blog/${id}`,
    method: 'delete'
  })
}

// ==================== 优惠券管理 ====================

/**
 * 分页查询优惠券列表
 */
export const queryVoucherList = (params) => {
  return request({
    url: '/admin/voucher/list',
    method: 'get',
    params
  })
}

/**
 * 新增优惠券
 */
export const saveVoucher = (data) => {
  return request({
    url: '/admin/voucher',
    method: 'post',
    data
  })
}

/**
 * 删除优惠券
 */
export const deleteVoucher = (id) => {
  return request({
    url: `/admin/voucher/${id}`,
    method: 'delete'
  })
}

// ==================== 评论管理 ====================

/**
 * 分页查询博客评论列表
 */
export const queryBlogCommentList = (params) => {
  return request({
    url: '/admin/comment/blog/list',
    method: 'get',
    params
  })
}

/**
 * 分页查询店铺评价列表
 */
export const queryShopReviewList = (params) => {
  return request({
    url: '/admin/comment/shop/list',
    method: 'get',
    params
  })
}

/**
 * 删除博客评论
 */
export const deleteBlogComment = (id) => {
  return request({
    url: `/admin/comment/blog/${id}`,
    method: 'delete'
  })
}

/**
 * 删除店铺评价
 */
export const deleteShopReview = (id) => {
  return request({
    url: `/admin/comment/shop/${id}`,
    method: 'delete'
  })
}

// ==================== 数据统计 ====================

/**
 * 获取系统统计数据
 */
export const getStatistics = () => {
  return request({
    url: '/admin/statistics',
    method: 'get'
  })
}
