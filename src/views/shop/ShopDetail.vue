<template>
  <div class="shop-detail" v-loading="loading">
    <el-card v-if="shop">
      <template #header>
        <div class="card-header">
          <el-button
            type="text"
            :icon="ArrowLeft"
            @click="$router.back()"
            style="margin-right: 16px"
          >
            返回
          </el-button>
          <span>{{ shop.name }}</span>
          <el-tag size="small" type="info" v-if="shop.id">ID: {{ shop.id }}</el-tag>
        </div>
      </template>
      <div class="shop-content">
        <!-- 店铺图片轮播 -->
        <div class="shop-images" v-if="shopImages.length > 0">
          <el-carousel height="400px" indicator-position="outside">
            <el-carousel-item v-for="(image, index) in shopImages" :key="index">
              <el-image
                :src="getImageUrl(image)"
                fit="cover"
                style="width: 100%; height: 100%"
              >
                <template #error>
                  <div class="image-slot">
                    <el-icon><Picture /></el-icon>
                    <span>图片加载失败</span>
                  </div>
                </template>
              </el-image>
            </el-carousel-item>
          </el-carousel>
        </div>

        <!-- 店铺基本信息 -->
        <div class="shop-info">
          <h2>{{ shop.name }}</h2>
          <div class="shop-meta">
            <div class="meta-item">
              <el-rate
                :model-value="shopScore"
                disabled
                show-score
                text-color="#ff9900"
                score-template="{value}"
              />
              <span class="meta-text">({{ shop.comments || 0 }}条评价)</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">月售:</span>
              <span class="meta-value">{{ shop.sold || 0 }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">人均:</span>
              <span class="meta-value price">¥{{ shop.avgPrice || 0 }}</span>
            </div>
          </div>
        </div>

        <!-- 店铺详细信息 -->
        <el-descriptions :column="2" border style="margin-top: 20px">
          <el-descriptions-item label="店铺类型">
            {{ getShopTypeName(shop.typeId) }}
          </el-descriptions-item>
          <el-descriptions-item label="商圈">
            {{ shop.area || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="地址" :span="2">
            <div style="display: flex; align-items: center">
              <el-icon style="margin-right: 4px"><Location /></el-icon>
              <span>{{ shop.address }}</span>
            </div>
          </el-descriptions-item>
          <el-descriptions-item label="营业时间">
            {{ shop.openHours || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="距离" v-if="shop.distance">
            {{ shop.distance.toFixed(2) }}km
          </el-descriptions-item>
        </el-descriptions>

        <!-- 店铺优惠券 -->
        <div class="shop-vouchers" style="margin-top: 30px">
          <h3>店铺优惠券</h3>
          <el-button type="primary" @click="goToVouchers">查看优惠券</el-button>
        </div>
      </div>
    </el-card>
    <el-empty v-else-if="!loading" description="店铺不存在" />

    <!-- 店铺评价 -->
    <ShopReview
      v-if="shop"
      :shop-id="shop.id"
      style="margin-top: 20px"
      @review-added="loadShopDetail"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft, Picture, Location } from '@element-plus/icons-vue'
import { shopApi } from '@/api/shop'
import { shopTypeApi } from '@/api/shopType'
import { getImageUrl } from '@/utils'
import ShopReview from '@/components/ShopReview.vue'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const shop = ref(null)
const shopTypes = ref([])

// 计算店铺评分
const shopScore = computed(() => {
  if (!shop.value || !shop.value.score) return 0
  return (shop.value.score / 10).toFixed(1)
})

// 获取店铺图片列表
const shopImages = computed(() => {
  if (!shop.value || !shop.value.images) return []
  return shop.value.images.split(',').map(img => img.trim()).filter(img => img)
})

// 获取店铺类型名称
const getShopTypeName = (typeId) => {
  const type = shopTypes.value.find(t => t.id === typeId)
  return type ? type.name : '-'
}

// 加载店铺详情
const loadShopDetail = async () => {
  const shopId = route.params.id
  if (!shopId) {
    ElMessage.error('店铺ID不存在')
    return
  }

  loading.value = true
  try {
    const res = await shopApi.getShopById(shopId)
    if (res.success && res.data) {
      shop.value = res.data
    } else {
      ElMessage.error('店铺不存在')
    }
  } catch (error) {
    console.error('加载店铺详情失败:', error)
    ElMessage.error('加载店铺详情失败')
  } finally {
    loading.value = false
  }
}

// 加载店铺类型列表
const loadShopTypes = async () => {
  try {
    const res = await shopTypeApi.getTypeList()
    if (res.success && res.data) {
      shopTypes.value = res.data
    }
  } catch (error) {
    console.error('加载店铺类型失败:', error)
  }
}

// 跳转到优惠券页面
const goToVouchers = () => {
  if (shop.value) {
    router.push(`/voucher?shopId=${shop.value.id}`)
  }
}

onMounted(() => {
  loadShopTypes()
  loadShopDetail()
})
</script>

<style scoped lang="scss">
.shop-detail {
  .card-header {
    display: flex;
    align-items: center;
    font-weight: bold;
    font-size: 16px;
  }

  .shop-content {
    .shop-images {
      margin-bottom: 20px;

      .image-slot {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        width: 100%;
        height: 100%;
        background: #f5f7fa;
        color: #909399;
      }
    }

    .shop-info {
      margin-bottom: 20px;

      h2 {
        margin: 0 0 16px 0;
        font-size: 24px;
        color: #303133;
      }

      .shop-meta {
        display: flex;
        align-items: center;
        gap: 24px;
        flex-wrap: wrap;

        .meta-item {
          display: flex;
          align-items: center;
          gap: 8px;

          .meta-text {
            font-size: 14px;
            color: #909399;
          }

          .meta-label {
            font-size: 14px;
            color: #909399;
          }

          .meta-value {
            font-size: 14px;
            color: #303133;
            font-weight: 600;

            &.price {
              color: #f56c6c;
            }
          }
        }
      }
    }

    .shop-vouchers {
      padding: 20px;
      background: #f5f7fa;
      border-radius: 4px;

      h3 {
        margin: 0 0 12px 0;
        font-size: 16px;
        color: #303133;
      }
    }
  }
}
</style>
