<template>
  <div class="blog-list">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>博客</span>
          <el-button type="primary" size="small" @click="goPublish">发布博客</el-button>
        </div>
      </template>
      <div class="blog-content">
        <el-tabs v-model="activeTab" @tab-change="handleTabChange">
          <el-tab-pane label="热门" name="hot">
            <BlogFeed
              :list="hotBlogs"
              :loading="loadingHot"
              :finished="hotFinished"
              @load-more="loadHot"
              @like="toggleLike"
            />
          </el-tab-pane>
          <el-tab-pane label="关注" name="follow">
            <BlogFeed
              :list="followBlogs"
              :loading="loadingFollow"
              :finished="followFinished"
              @load-more="loadFollow"
              @like="toggleLike"
            />
          </el-tab-pane>
        </el-tabs>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { blogApi } from '@/api/blog'
import { useUserStore } from '@/stores/user'
import BlogFeed from '@/components/BlogFeed.vue'

const router = useRouter()
const userStore = useUserStore()

const activeTab = ref('hot')

// 热门
const hotBlogs = ref([])
const loadingHot = ref(false)
const hotPage = ref(1)
const hotFinished = ref(false)

// 关注（瀑布式基于 lastId/offset）
const followBlogs = ref([])
const loadingFollow = ref(false)
const followLastId = ref(0)
const followOffset = ref(0)
const followFinished = ref(false)

const handleTabChange = (name) => {
  if (name === 'hot' && hotBlogs.value.length === 0) {
    loadHot(true)
  }
  if (name === 'follow' && followBlogs.value.length === 0) {
    loadFollow(true)
  }
}

const goPublish = () => {
  router.push('/blog/publish')
}

const mapBlog = (b) => ({
  ...b,
  imagesArr: b.images ? b.images.split(',').filter(i => i) : []
})

const loadHot = async (reset = false) => {
  if (loadingHot.value || hotFinished.value) return
  if (reset) {
    hotPage.value = 1
    hotFinished.value = false
    hotBlogs.value = []
  }
  loadingHot.value = true
  try {
    const res = await blogApi.getHotBlog(hotPage.value)
    if (res.success && res.data) {
      const list = res.data.map(mapBlog)
      if (list.length === 0) {
        hotFinished.value = true
      } else {
        hotBlogs.value = [...hotBlogs.value, ...list]
        hotPage.value += 1
      }
    }
  } catch (e) {
    console.error('加载热门博客失败', e)
    ElMessage.error('加载热门博客失败')
  } finally {
    loadingHot.value = false
  }
}

const loadFollow = async (reset = false) => {
  if (!userStore.isLoggedIn()) {
    followFinished.value = true
    return
  }
  if (loadingFollow.value || followFinished.value) return
  if (reset) {
    followLastId.value = 0
    followOffset.value = 0
    followFinished.value = false
    followBlogs.value = []
  }
  loadingFollow.value = true
  try {
    const res = await blogApi.getBlogOfFollow(followLastId.value, followOffset.value)
    if (res.success && res.data && res.data.list && res.data.list.length > 0) {
      const list = res.data.list.map(mapBlog)
      followBlogs.value = [...followBlogs.value, ...list]
      followLastId.value = res.data.minTime
      followOffset.value = res.data.offset
    } else {
      followFinished.value = true
    }
  } catch (e) {
    console.error('加载关注博客失败', e)
    ElMessage.error('加载关注博客失败')
  } finally {
    loadingFollow.value = false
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
  loadHot(true)
})
</script>

<style scoped lang="scss">
.blog-list {
  .card-header {
    font-weight: bold;
    font-size: 16px;
  }

  .blog-content {
    min-height: 400px;
  }
}
</style>

