<template>
  <div class="shop-list">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>店铺列表</span>
          <el-input
            v-model="searchName"
            placeholder="搜索店铺名称"
            style="width: 300px"
            clearable
            @input="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </div>
      </template>
      <div class="shop-content">
        <el-row :gutter="20">
          <el-col :span="6">
            <div class="shop-types">
              <h3>店铺分类</h3>
              <el-menu
                :default-active="selectedTypeId?.toString()"
                @select="handleTypeSelect"
              >
                <el-menu-item :index="null">
                  <span>全部</span>
                </el-menu-item>
                <el-menu-item
                  v-for="type in shopTypes"
                  :key="type.id"
                  :index="type.id.toString()"
                >
                  <div class="menu-type-item">
                    <div class="menu-type-icon">
                      <el-image
                        v-if="type.icon"
                        :src="getImageUrl(type.icon)"
                        fit="cover"
                      >
                        <template #error>
                          <div class="icon-placeholder">
                            <el-icon><Picture /></el-icon>
                          </div>
                        </template>
                      </el-image>
                    </div>
                    <span>{{ type.name }}</span>
                  </div>
                </el-menu-item>
              </el-menu>
            </div>
          </el-col>
          <el-col :span="18">
            <div class="shop-items" v-loading="loading">
              <el-empty v-if="!loading && shops.length === 0" description="暂无店铺数据" />
              <div v-else class="shop-grid">
                <el-card
                  v-for="shop in shops"
                  :key="shop.id"
                  class="shop-card"
                  shadow="hover"
                  @click="goToDetail(shop.id)"
                >
                  <div class="shop-image">
                    <el-image
                      :src="getShopImage(shop.images)"
                      fit="cover"
                      style="width: 100%; height: 180px"
                    >
                      <template #error>
                        <div class="image-slot">
                          <el-icon><Picture /></el-icon>
                        </div>
                      </template>
                    </el-image>
                  </div>
                  <div class="shop-info">
                    <h3 class="shop-name">{{ shop.name }}</h3>
                    <div class="shop-meta">
                      <el-rate
                        :model-value="getShopScore(shop.score)"
                        disabled
                        show-score
                        text-color="#ff9900"
                        score-template="{value}"
                        style="margin-right: 8px"
                      />
                      <span class="shop-sold">月售{{ shop.sold || 0 }}</span>
                    </div>
                    <div class="shop-details">
                      <div class="shop-price">
                        <span class="price-label">人均</span>
                        <span class="price-value">¥{{ shop.avgPrice || 0 }}</span>
                      </div>
                      <div class="shop-area">{{ shop.area || '-' }}</div>
                    </div>
                    <div class="shop-address">
                      <el-icon><Location /></el-icon>
                      <span>{{ shop.address }}</span>
                    </div>
                  </div>
                </el-card>
              </div>
              <el-pagination
                v-if="shops.length > 0"
                v-model:current-page="currentPage"
                :page-size="pageSize"
                :total="total"
                layout="prev, pager, next"
                @current-change="handlePageChange"
                style="margin-top: 20px; justify-content: center"
              />
            </div>
          </el-col>
        </el-row>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Search, Picture, Location } from '@element-plus/icons-vue'
import { shopApi } from '@/api/shop'
import { shopTypeApi } from '@/api/shopType'
import { getImageUrl } from '@/utils'
import { debounce } from '@/utils'

const router = useRouter()

const loading = ref(false)
const shopTypes = ref([])
const shops = ref([])
const selectedTypeId = ref(null)
const searchName = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 计算店铺评分（后端存储的是乘以10的值）
const getShopScore = (score) => {
  if (!score) return 0
  return parseFloat((score / 10).toFixed(1))
}

// 获取店铺图片（取第一张）
const getShopImage = (images) => {
  if (!images) return ''
  const imageList = images.split(',')
  if (imageList.length > 0) {
    const firstImage = imageList[0].trim()
    if (firstImage.startsWith('http://') || firstImage.startsWith('https://')) {
      return firstImage
    }
    return getImageUrl(firstImage)
  }
  return ''
}

// 加载店铺分类
const loadShopTypes = async () => {
  try {
    const res = await shopTypeApi.getTypeList()
    if (res.success && res.data) {
      shopTypes.value = res.data
    }
  } catch (error) {
    console.error('加载店铺分类失败:', error)
  }
}

