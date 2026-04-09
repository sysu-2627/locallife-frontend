<template>
  <div class="comment-manage">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>评论管理</span>
        </div>
      </template>

      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <el-tab-pane label="博客评论" name="blog">
          <el-form :inline="true" :model="blogQueryForm" class="search-form">
            <el-form-item label="评论内容">
              <el-input v-model="blogQueryForm.content" placeholder="请输入评论内容" clearable @keyup.enter="handleBlogSearch" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleBlogSearch">查询</el-button>
              <el-button @click="handleBlogReset">重置</el-button>
            </el-form-item>
          </el-form>

          <el-table :data="blogTableData" v-loading="blogLoading" stripe>
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="content" label="评论内容" min-width="300" show-overflow-tooltip />
            <el-table-column prop="userId" label="用户ID" width="100" />
            <el-table-column prop="blogId" label="博客ID" width="100" />
            <el-table-column prop="parentId" label="父评论ID" width="100" />
            <el-table-column prop="liked" label="点赞数" width="80" align="center" />
            <el-table-column prop="createTime" label="评论时间" width="180">
              <template #default="{ row }">
                {{ formatDate(row.createTime) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100" fixed="right">
              <template #default="{ row }">
                <el-button link type="danger" size="small" @click="handleBlogDelete(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination-wrapper">
            <el-pagination
              v-model:current-page="blogPagination.current"
              v-model:page-size="blogPagination.size"
              :page-sizes="[10, 20, 50, 100]"
              :total="blogPagination.total"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleBlogSizeChange"
              @current-change="handleBlogCurrentChange"
            />
          </div>
        </el-tab-pane>

        <el-tab-pane label="店铺评价" name="shop">
          <el-form :inline="true" :model="shopQueryForm" class="search-form">
            <el-form-item label="评价内容">
              <el-input v-model="shopQueryForm.content" placeholder="请输入评价内容" clearable @keyup.enter="handleShopSearch" />
            </el-form-item>
            <el-form-item label="商铺ID">
              <el-input-number v-model="shopQueryForm.shopId" :min="1" placeholder="商铺ID" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleShopSearch">查询</el-button>
              <el-button @click="handleShopReset">重置</el-button>
            </el-form-item>
          </el-form>

          <el-table :data="shopTableData" v-loading="shopLoading" stripe>
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="content" label="评价内容" min-width="300" show-overflow-tooltip />
            <el-table-column prop="userId" label="用户ID" width="100" />
            <el-table-column prop="shopId" label="商铺ID" width="100" />
            <el-table-column prop="score" label="评分" width="80" align="center">
              <template #default="{ row }">
                <el-rate v-model="row.score" disabled text-color="#ff9900" />
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="评价时间" width="180">
              <template #default="{ row }">
                {{ formatDate(row.createTime) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100" fixed="right">
              <template #default="{ row }">
                <el-button link type="danger" size="small" @click="handleShopDelete(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination-wrapper">
            <el-pagination
              v-model:current-page="shopPagination.current"
              v-model:page-size="shopPagination.size"
              :page-sizes="[10, 20, 50, 100]"
              :total="shopPagination.total"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleShopSizeChange"
              @current-change="handleShopCurrentChange"
            />
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { queryBlogCommentList, deleteBlogComment, queryShopReviewList, deleteShopReview } from '@/api/admin'

const activeTab = ref('blog')

// 博客评论相关
const blogQueryForm = reactive({
  content: ''
})
const blogTableData = ref([])
const blogLoading = ref(false)
const blogPagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 店铺评价相关
const shopQueryForm = reactive({
  content: '',
  shopId: null
})
const shopTableData = ref([])
const shopLoading = ref(false)
const shopPagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

const formatDate = (date) => {
  if (!date) return '-'
  const d = new Date(date)
  return d.toLocaleString()
}

const handleTabChange = () => {
  if (activeTab.value === 'blog') {
    loadBlogData()
  } else {
    loadShopData()
  }
}

// 博客评论相关方法
const loadBlogData = async () => {
  blogLoading.value = true
  try {
    const params = {
      current: blogPagination.current,
      size: blogPagination.size,
      ...blogQueryForm
    }
    const res = await queryBlogCommentList(params)
    if (res.success) {
      blogTableData.value = res.data.records || []
      blogPagination.total = res.data.total || 0
    }
  } catch (e) {
    ElMessage.error('加载数据失败')
  } finally {
    blogLoading.value = false
  }
}

const handleBlogSearch = () => {
  blogPagination.current = 1
  loadBlogData()
}

const handleBlogReset = () => {
  blogQueryForm.content = ''
  handleBlogSearch()
}

const handleBlogSizeChange = (val) => {
  blogPagination.size = val
  loadBlogData()
}

const handleBlogCurrentChange = (val) => {
  blogPagination.current = val
  loadBlogData()
}

const handleBlogDelete = async (row) => {
  await ElMessageBox.confirm('确定要删除该评论吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })

  try {
    const res = await deleteBlogComment(row.id)
    if (res.success) {
      ElMessage.success('删除成功')
      loadBlogData()
    } else {
      ElMessage.error(res.errorMsg || '删除失败')
    }
  } catch (e) {
    if (e !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

// 店铺评价相关方法
const loadShopData = async () => {
  shopLoading.value = true
  try {
    const params = {
      current: shopPagination.current,
      size: shopPagination.size,
      ...shopQueryForm
    }
    const res = await queryShopReviewList(params)
    if (res.success) {
      shopTableData.value = res.data.records || []
      shopPagination.total = res.data.total || 0
    }
  } catch (e) {
    ElMessage.error('加载数据失败')
  } finally {
    shopLoading.value = false
  }
}

const handleShopSearch = () => {
  shopPagination.current = 1
  loadShopData()
}

const handleShopReset = () => {
  shopQueryForm.content = ''
  shopQueryForm.shopId = null
  handleShopSearch()
}

const handleShopSizeChange = (val) => {
  shopPagination.size = val
  loadShopData()
}

const handleShopCurrentChange = (val) => {
  shopPagination.current = val
  loadShopData()
}

const handleShopDelete = async (row) => {
  await ElMessageBox.confirm('确定要删除该评价吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })

  try {
    const res = await deleteShopReview(row.id)
    if (res.success) {
      ElMessage.success('删除成功')
      loadShopData()
    } else {
      ElMessage.error(res.errorMsg || '删除失败')
    }
  } catch (e) {
    if (e !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

onMounted(() => {
  loadBlogData()
})
</script>

<style scoped lang="scss">
.comment-manage {
  .card-header {
    font-size: 18px;
    font-weight: 600;
  }

  .search-form {
    margin-bottom: 20px;
  }

  .pagination-wrapper {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>
