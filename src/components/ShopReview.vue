<template>
  <div class="shop-review">
    <!-- AI 评价助手开关 -->
    <div class="ai-toggle-bar">
      <el-button type="primary" link @click="toggleAI" :icon="MagicStick">
        {{ aiEnabled ? '收起 AI 评价助手' : '启用 AI 评价助手' }}
      </el-button>
    </div>

    <!-- AI评价总结助手 -->
    <el-card v-if="aiEnabled" class="ai-summary-card">
      <template #header>
        <div class="card-header">
          <div class="left">
            <el-icon><MagicStick /></el-icon>
            <span>AI 评价助手</span>
          </div>
          <div class="right">
            <el-button type="text" size="small" @click="loadAISummary" :loading="aiLoading">
              刷新
            </el-button>
          </div>
        </div>
      </template>
      <div class="ai-summary-content" v-loading="aiLoading">
        <el-empty
          v-if="!aiSummary && !aiLoading"
          description="暂未生成AI总结，点击上方“刷新”生成"
        />
        <div v-else>
          <div
            v-if="aiSummaryHeader"
            class="ai-summary-header"
            v-html="formatAISummary(aiSummaryHeader)"
          />
          <el-table
            :data="aiTableData"
            border
            size="small"
            class="ai-summary-table"
            :show-header="aiTableData.length > 0"
          >
            <el-table-column prop="label" label="维度" width="140" />
            <el-table-column prop="content" label="AI 总结">
              <template #default="{ row }">
                <div class="ai-cell-content" v-html="formatAISummary(row.content)"></div>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </el-card>

    <!-- 添加评价 -->
    <el-card v-if="userStore.isLoggedIn()" class="add-review-card" style="margin-bottom: 20px">
      <template #header>
        <div class="card-header">
          <span>写评价</span>
        </div>
      </template>
      <el-form :model="reviewForm" label-width="80px">
        <el-form-item label="评分">
          <el-rate v-model="reviewForm.score" :max="5" />
        </el-form-item>
        <el-form-item label="评价内容">
          <el-input
            v-model="reviewForm.content"
            type="textarea"
            :rows="4"
            placeholder="分享您的用餐体验..."
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="上传图片">
          <el-upload
            v-model:file-list="fileList"
            action="#"
            list-type="picture-card"
            :auto-upload="false"
            :on-preview="handlePreview"
            :on-remove="handleRemove"
            :before-upload="beforeUpload"
            :limit="9"
          >
            <el-icon><Plus /></el-icon>
          </el-upload>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="submitReview" :loading="submitting">
            提交评价
          </el-button>
          <el-button @click="resetReviewForm">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 评价列表 -->
    <div class="reviews-list">
      <div v-if="reviews.length === 0 && !loading" class="empty-reviews">
        <el-empty description="暂无评价" />
      </div>
      <el-card
        v-for="review in reviews"
        :key="review.id"
        class="review-card"
        style="margin-bottom: 16px"
      >
        <div class="review-header">
          <div class="user-info">
            <el-avatar
              :size="40"
              :src="getImageUrl(review.icon)"
              style="cursor: pointer"
              @click="viewUserProfile(review.userId)"
            >
              <el-icon><User /></el-icon>
            </el-avatar>
            <div class="user-details">
              <div
                class="user-name"
                style="cursor: pointer"
                @click="viewUserProfile(review.userId)"
              >
                {{ review.nickName || '匿名用户' }}
              </div>
              <div class="review-meta">
                <el-rate
                  :model-value="review.score"
                  disabled
                  show-score
                  text-color="#ff9900"
                  score-template="{value}分"
                />
                <span class="review-time">{{ formatDate(review.createTime) }}</span>
              </div>
            </div>
          </div>
        </div>
        <div class="review-content">
          <p>{{ review.content }}</p>
          <div v-if="review.images" class="review-images">
            <el-image
              v-for="(img, index) in getReviewImages(review.images)"
              :key="index"
              :src="getImageUrl(img)"
              fit="cover"
              style="width: 100px; height: 100px; margin-right: 8px; margin-top: 8px; border-radius: 4px"
              :preview-src-list="getReviewImages(review.images).map(i => getImageUrl(i))"
              :initial-index="index"
            />
          </div>
        </div>
        <div class="review-actions">
          <el-button
            type="text"
            :icon="review.isLiked ? 'Pointer' : 'Pointer'"
            :class="{ 'liked': review.isLiked }"
            @click="toggleLikeReview(review)"
          >
            {{ review.liked || 0 }}
          </el-button>
          <el-button type="text" :icon="ChatDotRound" @click="toggleComment(review)">
            讨论 ({{ review.commentCount || 0 }})
          </el-button>
        </div>

        <!-- 评论/讨论区域 -->
        <div v-if="showComments[review.id]" class="comments-section">
          <div class="add-comment">
            <el-input
              v-model="commentForms[review.id]"
              type="textarea"
              :rows="2"
              placeholder="写下你的评论..."
              maxlength="200"
              show-word-limit
            />
            <el-button
              type="primary"
              size="small"
              style="margin-top: 8px"
              @click="submitComment(review)"
              :loading="commentSubmitting[review.id]"
            >
              发表评论
            </el-button>
          </div>
          <div class="comments-list" v-loading="commentsLoading[review.id]">
            <div
              v-for="comment in comments[review.id]"
              :key="comment.id"
              class="comment-item"
            >
              <el-avatar
                :size="32"
                :src="getImageUrl(comment.icon)"
                style="cursor: pointer"
                @click="viewUserProfile(comment.userId)"
              >
                <el-icon><User /></el-icon>
              </el-avatar>
              <div class="comment-content">
                <div class="comment-header">
                  <span
                    class="comment-user"
                    style="cursor: pointer"
                    @click="viewUserProfile(comment.userId)"
                  >
                    {{ comment.nickName || '匿名用户' }}
                  </span>
                  <span class="comment-time">{{ formatDate(comment.createTime) }}</span>
                </div>
                <div class="comment-text">{{ comment.content }}</div>
                <div class="comment-actions">
                  <el-button
                    type="text"
                    size="small"
                    :icon="comment.isLiked ? 'Pointer' : 'Pointer'"
                    :class="{ 'liked': comment.isLiked }"
                    @click="toggleLikeComment(comment)"
                  >
                    {{ comment.liked || 0 }}
                  </el-button>
                </div>
              </div>
            </div>
            <el-empty
              v-if="comments[review.id] && comments[review.id].length === 0"
              description="暂无评论"
              :image-size="80"
            />
          </div>
        </div>
      </el-card>
    </div>

    <!-- 分页 -->
    <el-pagination
      v-if="total > 0"
      v-model:current-page="currentPage"
      :page-size="pageSize"
      :total="total"
      layout="total, prev, pager, next"
      @current-change="loadReviews"
      style="margin-top: 20px; justify-content: center"
    />

    <!-- 图片预览对话框 -->
    <el-dialog v-model="previewVisible" title="图片预览">
      <el-image :src="previewImage" style="width: 100%" />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import {
  User,
  Plus,
  ChatDotRound,
  Star,
  StarFilled,
  MagicStick
} from '@element-plus/icons-vue'
import { shopReviewApi } from '@/api/shopReview'
import { shopReviewCommentApi } from '@/api/shopReviewComment'
import { aiApi } from '@/api/ai'
import { useUserStore } from '@/stores/user'
import { getImageUrl } from '@/utils'
import { formatDate } from '@/utils'
import { uploadApi } from '@/api/upload'
import { useRouter } from 'vue-router'

