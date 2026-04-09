<template>
  <div class="home">
    <!-- 秒杀活动横幅 -->
    <div class="seckill-banner" @click="goSeckill">
      <div class="banner-content">
        <div class="banner-left">
          <div class="seckill-icon">
            <el-icon><Lightning /></el-icon>
          </div>
          <div class="seckill-text">
            <span class="title">限时秒杀</span>
            <span class="subtitle">超多优惠 抢完即止</span>
          </div>
        </div>
        <div class="banner-right">
          <div class="countdown">
            <span class="label">距结束</span>
            <div class="time-box">
              <span class="time-num">{{ countdown.hours }}</span>
              <span class="colon">:</span>
              <span class="time-num">{{ countdown.minutes }}</span>
              <span class="colon">:</span>
              <span class="time-num">{{ countdown.seconds }}</span>
            </div>
          </div>
          <el-button type="danger" class="go-btn" round>
            立即抢购 <el-icon><ArrowRight /></el-icon>
          </el-button>
        </div>
      </div>
      <div class="banner-decoration">
        <div class="sparkle s1"></div>
        <div class="sparkle s2"></div>
        <div class="sparkle s3"></div>
      </div>
    </div>

    <el-row :gutter="20">
      <!-- 左侧：热门博客 -->
      <el-col :span="16">
        <el-card class="blog-card">
          <template #header>
            <div class="card-header">
              <span>
                <el-icon class="header-icon"><Document /></el-icon>
                热门博客
              </span>
              <el-button type="primary" link @click="goBlog">更多 <el-icon><ArrowRight /></el-icon></el-button>
            </div>
          </template>
          <div class="blog-list" v-loading="loadingBlogs">
            <el-empty v-if="hotBlogs.length === 0 && !loadingBlogs" description="暂无博客" />
            <div v-else class="blog-cards">
              <el-card
                v-for="blog in hotBlogs"
                :key="blog.id"
                class="blog-card-item"
                shadow="hover"
              >
                <div class="blog-header">
                  <el-avatar :size="36" :src="getImageUrl(blog.icon)">
                    <el-icon><User /></el-icon>
                  </el-avatar>
                  <div class="blog-author">
                    <div class="name">{{ blog.name || '匿名用户' }}</div>
                    <div class="time">{{ formatDate(blog.createTime) }}</div>
                  </div>
                  <el-tag type="success" size="small" v-if="blog.shopId">探店</el-tag>
                </div>
                <div class="blog-title" @click="goBlogDetail(blog.id)">{{ blog.title }}</div>
                <div class="blog-content">{{ blog.content }}</div>
                <div class="blog-images" v-if="blog.imagesArr.length">
                  <el-image
                    v-for="(img, idx) in blog.imagesArr"
                    :key="idx"
                    :src="getImageUrl(img)"
                    fit="cover"
                    class="blog-img"
                  />
                </div>
                <div class="blog-actions">
                  <el-button
                    type="text"
                    :class="{ liked: blog.isLike }"
                    @click="toggleLike(blog)"
                  >
                    <el-icon><Pointer /></el-icon>
                    {{ blog.liked || 0 }}
                  </el-button>
                  <el-button type="text">
                    <el-icon><ChatDotRound /></el-icon>
                    {{ blog.comments || 0 }}
                  </el-button>
                </div>
              </el-card>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 右侧：热门商家 + 店铺分类 -->
      <el-col :span="8">
        <!-- 热门商家推荐 -->
        <el-card class="hot-shop-card" v-loading="loadingHotShops">
          <template #header>
            <div class="card-header">
              <span>
                <el-icon class="header-icon"><Star /></el-icon>
                热门商家
              </span>
            </div>
          </template>
          <div class="hot-shops" v-if="hotShops.length > 0">
            <div
              v-for="(shop, index) in hotShops"
              :key="shop.id"
              class="hot-shop-item"
              :class="['rank-' + (index + 1)]"
              @click="goShopDetail(shop.id)"
            >
              <div class="rank-badge" :class="'rank-' + (index + 1)">{{ index + 1 }}</div>
              <el-image
                :src="getShopImage(shop.images)"
                fit="cover"
                class="shop-image"
              >
                <template #error>
                  <div class="image-placeholder">
                    <el-icon><Picture /></el-icon>
                  </div>
                </template>
              </el-image>
              <div class="shop-info">
                <div class="shop-name">{{ shop.name }}</div>
                <div class="shop-meta">
                  <el-rate
                    :model-value="shop.score / 10"
                    disabled
                    :colors="['#F7BA2A', '#F7BA2A', '#F7BA2A']"
                    size="small"
                  />
                  <span class="comments">{{ shop.comments || 0 }} 条评价</span>
                </div>
                <div class="shop-price">人均 ¥{{ shop.avgPrice || 0 }}</div>
              </div>
            </div>
          </div>
          <el-empty v-else description="暂无热门商家" :image-size="60" />
        </el-card>

        <!-- 店铺分类 -->
        <el-card class="type-card">
          <template #header>
            <div class="card-header">
              <span>
                <el-icon class="header-icon"><Grid /></el-icon>
                店铺分类
              </span>
            </div>
          </template>
          <div class="shop-types" v-loading="loadingTypes">
            <el-empty v-if="shopTypes.length === 0 && !loadingTypes" description="暂无分类" />
            <div v-else class="types-grid">
              <div
                v-for="type in shopTypes"
                :key="type.id"
                class="type-item"
                @click="goShopType(type.id)"
              >
                <div class="type-icon-wrapper">
                  <el-image
                    :src="getImageUrl(type.icon)"
                    fit="cover"
                    class="type-icon"
                    :preview-src-list="[getImageUrl(type.icon)]"
                    hide-on-click-modal
                    preview-teleported
                  >
                    <template #error>
                      <div class="icon-placeholder">
                        <el-icon><Picture /></el-icon>
                      </div>
                    </template>
                  </el-image>
                </div>
                <div class="type-name">{{ type.name }}</div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Star, ChatDotRound, Picture, ArrowRight, Document, Grid, Lightning, Pointer } from '@element-plus/icons-vue'
