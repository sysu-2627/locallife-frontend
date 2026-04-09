<template>
  <div class="blog-detail">
    <el-card v-loading="loading" v-if="blog">
      <template #header>
        <div class="card-header">
          <el-button type="text" :icon="ArrowLeft" @click="$router.back()" style="margin-right: 12px">
            返回
          </el-button>
          <span>{{ blog.title }}</span>
          <el-tag v-if="blog.shopId" size="small" type="success">探店ID: {{ blog.shopId }}</el-tag>
        </div>
      </template>
      <div class="blog-content">
        <div class="header">
          <el-avatar :size="48" :src="getImageUrl(blog.icon)" @click="goUser(blog.userId)" style="cursor: pointer">
            <el-icon><User /></el-icon>
          </el-avatar>
          <div class="info">
            <div class="name" @click="goUser(blog.userId)" style="cursor: pointer">{{ blog.name || '匿名用户' }}</div>
            <div class="time">{{ formatDate(blog.createTime) }}</div>
          </div>
          <div class="follow-area" v-if="showFollowBtn">
            <el-button
              size="small"
              :type="isFollowing ? 'info' : 'primary'"
              :icon="isFollowing ? 'Check' : 'Plus'"
              @click="toggleFollow"
            >
              {{ isFollowing ? '已关注' : '关注' }}
            </el-button>
          </div>
        </div>
        <div class="content-text">{{ blog.content }}</div>
        <div class="images" v-if="imagesArr.length">
          <el-image
            v-for="(img, idx) in imagesArr"
            :key="idx"
            :src="getImageUrl(img)"
            fit="cover"
            class="img"
            :preview-src-list="imagesArr.map(getImageUrl)"
            :initial-index="idx"
          />
        </div>
        <div class="actions">
          <el-button
            type="text"
            :icon="blog.isLike ? 'Pointer' : 'Pointer'"
            :class="{ liked: blog.isLike }"
            @click.stop="toggleLike"
          >
            {{ blog.liked || 0 }}
          </el-button>
          <el-button type="text" :icon="ChatDotRound">
            {{ blog.comments || 0 }}
          </el-button>
        </div>

        <div class="comments">
          <h4>评论</h4>
          <el-input
            v-model="commentContent"
            type="textarea"
            :rows="3"
            placeholder="说点什么..."
            maxlength="300"
            show-word-limit
          />
          <div style="margin-top: 8px; text-align: right">
            <el-button type="primary" size="small" :loading="commentSubmitting" @click="submitComment">
              发表评论
            </el-button>
          </div>

          <div class="comment-list" v-loading="commentLoading">
            <el-empty v-if="!commentLoading && commentTree.length === 0" description="暂无评论" />
            <div v-else>
              <div v-for="c in commentTree" :key="c.id" class="comment-item">
                <div class="comment-header">
                  <el-avatar :size="32" :src="getImageUrl(c.userIcon)" @click="goUser(c.userId)" style="cursor: pointer">
                    <el-icon><User /></el-icon>
                  </el-avatar>
                  <div class="comment-meta">
                    <div class="comment-user" @click="goUser(c.userId)" style="cursor: pointer">{{ c.userName || '用户' }}</div>
                    <div class="comment-time">{{ formatDate(c.createTime) }}</div>
                  </div>
                </div>
                <div class="comment-content">{{ c.content }}</div>
                <div class="comment-actions">
                      <el-button type="text" size="small" @click="startReply(c)">回复</el-button>
                      <el-button
                        type="text"
                        size="small"
                        :icon="c.isLike ? 'Pointer' : 'Pointer'"
                        :class="{ liked: c.isLike }"
                        @click="toggleCommentLike(c)"
                      >
                        {{ c.liked || 0 }}
                      </el-button>
                </div>

                <div class="reply-box" v-if="replyTarget && replyTarget.id === c.id && replyTarget.level === 1">
                  <el-input
                    v-model="replyContent"
                    type="textarea"
                    :rows="2"
                    placeholder="回复 {{ c.userName || '用户' }}"
                    maxlength="300"
                    show-word-limit
                  />
                  <div style="margin-top: 6px; text-align: right">
                    <el-button size="small" @click="cancelReply">取消</el-button>
                    <el-button type="primary" size="small" :loading="commentSubmitting" @click="submitReply">回复</el-button>
                  </div>
                </div>

                <div class="reply-list" v-if="c.children && c.children.length">
                  <div v-for="r in c.children" :key="r.id" class="reply-item">
                    <div class="reply-header">
                      <el-avatar :size="28" :src="getImageUrl(r.userIcon)" @click="goUser(r.userId)" style="cursor: pointer">
                        <el-icon><User /></el-icon>
                      </el-avatar>
                      <div class="reply-meta">
                        <div class="reply-user">
                          <span class="name" @click="goUser(r.userId)" style="cursor: pointer">{{ r.userName || '用户' }}</span>
                          <span v-if="r.answerUserName"> 回复 </span>
                          <span v-if="r.answerUserName" class="name">{{ r.answerUserName }}</span>
                        </div>
                        <div class="reply-time">{{ formatDate(r.createTime) }}</div>
                      </div>
                    </div>
                    <div class="reply-content">{{ r.content }}</div>
                    <div class="reply-actions">
                      <el-button type="text" size="small" @click="startReply(r, c)">回复</el-button>
                      <el-button
                        type="text"
                        size="small"
                        :icon="r.isLike ? 'Pointer' : 'Pointer'"
                        :class="{ liked: r.isLike }"
                        @click="toggleCommentLike(r)"
                      >
                        {{ r.liked || 0 }}
                      </el-button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-card>
    <el-empty v-else-if="!loading" description="博客不存在" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft, User, Star, StarFilled, ChatDotRound } from '@element-plus/icons-vue'