const props = defineProps({
  shopId: {
    type: Number,
    required: true
  }
})

const emit = defineEmits(['review-added'])

const userStore = useUserStore()
const router = useRouter()

const loading = ref(false)
const reviews = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const reviewForm = reactive({
  score: 5,
  content: '',
  images: ''
})

const fileList = ref([])
const submitting = ref(false)
const previewVisible = ref(false)
const previewImage = ref('')

const showComments = reactive({})
const commentForms = reactive({})
const comments = reactive({})
const commentsLoading = reactive({})
const commentSubmitting = reactive({})

const aiSummary = ref('')
const aiLoading = ref(false)
const aiEnabled = ref(false)

// 获取评价图片列表
const getReviewImages = (images) => {
  if (!images) return []
  return images.split(',').map(img => img.trim()).filter(img => img)
}

// 上传前验证
const beforeUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt5M = file.size / 1024 / 1024 < 5

  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过 5MB!')
    return false
  }
  return false // 阻止自动上传
}

// 预览图片
const handlePreview = (file) => {
  previewImage.value = file.url || URL.createObjectURL(file.raw)
  previewVisible.value = true
}

// 移除图片
const handleRemove = () => {
  // 文件列表会自动更新
}

// 重置评价表单
const resetReviewForm = () => {
  reviewForm.score = 5
  reviewForm.content = ''
  reviewForm.images = ''
  fileList.value = []
}