import { blogApi } from '@/api/blog'
import { shopTypeApi } from '@/api/shopType'
import { shopApi } from '@/api/shop'
import { getImageUrl, formatDate } from '@/utils'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

const loadingBlogs = ref(false)
const hotBlogs = ref([])
const loadingHotShops = ref(false)
const hotShops = ref([])
const loadingTypes = ref(false)
const shopTypes = ref([])

// 秒杀倒计时
const countdown = ref({
  hours: '00',
  minutes: '00',
  seconds: '00'
})
let countdownTimer = null

const initCountdown = () => {
  // 设置为每天的某个固定时间结束，这里简单设为从现在起24小时
  const now = new Date()
  const endOfDay = new Date(now)
  endOfDay.setHours(23, 59, 59, 999)

  const updateCountdown = () => {
    const now = new Date()
    const diff = endOfDay - now

    if (diff <= 0) {
      countdown.value = { hours: '00', minutes: '00', seconds: '00' }
      return
    }

    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((diff % (1000 * 60)) / 1000)

    countdown.value = {
      hours: String(hours).padStart(2, '0'),
      minutes: String(minutes).padStart(2, '0'),
      seconds: String(seconds).padStart(2, '0')
    }
  }

  updateCountdown()
  countdownTimer = setInterval(updateCountdown, 1000)
}

const goBlog = () => {
  router.push('/blog')
}

const goBlogDetail = (id) => {
  router.push(`/blog/${id}`)
}

const goShopDetail = (id) => {
  router.push(`/shop/${id}`)
}

const goShopType = (typeId) => {
  router.push({ name: 'ShopList', query: { typeId } })
}

const goSeckill = () => {
  router.push('/voucher?tab=seckill')
}

