<template>
  <div class="voucher-page">
    <!-- Tab 切换 -->
    <div class="tab-container">
      <el-tabs v-model="activeTab" class="voucher-tabs">
        <el-tab-pane label="店铺优惠券" name="shop">
          <template #label>
            <div class="tab-label">
              <el-icon><Tickets /></el-icon>
              <span>店铺优惠券</span>
            </div>
          </template>
        </el-tab-pane>
        <el-tab-pane label="限时秒杀" name="seckill">
          <template #label>
            <div class="tab-label seckill-label">
              <el-icon><Lightning /></el-icon>
              <span>限时秒杀</span>
            </div>
          </template>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 店铺优惠券内容 -->
    <div v-if="activeTab === 'shop'" class="tab-content" v-loading="loadingShop">
      <div v-if="!shopId" class="voucher-empty">
        <el-empty
          description="请从店铺详情页进入以查看该店铺的优惠券"
          :image-size="120"
        >
          <el-button type="primary" @click="goShopList">去逛逛店铺</el-button>
        </el-empty>
      </div>

      <div v-else class="shop-voucher-content">
        <div class="shop-header" v-if="currentShop">
          <el-image
            :src="getShopImage(currentShop.images)"
            fit="cover"
            class="shop-logo"
          >
            <template #error>
              <div class="logo-placeholder">
                <el-icon><Shop /></el-icon>
              </div>
            </template>
          </el-image>
          <div class="shop-info">
            <div class="shop-name">{{ currentShop.name }}</div>
            <div class="shop-address">{{ currentShop.address }}</div>
          </div>
        </div>

        <div v-if="shopVouchers.length > 0" class="voucher-items">
          <div
            v-for="voucher in shopVouchers"
            :key="voucher.id"
            class="voucher-item"
          >
            <div class="voucher-main">
              <div class="voucher-price">
                <div class="amount">
                  <span class="currency">¥</span>
                  <span class="value">{{ formatMoney(voucher.actualValue) }}</span>
                </div>
                <div class="origin">
                  满 {{ formatMoney(voucher.payValue) }} 可用
                </div>
              </div>
              <div class="voucher-info">
                <div class="title-row">
                  <span class="title">{{ voucher.title }}</span>
                  <el-tag
                    size="small"
                    type="success"
                    class="type-tag"
                  >
                    店铺券
                  </el-tag>
                </div>
                <div class="subtitle" v-if="voucher.subTitle">
                  {{ voucher.subTitle }}
                </div>
                <div class="rules" v-if="voucher.rules">
                  使用规则：{{ voucher.rules }}
                </div>
                <div class="time" v-if="voucher.beginTime && voucher.endTime">
                  有效期：{{ formatDateTime(voucher.beginTime) }} ~
                  {{ formatDateTime(voucher.endTime) }}
                </div>
              </div>
            </div>
            <div class="voucher-action">
              <el-button
                size="small"
                disabled
                class="auto-use-btn"
              >
                下单自动享受优惠
              </el-button>
            </div>
          </div>
        </div>

        <el-empty
          v-else
          description="该店铺暂时没有可用优惠券"
          :image-size="120"
        />
      </div>
    </div>

    <!-- 秒杀优惠券内容 -->
    <div v-if="activeTab === 'seckill'" class="tab-content" v-loading="loadingSeckill">
      <div v-if="seckillVouchers.length > 0" class="seckill-grid">
        <div
          v-for="voucher in seckillVouchers"
          :key="voucher.id"
          class="seckill-card"
          @click="goToShop(voucher.shopId)"
        >
          <div class="seckill-image-wrapper">
            <el-image
              :src="getShopImage(voucher.shopImages)"
              fit="cover"
              class="seckill-image"
            >
              <template #error>
                <div class="image-placeholder">
                  <el-icon><Picture /></el-icon>
                </div>
              </template>
            </el-image>
            <div class="seckill-badge">
              <el-icon><Lightning /></el-icon>
              限时抢
            </div>
          </div>
          <div class="seckill-content">
            <div class="seckill-shop-name">{{ voucher.shopName || '未知店铺' }}</div>
            <div class="seckill-title">{{ voucher.title }}</div>
            <div class="seckill-price-row">
              <div class="price-info">
                <span class="pay-price">¥{{ formatMoney(voucher.payValue) }}</span>
                <span class="original-price">¥{{ formatMoney(voucher.actualValue) }}</span>
              </div>
              <div class="stock-info">
                <span class="stock-label">剩余</span>
                <span class="stock-num">{{ voucher.stock || 0 }}</span>
              </div>
            </div>
            <el-button
              type="danger"
              size="small"
              class="seckill-btn"
              @click.stop="handleSeckill(voucher)"
              :loading="seckillLoading === voucher.id"
            >
              立即抢购
            </el-button>
          </div>
        </div>
      </div>

      <el-empty
        v-else
        description="暂无秒杀优惠券"
        :image-size="120"
      >
        <el-button type="primary" @click="goShopList">去逛逛店铺</el-button>
      </el-empty>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Tickets, Lightning, Shop, Picture } from '@element-plus/icons-vue'
