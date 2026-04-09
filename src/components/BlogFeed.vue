<template>
  <div class="blog-feed">
    <el-empty v-if="!loading && list.length === 0" description="暂无数据" />
    <div v-else class="feed-list">
      <el-card
        v-for="blog in list"
        :key="blog.id"
        class="feed-card"
        shadow="hover"
        @click="goDetail(blog.id)"
      >
        <div class="feed-header">
          <div class="user-info">
            <el-avatar :size="38" :src="getImageUrl(blog.icon)" @click.stop="goUser(blog.userId)" style="cursor: pointer">
              <el-icon><User /></el-icon>
            </el-avatar>
            <div class="user-text">
              <div class="name" @click.stop="goUser(blog.userId)" style="cursor: pointer">{{ blog.name || '匿名用户' }}</div>
              <div class="time">{{ formatDate(blog.createTime) }}</div>
            </div>
          </div>
          <el-tag size="small" type="success" v-if="blog.shopId">探店</el-tag>
        </div>
        <div class="feed-title" @click="goDetail(blog.id)">{{ blog.title }}</div>
        <div class="feed-content">{{ blog.content }}</div>
        <div class="feed-images" v-if="blog.imagesArr && blog.imagesArr.length">
          <el-image
            v-for="(img, idx) in blog.imagesArr"
            :key="idx"
            :src="getImageUrl(img)"
            fit="cover"
            class="feed-img"
          />
        </div>
        <div class="feed-actions">
          <el-button
            type="text"
            :icon="blog.isLike ? 'Pointer' : 'Pointer'"
            :class="{ liked: blog.isLike }"
            @click.stop="$emit('like', blog)"
          >
            {{ blog.liked || 0 }}
          </el-button>
          <el-button type="text" :icon="ChatDotRound">
            {{ blog.comments || 0 }}
          </el-button>
        </div>
      </el-card>

      <div class="load-more" v-if="!finished">
        <el-button :loading="loading" @click="$emit('load-more')">
          {{ loading ? '加载中...' : '加载更多' }}
        </el-button>
      </div>
      <el-empty v-else description="没有更多了" :image-size="80" />
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { User, ChatDotRound, Star, StarFilled } from '@element-plus/icons-vue'
import { getImageUrl, formatDate } from '@/utils'

const props = defineProps({
  list: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  finished: { type: Boolean, default: false }
})

const router = useRouter()
const goDetail = (id) => {
  router.push(`/blog/${id}`)
}

const goUser = (id) => {
  if (!id) return
  router.push(`/user/${id}`)
}
</script>

<style scoped lang="scss">
.blog-feed {
  .feed-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .feed-card {
    .feed-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 8px;

      .user-info {
        display: flex;
        align-items: center;
        gap: 10px;

        .user-text {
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
      }
    }

    .feed-title {
      font-size: 16px;
      font-weight: 700;
      margin-bottom: 6px;
      cursor: pointer;
      color: #303133;
    }

    .feed-content {
      color: #606266;
      margin-bottom: 8px;
    }

    .feed-images {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
      gap: 8px;
      margin-bottom: 8px;

      .feed-img {
        width: 100%;
        height: 120px;
        border-radius: 4px;
        object-fit: cover;
      }
    }

    .feed-actions {
      display: flex;
      align-items: center;
      gap: 12px;

      .liked {
        color: #f56c6c;
      }
    }
  }

  .load-more {
    display: flex;
    justify-content: center;
    padding: 8px 0;
  }
}
</style>