const getShopImage = (images) => {
  if (!images) return ''
  const imgArr = images.split(',').filter(i => i)
  return imgArr.length > 0 ? getImageUrl(imgArr[0]) : ''
}

const loadHotBlogs = async () => {
  loadingBlogs.value = true
  try {
    const res = await blogApi.getHotBlog(1)
    if (res.success && res.data) {
      hotBlogs.value = res.data.map(b => ({
        ...b,
        imagesArr: b.images ? b.images.split(',').filter(i => i) : []
      }))
    }
  } catch (e) {
    console.error('加载热门博客失败', e)
  } finally {
    loadingBlogs.value = false
  }
}

const loadHotShops = async () => {
  loadingHotShops.value = true
  try {
    const res = await shopApi.getHotShops(2)
    if (res.success && res.data) {
      hotShops.value = res.data
    }
  } catch (e) {
    console.error('加载热门商家失败', e)
  } finally {
    loadingHotShops.value = false
  }
}

const loadShopTypes = async () => {
  loadingTypes.value = true
  try {
    const res = await shopTypeApi.getTypeList()
    if (res.success && res.data) {
      shopTypes.value = res.data
    }
  } catch (e) {
    console.error('加载店铺分类失败', e)
  } finally {
    loadingTypes.value = false
  }
}

const toggleLike = async (blog) => {
  if (!userStore.isLoggedIn()) {
    ElMessage.warning('请先登录再点赞')
    return
  }
  try {
    const res = await blogApi.likeBlog(blog.id)
    if (res.success) {
      blog.isLike = !blog.isLike
      blog.liked = blog.isLike ? (blog.liked || 0) + 1 : Math.max(0, (blog.liked || 0) - 1)
    }
  } catch (e) {
    console.error('点赞失败', e)
  }
}

onMounted(() => {
  loadHotBlogs()
  loadHotShops()
  loadShopTypes()
  initCountdown()
})

onUnmounted(() => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
  }
})
</script>