import { blogApi } from '@/api/blog'
import { blogCommentApi } from '@/api/blogComment'
import { followApi } from '@/api/follow'
import { getImageUrl, formatDate } from '@/utils'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const blogId = route.params.id
const userStore = useUserStore()

const loading = ref(false)
const blog = ref(null)
const isFollowing = ref(false)
const followLoading = ref(false)

// 评论
const commentLoading = ref(false)
const commentSubmitting = ref(false)
const commentContent = ref('')
const replyContent = ref('')
const replyTarget = ref(null) // { id, level, parentId }
const comments = ref([])

const imagesArr = computed(() => {
  if (!blog.value || !blog.value.images) return []
  return blog.value.images.split(',').filter(i => i)
})

const showFollowBtn = computed(() => {
  return userStore.isLoggedIn() && blog.value && blog.value.userId && blog.value.userId !== userStore.userInfo?.id
})

const commentTree = computed(() => {
  const parents = comments.value.filter(c => c.parentId === 0)
  const map = new Map(comments.value.map(c => [c.id, c]))
  parents.forEach(p => {
    p.children = comments.value.filter(c => c.parentId === p.id)
  })
  return parents
})

const loadDetail = async () => {
  if (!blogId) return
  loading.value = true
  try {
    const res = await blogApi.getBlogById(blogId)
    if (res.success && res.data) {
      blog.value = res.data
    } else {
      blog.value = null
    }
  } catch (e) {
    console.error('加载博客详情失败', e)
    ElMessage.error('加载博客详情失败')
  } finally {
    loading.value = false
  }
}

const loadComments = async () => {
  commentLoading.value = true
  try {
    const res = await blogCommentApi.getCommentsByBlogId(blogId)
    if (res.success && res.data) {
      comments.value = res.data
    }
  } catch (e) {
    console.error('加载评论失败', e)
  } finally {
    commentLoading.value = false
  }
}

const toggleLike = async () => {
  if (!blog.value) return
  if (!userStore.isLoggedIn()) {
    ElMessage.warning('请先登录再点赞')
    return
  }
  try {
    const res = await blogApi.likeBlog(blog.value.id)
    if (res.success) {
      blog.value.isLike = !blog.value.isLike
      blog.value.liked = blog.value.isLike ? (blog.value.liked || 0) + 1 : Math.max(0, (blog.value.liked || 0) - 1)
    }
  } catch (e) {
    console.error('点赞失败', e)
  }
}

const toggleCommentLike = async (comment) => {
  if (!comment || !comment.id) return
  if (!userStore.isLoggedIn()) {
    ElMessage.warning('请先登录再点赞')
    return
  }
  try {
    const res = await blogCommentApi.likeComment(comment.id)
    if (res.success) {
      comment.isLike = !comment.isLike
      comment.liked = comment.isLike ? (comment.liked || 0) + 1 : Math.max(0, (comment.liked || 0) - 1)
    }
  } catch (e) {
    console.error('点赞评论失败', e)
  }
}

const submitComment = async () => {
  if (!commentContent.value.trim()) {
    ElMessage.warning('请输入评论内容')
    return
  }
  if (!userStore.isLoggedIn()) {
    ElMessage.warning('请先登录')
    return
  }
  commentSubmitting.value = true
  try {
    const res = await blogCommentApi.addComment({
      blogId,
      content: commentContent.value,
      parentId: 0,
      answerId: 0
    })
    if (res.success) {
      commentContent.value = ''
      if (blog.value) {
        blog.value.comments = (blog.value.comments || 0) + 1
      }
      await loadComments()
      ElMessage.success('评论成功')
    }
  } catch (e) {
    console.error('评论失败', e)
  } finally {
    commentSubmitting.value = false
  }
}