import { voucherApi } from '@/api/voucher'
import { voucherOrderApi } from '@/api/voucherOrder'
import { shopApi } from '@/api/shop'
import { useUserStore } from '@/stores/user'
import { getImageUrl, formatDate } from '@/utils'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const activeTab = ref('shop')
const shopId = ref(null)
const currentShop = ref(null)
const loadingShop = ref(false)
const loadingSeckill = ref(false)
const shopVouchers = ref([])
const seckillVouchers = ref([])
const seckillLoading = ref(null)

const goShopList = () => {
  router.push('/shop')
}

const getShopImage = (images) => {
  if (!images) return ''
  const imgArr = images.split(',').filter(i => i)
  return imgArr.length > 0 ? getImageUrl(imgArr[0]) : ''
}

const formatMoney = (value) => {
  if (value == null) return '0.00'
  return (value / 100).toFixed(2)
}

const formatDateTime = (val) => {
  if (!val) return ''
  const d = new Date(val.replace('T', ' '))
  if (Number.isNaN(d.getTime())) return val
  return `${formatDate(d)} ${d.toTimeString().slice(0, 5)}`
}

const loadShopInfo = async (id) => {
  try {
    const res = await shopApi.getShopById(id)
    if (res.success && res.data) {
      currentShop.value = res.data
    }
  } catch (e) {
    console.error('加载店铺信息失败:', e)
  }
}

const loadShopVouchers = async () => {
  if (!shopId.value) return
  loadingShop.value = true
  try {
    const res = await voucherApi.getVoucherOfShop(shopId.value)
    if (res.success && res.data) {
      // 只显示普通优惠券（type !== 1）
      shopVouchers.value = res.data.filter(v => v.type !== 1)
    }
  } catch (e) {
    console.error('加载优惠券失败:', e)
    ElMessage.error('加载优惠券失败')
  } finally {
    loadingShop.value = false
  }
}

const loadSeckillVouchers = async () => {
  loadingSeckill.value = true
  try {
    const res = await voucherApi.getSeckillVouchers()
    if (res.success && res.data) {
      seckillVouchers.value = res.data
    }
  } catch (e) {
    console.error('加载秒杀优惠券失败:', e)
    ElMessage.error('加载秒杀优惠券失败')
  } finally {
    loadingSeckill.value = false
  }
}

const goToShop = (shopId) => {
  router.push(`/shop/${shopId}`)
}

const handleSeckill = async (voucher) => {
  if (!userStore.isLoggedIn()) {
    ElMessage.warning('请先登录后再参与秒杀')
    router.push({ name: 'Login', query: { redirect: router.currentRoute.value.fullPath } })
    return
  }
  if (!voucher || !voucher.id) return

  seckillLoading.value = voucher.id
  try {
    const res = await voucherOrderApi.seckillVoucher(voucher.id)
    if (res.success) {
      ElMessage.success('抢购成功，请到订单中查看')
      // 刷新秒杀券列表
      loadSeckillVouchers()
    }
  } catch (e) {
    console.error('秒杀优惠券失败:', e)
  } finally {
    seckillLoading.value = null
  }
}

watch(activeTab, (newTab) => {
  if (newTab === 'seckill' && seckillVouchers.value.length === 0) {
    loadSeckillVouchers()
  }
})

onMounted(() => {
  const id = route.query.shopId
  const tab = route.query.tab
  if (tab === 'seckill') {
    activeTab.value = 'seckill'
  }
  if (id) {
    shopId.value = Number(id)
    loadShopInfo(shopId.value)
    loadShopVouchers()
  }
})
</script>