// 提交评价
const submitReview = async () => {
  if (!reviewForm.content.trim()) {
    ElMessage.warning('请输入评价内容')
    return
  }

  submitting.value = true
  try {
    // 上传图片
    const imagePaths = []
    for (const file of fileList.value) {
      const formData = new FormData()
      formData.append('file', file.raw)
      const uploadRes = await uploadApi.uploadBlogImage(formData)
      if (uploadRes.success && uploadRes.data) {
        imagePaths.push(uploadRes.data)
      }
    }

    const reviewData = {
      shopId: props.shopId,
      score: reviewForm.score,
      content: reviewForm.content,
      images: imagePaths.join(',')
    }

    const res = await shopReviewApi.addReview(reviewData)
    if (res.success) {
      ElMessage.success('评价提交成功!')
      resetReviewForm()
      loadReviews()
      loadAISummary() // 刷新AI总结
      emit('review-added') // 通知父组件刷新店铺信息
    }
  } catch (error) {
    console.error('提交评价失败:', error)
    ElMessage.error('提交评价失败')
  } finally {
    submitting.value = false
  }
}

// 加载评价列表
const loadReviews = async () => {
  loading.value = true
  try {
    const res = await shopReviewApi.getReviewsByShopId(props.shopId, currentPage.value)
    if (res.success && res.data) {
      reviews.value = res.data
      // 使用后端返回的 total（从 res.total 字段获取）
      if (res.total !== undefined && res.total !== null) {
        total.value = res.total
      }
    }
  } catch (error) {
    console.error('加载评价列表失败:', error)
    ElMessage.error('加载评价列表失败')
  } finally {
    loading.value = false
  }
}

// 切换点赞评价
const toggleLikeReview = async (review) => {
  if (!userStore.isLoggedIn()) {
    ElMessage.warning('请先登录')
    return
  }

  try {
    const res = await shopReviewApi.likeReview(review.id)
    if (res.success) {
      review.isLiked = !review.isLiked
      review.liked = review.isLiked ? (review.liked || 0) + 1 : Math.max(0, (review.liked || 0) - 1)
    }
  } catch (error) {
    console.error('点赞失败:', error)
  }
}

// 切换评论显示
const toggleComment = async (review) => {
  if (!showComments[review.id]) {
    showComments[review.id] = true
    commentForms[review.id] = ''
    await loadComments(review.id)
  } else {
    showComments[review.id] = false
  }
}

// 加载评论
const loadComments = async (reviewId) => {
  commentsLoading[reviewId] = true
  try {
    const res = await shopReviewCommentApi.getCommentsByReviewId(reviewId)
    if (res.success && res.data) {
      comments[reviewId] = res.data
    }
  } catch (error) {
    console.error('加载评论失败:', error)
  } finally {
    commentsLoading[reviewId] = false
  }
}

// 提交评论
const submitComment = async (review) => {
  const content = commentForms[review.id]
  if (!content || !content.trim()) {
    ElMessage.warning('请输入评论内容')
    return
  }

  if (!userStore.isLoggedIn()) {
    ElMessage.warning('请先登录')
    return
  }

  commentSubmitting[review.id] = true
  try {
    const commentData = {
      reviewId: review.id,
      content: content.trim(),
      parentId: 0
    }

    const res = await shopReviewCommentApi.addComment(commentData)
    if (res.success) {
      ElMessage.success('评论发表成功!')
      commentForms[review.id] = ''
      await loadComments(review.id)
      review.commentCount = (review.commentCount || 0) + 1
    }
  } catch (error) {
    console.error('发表评论失败:', error)
    ElMessage.error('发表评论失败')
  } finally {
    commentSubmitting[review.id] = false
  }
}