<style scoped lang="scss">
.home {
  .card-header {
    font-weight: bold;
    font-size: 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header-icon {
      margin-right: 6px;
      vertical-align: middle;
    }
  }

  // 秒杀横幅样式
  .seckill-banner {
    position: relative;
    margin-bottom: 20px;
    padding: 20px 30px;
    background: linear-gradient(135deg, #ff4757 0%, #ff6b81 50%, #ffa502 100%);
    border-radius: 16px;
    cursor: pointer;
    overflow: hidden;
    box-shadow: 0 8px 32px rgba(255, 71, 87, 0.3);
    transition: all 0.3s ease;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 40px rgba(255, 71, 87, 0.4);
    }

    .banner-content {
      position: relative;
      z-index: 2;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .banner-left {
      display: flex;
      align-items: center;
      gap: 16px;

      .seckill-icon {
        width: 60px;
        height: 60px;
        background: rgba(255, 255, 255, 0.2);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 32px;
        color: #fff;
        animation: pulse 2s infinite;
      }

      .seckill-text {
        display: flex;
        flex-direction: column;
        gap: 4px;

        .title {
          font-size: 28px;
          font-weight: 800;
          color: #fff;
          text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
        }

        .subtitle {
          font-size: 14px;
          color: rgba(255, 255, 255, 0.9);
        }
      }
    }

    .banner-right {
      display: flex;
      align-items: center;
      gap: 24px;

      .countdown {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;

        .label {
          font-size: 12px;
          color: rgba(255, 255, 255, 0.8);
        }

        .time-box {
          display: flex;
          align-items: center;
          gap: 4px;

          .time-num {
            width: 36px;
            height: 36px;
            background: #fff;
            border-radius: 6px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 18px;
            font-weight: 700;
            color: #ff4757;
          }

          .colon {
            color: #fff;
            font-weight: 700;
            font-size: 18px;
          }
        }
      }

      .go-btn {
        font-weight: 600;
        padding: 12px 28px;
        font-size: 16px;
        background: #fff;
        border-color: #fff;
        color: #ff4757;

        &:hover {
          background: #ffebe9;
          border-color: #ffebe9;
          color: #ff4757;
        }
      }
    }

    .banner-decoration {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      pointer-events: none;

      .sparkle {
        position: absolute;
        width: 8px;
        height: 8px;
        background: rgba(255, 255, 255, 0.8);
        border-radius: 50%;
        animation: sparkle 2s infinite;

        &.s1 {
          top: 20%;
          left: 10%;
          animation-delay: 0s;
        }

        &.s2 {
          top: 60%;
          left: 50%;
          animation-delay: 0.5s;
        }

        &.s3 {
          top: 30%;
          right: 15%;
          animation-delay: 1s;
        }
      }
    }
  }

  // 热门博客样式
  .blog-list {
    min-height: 200px;

    .blog-cards {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .blog-card-item {
      .blog-header {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .blog-author {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 2px;

        .name {
          font-weight: 600;
        }

        .time {
          font-size: 12px;
          color: #909399;
        }
      }

      .blog-title {
        margin: 8px 0;
        font-size: 16px;
        font-weight: 700;
        cursor: pointer;
        color: #303133;
      }

      .blog-title:hover {
        color: #409eff;
      }

      .blog-content {
        color: #606266;
        margin-bottom: 8px;
      }

      .blog-images {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
        gap: 8px;
        margin-bottom: 8px;

        .blog-img {
          width: 100%;
          height: 120px;
          border-radius: 4px;
          object-fit: cover;
        }
      }

      .blog-actions {
        display: flex;
        align-items: center;
        gap: 12px;

        .liked {
          color: #f56c6c;
        }
      }
    }
  }

  // 热门商家样式
  .hot-shop-card {
    margin-bottom: 16px;

    .hot-shops {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .hot-shop-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px;
      background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
      border-radius: 12px;
      cursor: pointer;
      transition: all 0.3s ease;
      position: relative;
      overflow: hidden;

      &:hover {
        transform: translateX(4px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      }

      .rank-badge {
        position: absolute;
        top: -8px;
        left: -8px;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        font-weight: 700;
        color: #fff;

        &.rank-1 {
          background: linear-gradient(135deg, #ffd700 0%, #ffb347 100%);
        }

        &.rank-2 {
          background: linear-gradient(135deg, #c0c0c0 0%, #a0a0a0 100%);
        }
      }

      .shop-image {
        width: 64px;
        height: 64px;
        border-radius: 8px;
        flex-shrink: 0;
      }

      .image-placeholder {
        width: 100%;
        height: 100%;
        background: #f5f7fa;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #c0c4cc;
        font-size: 24px;
      }

      .shop-info {
        flex: 1;
        min-width: 0;

        .shop-name {
          font-weight: 600;
          font-size: 14px;
          color: #303133;
          margin-bottom: 4px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .shop-meta {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 4px;

          .comments {
            font-size: 12px;
            color: #909399;
          }
        }

        .shop-price {
          font-size: 12px;
          color: #f56c6c;
          font-weight: 500;
        }
      }
    }
  }

  // 店铺分类样式
  .type-card {
    .shop-types {
      min-height: 200px;

      .types-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 12px;
      }

      .type-item {
        cursor: pointer;
        text-align: center;
        transition: transform 0.2s;

        &:hover {
          transform: scale(1.05);
        }

        .type-icon-wrapper {
          width: 100%;
          aspect-ratio: 1;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          margin-bottom: 6px;

          .type-icon {
            width: 100%;
            height: 100%;
          }

          .icon-placeholder {
            width: 100%;
            height: 100%;
            background: #f5f7fa;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #c0c4cc;
            font-size: 24px;
          }
        }

        .type-name {
          font-size: 12px;
          color: #303133;
          font-weight: 500;
        }
      }
    }
  }
}

// 动画
@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}

@keyframes sparkle {
  0%, 100% {
    opacity: 0;
    transform: scale(0);
  }
  50% {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
