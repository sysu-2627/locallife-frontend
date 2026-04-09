<template>
  <div class="blog-manage">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>博客列表</span>
        </div>
      </template>

      <el-form :inline="true" :model="queryForm" class="search-form">
        <el-form-item label="标题">
          <el-input v-model="queryForm.title" placeholder="请输入标题" clearable @keyup.enter="handleSearch" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="标题" min-width="200">
          <template #default="{ row }">
            <div class="blog-title" @click="handleView(row)">{{ row.title }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="作者" width="120">
          <template #default="{ row }">
            <div class="user-info">
              <el-avatar :size="24" :src="row.icon" />
              <span>{{ row.name || '未知用户' }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="shopId" label="关联商铺" width="100">
          <template #default="{ row }">
            {{ row.shopId ? `商铺${row.shopId}` : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="liked" label="点赞数" width="80" align="center" />
        <el-table-column prop="comments" label="评论数" width="80" align="center" />
        <el-table-column prop="createTime" label="发布时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 博客详情对话框 -->
    <el-dialog v-model="detailVisible" title="博客详情" width="700px" destroy-on-close>
      <div v-if="currentBlog" class="blog-detail">
        <h2>{{ currentBlog.title }}</h2>
        <div class="blog-meta">
          <el-avatar :size="32" :src="currentBlog.icon" />
          <span>{{ currentBlog.name || '未知用户' }}</span>
          <span class="time">{{ formatDate(currentBlog.createTime) }}</span>
        </div>
        <div class="blog-images" v-if="currentBlog.imagesArr && currentBlog.imagesArr.length">
          <el-image
            v-for="(img, idx) in currentBlog.imagesArr"
            :key="idx"
            :src="getImageUrl(img)"
            fit="cover"
            class="detail-image"
            :preview-src-list="currentBlog.imagesArr.map(i => getImageUrl(i))"
          />
        </div>
        <div class="blog-content" v-html="currentBlog.content"></div>
        <div class="blog-stats">
          <span>点赞: {{ currentBlog.liked || 0 }}</span>
          <span>评论: {{ currentBlog.comments || 0 }}</span>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { queryBlogList, deleteBlog, queryBlogById } from '@/api/admin'
import { getImageUrl } from '@/utils'

const queryForm = reactive({
  title: ''
})

const tableData = ref([])
const loading = ref(false)
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

const detailVisible = ref(false)
const currentBlog = ref(null)

const formatDate = (date) => {
  if (!date) return '-'
  const d = new Date(date)
  return d.toLocaleString()
}

const loadData = async () => {
  loading.value = true
  try {
    const params = {
      current: pagination.current,
      size: pagination.size,
      ...queryForm
    }
    const res = await queryBlogList(params)
    if (res.success) {
      tableData.value = res.data.records || []
      pagination.total = res.data.total || 0
    }
  } catch (e) {
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.current = 1
  loadData()
}

const handleReset = () => {
  queryForm.title = ''
  handleSearch()
}

const handleSizeChange = (val) => {
  pagination.size = val
  loadData()
}

const handleCurrentChange = (val) => {
  pagination.current = val
  loadData()
}

const handleView = async (row) => {
  try {
    const res = await queryBlogById(row.id)
    if (res.success) {
      currentBlog.value = {
        ...res.data,
        imagesArr: res.data.images ? res.data.images.split(',').filter(i => i) : []
      }
      detailVisible.value = true
    }
  } catch (e) {
    ElMessage.error('加载博客详情失败')
  }
}

const handleDelete = async (row) => {
  await ElMessageBox.confirm(`确定要删除博客"${row.title}"吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })

  try {
    const res = await deleteBlog(row.id)
    if (res.success) {
      ElMessage.success('删除成功')
      loadData()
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
  loadData()
})
</script>

<style scoped lang="scss">
.blog-manage {
  .card-header {
    font-size: 18px;
    font-weight: 600;
  }

  .search-form {
    margin-bottom: 20px;
  }

  .blog-title {
    cursor: pointer;
    color: #409eff;

    &:hover {
      text-decoration: underline;
    }
  }

  .user-info {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .pagination-wrapper {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}

.blog-detail {
  h2 {
    margin-bottom: 16px;
  }

  .blog-meta {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 16px;
    color: #606266;

    .time {
      color: #909399;
    }
  }

  .blog-images {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 16px;

    .detail-image {
      width: 120px;
      height: 120px;
      border-radius: 4px;
    }
  }

  .blog-content {
    line-height: 1.8;
    color: #303133;
    margin-bottom: 16px;
  }

  .blog-stats {
    display: flex;
    gap: 20px;
    color: #909399;
  }
}
</style>
