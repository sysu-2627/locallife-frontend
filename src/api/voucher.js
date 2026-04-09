import request from '@/utils/request'

/**
 * 优惠券相关 API
 */
export const voucherApi = {
  // 新增普通券
  addVoucher(voucher) {
    return request({
      url: '/voucher',
      method: 'post',
      data: voucher
    })
  },

  // 新增秒杀券
  addSeckillVoucher(voucher) {
    return request({
      url: '/voucher/seckill',
      method: 'post',
      data: voucher
    })
  },

  // 查询店铺的优惠券列表
  getVoucherOfShop(shopId) {
    return request({
      url: `/voucher/list/${shopId}`,
      method: 'get'
    })
  },

  // 查询秒杀券列表
  getSeckillVouchers() {
    return request({
      url: '/voucher/seckill/list',
      method: 'get'
    })
  }
}