// 切换点赞评论
const toggleLikeComment = async (comment) => {
  if (!userStore.isLoggedIn()) {
    ElMessage.warning('请先登录')
    return
  }

  try {
    const res = await shopReviewCommentApi.likeComment(comment.id)
    if (res.success) {
      comment.isLiked = !comment.isLiked
      comment.liked = comment.isLiked ? (comment.liked || 0) + 1 : Math.max(0, (comment.liked || 0) - 1)
    }
  } catch (error) {
    console.error('点赞失败:', error)
  }
}

// 加载AI总结（仅通过后端接口，使用后端缓存与AI能力）
const loadAISummary = async () => {
  aiLoading.value = true
  try {
    const res = await aiApi.getShopReviewSummary(props.shopId)
    if (res.success && res.data) {
      aiSummary.value = res.data
    } else {
      aiSummary.value = 'AI总结生成失败，请稍后重试'
    }
  } catch (error) {
    console.error('加载AI总结失败:', error)
    aiSummary.value = 'AI总结生成失败，请稍后重试'
  } finally {
    aiLoading.value = false
  }
}

// 切换 AI 助手显示与否
const toggleAI = () => {
  aiEnabled.value = !aiEnabled.value
  if (aiEnabled.value && !aiSummary.value && !aiLoading.value) {
    loadAISummary()
  }
}

// 查看用户资料
const viewUserProfile = (userId) => {
  router.push(`/user/${userId}`)
}

// 将完整的AI总结按段落拆分为表格行数据
const aiSummaryHeader = computed(() => {
  const text = aiSummary.value
  if (!text) return ''
  // 提取 > 开头的前言行作为头部
  const lines = text.split('\n')
  if (lines[0] && lines[0].startsWith('>')) {
    return lines[0].replace(/^>\s*/, '').trim()
  }
  return ''
})

