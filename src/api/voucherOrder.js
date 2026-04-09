import request from '@/utils/request'

/**
 * 优惠券订单相关 API
 */
export const voucherOrderApi = {
  // 秒杀优惠券
  seckillVoucher(voucherId) {
    return request({
      url: `/voucher-order/seckill/${voucherId}`,
      method: 'post'
    })
  }
}