// 加载店铺列表
const loadShops = async () => {
  loading.value = true
  try {
    let res
    if (searchName.value) {
      // 按名称搜索
      res = await shopApi.getShopByName(searchName.value, currentPage.value)
      if (res.success && res.data) {
        shops.value = res.data
        total.value = res.data.length // 后端没有返回总数，使用当前数据长度
      }
    } else if (selectedTypeId.value) {
      // 按类型查询
      res = await shopApi.getShopByType(selectedTypeId.value, currentPage.value)
      if (res.success && res.data) {
        const data = res.data
        if (Array.isArray(data)) {
          shops.value = data
          total.value = data.length
        } else if (data.records) {
          shops.value = data.records
          total.value = data.total || data.records.length
        } else {
          shops.value = []
          total.value = 0
        }
      }
    } else {
      // 默认查询所有（使用类型1作为默认）
      res = await shopApi.getShopByType(1, currentPage.value)
      if (res.success && res.data) {
        const data = res.data
        if (Array.isArray(data)) {
          shops.value = data
          total.value = data.length
        } else if (data.records) {
          shops.value = data.records
          total.value = data.total || data.records.length
        } else {
          shops.value = []
          total.value = 0
        }
      }
    }
  } catch (error) {
    console.error('加载店铺列表失败:', error)
    ElMessage.error('加载店铺列表失败')
  } finally {
    loading.value = false
  }
}

// 处理分类选择
const handleTypeSelect = (typeId) => {
  selectedTypeId.value = typeId ? parseInt(typeId) : null
  searchName.value = ''
  currentPage.value = 1
  loadShops()
}

// 处理搜索（防抖）
const handleSearch = debounce(() => {
  selectedTypeId.value = null
  currentPage.value = 1
  loadShops()
}, 500)

// 处理分页
const handlePageChange = (page) => {
  currentPage.value = page
  loadShops()
}

// 跳转到店铺详情
const goToDetail = (shopId) => {
  router.push(`/shop/${shopId}`)
}

onMounted(() => {
  loadShopTypes()
  loadShops()
})
</script>

<style scoped lang="scss">
.shop-list {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: bold;
    font-size: 16px;
  }

  .shop-content {
    .shop-types {
      h3 {
        margin-bottom: 16px;
        font-size: 16px;
        color: #303133;
      }

      :deep(.el-menu) {
        border-right: none;
      }

      :deep(.el-menu-item) {
        height: auto;
        padding: 8px 16px;
        line-height: 1.5;
      }

      .menu-type-item {
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;
      }

      .menu-type-icon {
        width: 40px;
        height: 40px;
        border-radius: 8px;
        overflow: hidden;
        flex-shrink: 0;

        .el-image {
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
          color: #909399;
        }
      }

      .type-icon {
        width: 36px;
        height: 36px;
        border-radius: 8px;
        margin-right: 8px;
        object-fit: contain;
      }

      .type-icon.placeholder {
        border: 1px dashed #dcdfe6;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: #c0c4cc;
        font-size: 12px;
      }
    }

    .shop-items {
      min-height: 400px;

      .shop-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 20px;

        .shop-card {
          cursor: pointer;
          transition: transform 0.3s, box-shadow 0.3s;

          &:hover {
            transform: translateY(-4px);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          }

          .shop-image {
            margin-bottom: 12px;

            .image-slot {
              display: flex;
              justify-content: center;
              align-items: center;
              width: 100%;
              height: 180px;
              background: #f5f7fa;
              color: #909399;
            }
          }

          .shop-info {
            .shop-name {
              margin: 0 0 8px 0;
              font-size: 16px;
              font-weight: 600;
              color: #303133;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
            }

            .shop-meta {
              display: flex;
              align-items: center;
              margin-bottom: 8px;

              .shop-sold {
                font-size: 12px;
                color: #909399;
              }
            }

            .shop-details {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 8px;

              .shop-price {
                .price-label {
                  font-size: 12px;
                  color: #909399;
                  margin-right: 4px;
                }

                .price-value {
                  font-size: 14px;
                  color: #f56c6c;
                  font-weight: 600;
                }
              }

              .shop-area {
                font-size: 12px;
                color: #909399;
              }
            }

            .shop-address {
              display: flex;
              align-items: center;
              font-size: 12px;
              color: #909399;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;

              .el-icon {
                margin-right: 4px;
              }
            }
          }
        }
      }
    }
  }
}
</style>