const aiTableData = computed(() => {
  const text = aiSummary.value
  if (!text) return []

  // 跳过前言头部行
  const lines = text.split('\n')
  const startIdx = lines[0] && lines[0].startsWith('>') ? 1 : 0
  const remainingText = lines.slice(startIdx).join('\n')

  const sections = []
  let currentTitle = ''
  let currentLines = []

  const flush = () => {
    if (!currentTitle) return
    const content = currentLines.join('\n').trim()
    if (content) {
      sections.push({ title: currentTitle, content })
    }
    currentTitle = ''
    currentLines = []
  }

  for (const line of remainingText.split('\n')) {
    if (line.startsWith('## ')) {
      flush()
      currentTitle = line.replace(/^##\s+/, '').trim()
    } else {
      currentLines.push(line)
    }
  }
  flush()

  const labelMap = {
    '📊 整体评分趋势': '整体评分趋势',
    '👀 用户主要关注点': '用户主要关注点',
    '✨ 优点': '优点',
    '⚠️ 不足': '不足',
    '💡 建议': '建议'
  }

  return sections.map(sec => {
    const rawTitle = sec.title || ''
    const label =
      labelMap[rawTitle] ||
      rawTitle.replace(/^[📊👀✨⚠️💡]\s*/, '').trim() ||
      '其他'
    return {
      label,
      content: sec.content || '暂无相关内容'
    }
  })
})

// 格式化AI总结内容（将Markdown转换为HTML）
const formatAISummary = (text) => {
  if (!text) return ''
  
  // 转义HTML特殊字符
  let html = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
  
  // 处理标题
  html = html.replace(/^##\s+(.+)$/gm, '<h3 class="ai-section-title">$1</h3>')
  html = html.replace(/^###\s+(.+)$/gm, '<h4 class="ai-section-subtitle">$1</h4>')
  
  // 处理加粗
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  
  // 处理列表项
  html = html.replace(/^-\s+(.+)$/gm, '<li class="ai-list-item">$1</li>')
  // 将连续的列表项包裹在ul中
  html = html.replace(/(<li class="ai-list-item">.*?<\/li>\n?)+/g, (match) => {
    return '<ul class="ai-list">' + match + '</ul>'
  })
  
  // 处理换行
  html = html.replace(/\n\n/g, '</p><p class="ai-paragraph">')
  html = html.replace(/\n/g, '<br>')
  
  // 包裹段落
  if (!html.startsWith('<h') && !html.startsWith('<ul')) {
    html = '<p class="ai-paragraph">' + html + '</p>'
  }
  
  // 清理多余的段落标签
  html = html.replace(/<p class="ai-paragraph"><\/p>/g, '')
  html = html.replace(/<p class="ai-paragraph">(<h[34])/g, '$1')
  html = html.replace(/(<\/h[34]>)<\/p>/g, '$1')
  html = html.replace(/<p class="ai-paragraph">(<ul)/g, '$1')
  html = html.replace(/(<\/ul>)<\/p>/g, '$1')
  
  return html
}

// （已废弃）前端直连 DeepSeek 的逻辑已移除，统一通过后端 AI 接口处理和缓存

onMounted(() => {
  loadReviews()
})
</script>

<style scoped lang="scss">
.shop-review {
  .ai-toggle-bar {
    margin-bottom: 8px;
    text-align: right;
  }

  .ai-summary-card {
    margin-bottom: 16px;
    border-radius: 8px;
    border: 1px solid #ebeef5;
    box-shadow: none;

    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;

      .left {
        display: flex;
        align-items: center;
        gap: 6px;

        span {
          font-weight: 600;
          font-size: 15px;
          color: #303133;
        }
      }
    }

    .ai-summary-content {
      padding-top: 4px;

      .ai-summary-header {
        margin-bottom: 12px;
        padding: 10px 14px;
        background: #f0f9eb;
        border: 1px solid #e1f3d8;
        border-radius: 4px;
        font-size: 14px;
        color: #606266;
        line-height: 1.6;
      }

      .ai-summary-table {
        width: 100%;

        :deep(.el-table__cell) {
          vertical-align: top;
        }
      }

      .ai-cell-content {
        line-height: 1.6;
      }

      .ai-section-title {
        margin: 0 0 6px 0;
        font-size: 14px;
        font-weight: 600;
        color: #303133;
        border-bottom: 1px solid #ebeef5;
        padding-bottom: 4px;
      }

      .ai-section-subtitle {
        margin: 6px 0 4px 0;
        font-size: 13px;
        font-weight: 600;
        color: #303133;
      }

      .ai-paragraph {
        margin: 4px 0;
        color: #606266;
      }

      .ai-list {
        margin: 4px 0;
        padding-left: 18px;

        .ai-list-item {
          margin: 2px 0;
        }
      }
    }
  }

  .add-review-card {
    .card-header {
      font-weight: bold;
      font-size: 16px;
    }
  }

  .reviews-list {
    .review-card {
      .review-header {
        margin-bottom: 12px;

        .user-info {
          display: flex;
          align-items: center;
          gap: 12px;

          .user-details {
            flex: 1;

            .user-name {
              font-weight: 600;
              margin-bottom: 4px;
            }

            .review-meta {
              display: flex;
              align-items: center;
              gap: 12px;

              .review-time {
                font-size: 12px;
                color: #909399;
              }
            }
          }
        }
      }

      .review-content {
        margin-bottom: 12px;

        p {
          margin: 0 0 8px 0;
          line-height: 1.6;
        }

        .review-images {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
      }

      .review-actions {
        display: flex;
        gap: 16px;
        padding-top: 12px;
        border-top: 1px solid #f0f0f0;

        .liked {
          color: #f56c6c;
        }
      }

      .comments-section {
        margin-top: 16px;
        padding-top: 16px;
        border-top: 1px solid #f0f0f0;

        .add-comment {
          margin-bottom: 16px;
        }

        .comments-list {
          .comment-item {
            display: flex;
            gap: 12px;
            margin-bottom: 16px;

            .comment-content {
              flex: 1;

              .comment-header {
                display: flex;
                align-items: center;
                gap: 8px;
                margin-bottom: 4px;

                .comment-user {
                  font-weight: 600;
                  font-size: 14px;
                }

                .comment-time {
                  font-size: 12px;
                  color: #909399;
                }
              }

              .comment-text {
                margin-bottom: 4px;
                line-height: 1.5;
              }

              .comment-actions {
                .liked {
                  color: #f56c6c;
                }
              }
            }
          }
        }
      }
    }
  }

  .empty-reviews {
    text-align: center;
    padding: 40px 0;
  }
}
</style>