<style scoped lang="scss">
.voucher-page {
  max-width: 1200px;
  margin: 0 auto;

  .tab-container {
    margin-bottom: 20px;

    .voucher-tabs {
      :deep(.el-tabs__header) {
        margin-bottom: 0;
      }

      :deep(.el-tabs__nav-wrap::after) {
        height: 1px;
      }

      :deep(.el-tabs__item) {
        height: 50px;
        line-height: 50px;
        font-size: 16px;
        padding: 0 24px;
      }

      .tab-label {
        display: flex;
        align-items: center;
        gap: 6px;

        &.seckill-label {
          color: #ff4757;
        }
      }
    }
  }

  .tab-content {
    min-height: 400px;
  }

  // 店铺优惠券样式
  .voucher-empty {
    padding: 60px 0;
    text-align: center;
  }

  .shop-voucher-content {
    .shop-header {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 16px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 12px;
      margin-bottom: 20px;

      .shop-logo {
        width: 64px;
        height: 64px;
        border-radius: 8px;
        border: 2px solid rgba(255, 255, 255, 0.5);
      }

      .logo-placeholder {
        width: 100%;
        height: 100%;
        background: rgba(255, 255, 255, 0.2);
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;
        font-size: 28px;
      }

      .shop-info {
        .shop-name {
          font-size: 18px;
          font-weight: 600;
          color: #fff;
          margin-bottom: 4px;
        }

        .shop-address {
          font-size: 13px;
          color: rgba(255, 255, 255, 0.8);
        }
      }
    }
  }

  .voucher-items {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .voucher-item {
    display: flex;
    justify-content: space-between;
    align-items: stretch;
    padding: 16px 20px;
    border-radius: 8px;
    border: 1px solid #ebeef5;
    background: #fdfdfd;
    transition: all 0.3s ease;

    &:hover {
      border-color: #c0c4cc;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
    }

    .voucher-main {
      display: flex;
      gap: 16px;

      .voucher-price {
        padding-right: 16px;
        border-right: 1px dashed #ebeef5;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        justify-content: center;
        min-width: 100px;

        .amount {
          display: flex;
          align-items: flex-end;
          line-height: 1;

          .currency {
            font-size: 16px;
            color: #67c23a;
          }

          .value {
            font-size: 26px;
            font-weight: 700;
            color: #67c23a;
          }
        }

        .origin {
          margin-top: 4px;
          font-size: 12px;
          color: #909399;
        }
      }

      .voucher-info {
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 4px;

        .title-row {
          display: flex;
          align-items: center;
          gap: 8px;

          .title {
            font-size: 15px;
            font-weight: 600;
            color: #303133;
          }

          .type-tag {
            margin-left: 4px;
          }
        }

        .subtitle {
          font-size: 13px;
          color: #606266;
        }

        .rules,
        .time {
          font-size: 12px;
          color: #909399;
        }
      }
    }

    .voucher-action {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: flex-end;
      min-width: 140px;

      .auto-use-btn {
        background: #f0f9eb;
        border-color: #e1f3d8;
        color: #67c23a;
      }
    }
  }

  // 秒杀优惠券样式
  .seckill-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 20px;
  }

  .seckill-card {
    background: #fff;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(255, 71, 87, 0.2);
    }

    .seckill-image-wrapper {
      position: relative;
      width: 100%;
      height: 160px;
      background: #f5f7fa;

      .seckill-image {
        width: 100%;
        height: 100%;
      }

      .image-placeholder {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #c0c4cc;
        font-size: 48px;
      }

      .seckill-badge {
        position: absolute;
        top: 12px;
        right: 12px;
        background: linear-gradient(135deg, #ff4757 0%, #ff6b81 100%);
        color: #fff;
        padding: 4px 10px;
        border-radius: 20px;
        font-size: 12px;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 4px;
        box-shadow: 0 2px 8px rgba(255, 71, 87, 0.4);
      }
    }

    .seckill-content {
      padding: 16px;

      .seckill-shop-name {
        font-size: 12px;
        color: #909399;
        margin-bottom: 4px;
      }

      .seckill-title {
        font-size: 15px;
        font-weight: 600;
        color: #303133;
        margin-bottom: 12px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .seckill-price-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;

        .price-info {
          display: flex;
          align-items: baseline;
          gap: 8px;

          .pay-price {
            font-size: 20px;
            font-weight: 700;
            color: #ff4757;
          }

          .original-price {
            font-size: 13px;
            color: #c0c4cc;
            text-decoration: line-through;
          }
        }

        .stock-info {
          display: flex;
          align-items: center;
          gap: 4px;

          .stock-label {
            font-size: 12px;
            color: #909399;
          }

          .stock-num {
            font-size: 14px;
            font-weight: 600;
            color: #ff4757;
          }
        }
      }

      .seckill-btn {
        width: 100%;
        background: linear-gradient(135deg, #ff4757 0%, #ff6b81 100%);
        border: none;
        font-weight: 600;

        &:hover {
          background: linear-gradient(135deg, #ff3344 0%, #ff5577 100%);
        }
      }
    }
  }
}
</style>
