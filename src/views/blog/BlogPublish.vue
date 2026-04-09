<template>
  <div class="blog-publish">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>发布博客</span>
        </div>
      </template>
      <div class="publish-content">
        <el-form :model="form" :rules="rules" ref="formRef" label-width="90px">
          <el-form-item label="标题" prop="title">
            <el-input v-model="form.title" placeholder="请输入标题，建议 5-30 字" maxlength="50" show-word-limit />
          </el-form-item>

          <el-form-item label="探店店铺" prop="shopId">
            <el-input v-model="form.shopId" placeholder="可选，填写店铺ID（数字，如 101）" />
            <div class="tip">提示：填店铺数字ID，如 101（“湾仔小馆·海鲜”）</div>
          </el-form-item>

          <el-form-item label="内容" prop="content">
            <el-input
              v-model="form.content"
              type="textarea"
              :rows="6"
              placeholder="分享你的探店经历、感受或推荐..."
              maxlength="1000"
              show-word-limit
            />
          </el-form-item>

          <el-form-item label="图片">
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
            <el-dialog v-model="previewVisible" title="预览">
              <img :src="previewImage" style="width: 100%" />
            </el-dialog>
          </el-form-item>

          <el-form-item>
            <el-button type="primary" :loading="submitting" @click="handleSubmit">发布</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus, User } from '@element-plus/icons-vue'
import { blogApi } from '@/api/blog'
import { uploadApi } from '@/api/upload'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

const formRef = ref(null)
const form = ref({
  title: '',
  shopId: '',
  content: ''
})
const rules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  content: [{ required: true, message: '请输入内容', trigger: 'blur' }]
}

const fileList = ref([])
const previewVisible = ref(false)
const previewImage = ref('')
const submitting = ref(false)

const beforeUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt5M = file.size / 1024 / 1024 < 5
  if (!isImage) {
    ElMessage.error('只能上传图片文件')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过 5MB')
    return false
  }
  return false // 阻止自动上传
}

const handlePreview = (file) => {
  previewImage.value = file.url || URL.createObjectURL(file.raw)
  previewVisible.value = true
}
const handleRemove = () => {}

const handleSubmit = () => {
  if (!userStore.isLoggedIn()) {
    ElMessage.warning('请先登录再发布')
    router.push({ name: 'Login', query: { redirect: router.currentRoute.value.fullPath } })
    return
  }
  formRef.value.validate(async (valid) => {
    if (!valid) return
    submitting.value = true
    try {
      const imagePaths = []
      for (const file of fileList.value) {
        const fd = new FormData()
        fd.append('file', file.raw)
        const uploadRes = await uploadApi.uploadBlogImage(fd)
        if (uploadRes.success && uploadRes.data) {
          imagePaths.push(uploadRes.data)
        }
      }

      const payload = {
        title: form.value.title,
        content: form.value.content,
        shopId: form.value.shopId || null,
        images: imagePaths.join(',')
      }
      const res = await blogApi.saveBlog(payload)
      if (res.success) {
        ElMessage.success('发布成功')
        handleReset()
        router.push('/blog')
      }
    } catch (e) {
      console.error('发布失败', e)
      ElMessage.error('发布失败，请稍后重试')
    } finally {
      submitting.value = false
    }
  })
}

const handleReset = () => {
  form.value = { title: '', shopId: '', content: '' }
  fileList.value = []
}
</script>

<style scoped lang="scss">
.blog-publish {
  .card-header {
    font-weight: bold;
    font-size: 16px;
  }

  .publish-content {
    min-height: 200px;
  }
}
</style>