const startReply = (comment, parent = null) => {
  replyTarget.value = {
    id: comment.id,
    level: parent ? 2 : 1,
    parentId: parent ? parent.id : comment.parentId || comment.id,
    answerId: comment.id,
    answerName: comment.userName
  }
  replyContent.value = ''
}

const cancelReply = () => {
  replyTarget.value = null
  replyContent.value = ''
}

const submitReply = async () => {
  if (!replyTarget.value) return
  if (!replyContent.value.trim()) {
    ElMessage.warning('请输入回复内容')
    return
  }
  if (!userStore.isLoggedIn()) {
    ElMessage.warning('请先登录')
    return
  }
  commentSubmitting.value = true
  try {
    const res = await blogCommentApi.addComment({
      blogId,
      content: replyContent.value,
      parentId: replyTarget.value.parentId,
      answerId: replyTarget.value.answerId
    })
    if (res.success) {
      replyContent.value = ''
      replyTarget.value = null
      if (blog.value) {
        blog.value.comments = (blog.value.comments || 0) + 1
      }
      await loadComments()
      ElMessage.success('回复成功')
    }
  } catch (e) {
    console.error('回复失败', e)
  } finally {
    commentSubmitting.value = false
  }
}

const goUser = (id) => {
  if (!id) return
  router.push(`/user/${id}`)
}

const checkFollow = async () => {
  if (!showFollowBtn.value) return
  try {
    const res = await followApi.isFollow(blog.value.userId)
    if (res.success) {
      isFollowing.value = res.data === true
    }
  } catch (e) {
    console.error('检查关注失败', e)
  }
}

const toggleFollow = async () => {
  if (!showFollowBtn.value) return
  followLoading.value = true
  try {
    const res = await followApi.follow(blog.value.userId, isFollowing.value ? 0 : 1)
    if (res.success) {
      isFollowing.value = !isFollowing.value
      ElMessage.success(isFollowing.value ? '已关注' : '已取消关注')
    }
  } catch (e) {
    console.error('关注失败', e)
  } finally {
    followLoading.value = false
  }
}

onMounted(() => {
  loadDetail()
  loadComments()
})
</script>

<style scoped lang="scss">
.blog-detail {
  .card-header {
    font-weight: bold;
    font-size: 16px;
  }

  .blog-content {
    min-height: 200px;

    .header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;

      .info {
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
    }

    .content-text {
      color: #606266;
      margin-bottom: 12px;
      line-height: 1.7;
      white-space: pre-wrap;
    }

    .images {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
      gap: 10px;
      margin-bottom: 12px;

      .img {
        width: 100%;
        height: 140px;
        object-fit: cover;
        border-radius: 4px;
      }
    }

    .actions {
      display: flex;
      align-items: center;
      gap: 12px;

      .liked {
        color: #f56c6c;
      }
    }

    .comments {
      margin-top: 24px;
      border-top: 1px solid #f0f0f0;
      padding-top: 16px;

      .comment-list {
        margin-top: 12px;
        display: flex;
        flex-direction: column;
        gap: 16px;

        .comment-item {
          padding: 12px;
          border: 1px solid #f2f2f2;
          border-radius: 6px;

          .comment-header {
            display: flex;
            align-items: center;
            gap: 10px;

            .comment-meta {
              display: flex;
              flex-direction: column;
              gap: 2px;

              .comment-user {
                font-weight: 600;
              }
              .comment-time {
                font-size: 12px;
                color: #909399;
              }
            }
          }

          .comment-content {
            margin: 8px 0;
            color: #606266;
          }

          .reply-list {
            margin-top: 8px;
            padding-left: 12px;
            border-left: 2px solid #f0f0f0;
            display: flex;
            flex-direction: column;
            gap: 10px;

            .reply-item {
              .reply-header {
                display: flex;
                align-items: center;
                gap: 8px;

                .reply-meta {
                  display: flex;
                  flex-direction: column;
                  gap: 2px;

                  .reply-user {
                    .name {
                      font-weight: 600;
                    }
                  }

                  .reply-time {
                    font-size: 12px;
                    color: #909399;
                  }
                }
              }

              .reply-content {
                margin: 6px 0;
                color: #606266;
              }
            }
          }
        }
      }
    }
  }
}
</style>

