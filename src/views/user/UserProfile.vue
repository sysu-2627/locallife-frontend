<template>
  <div class="user-profile">
    <el-card v-loading="loading">
      <template #header>
        <div class="card-header">
          <span>用户主页</span>
        </div>
      </template>
      <div class="profile-content" v-if="userInfo">
        <el-row :gutter="20">
          <el-col :span="6">
            <div class="user-avatar">
              <el-avatar :size="100" :src="getImageUrl(userInfo.icon)">
                <el-icon><User /></el-icon>
              </el-avatar>
              <h3>{{ userInfo.nickName || '未设置昵称' }}</h3>
              <p class="signature">签名：{{ userInfo.signature || defaultSignature }}</p>
              <el-button
                v-if="!isCurrentUser"
                type="primary"
                :loading="followLoading"
                @click="handleFollow"
                style="margin-top: 16px"
              >
                {{ isFollowing ? '已关注' : '关注' }}
              </el-button>
            </div>
          </el-col>
          <el-col :span="18">
            <el-descriptions :column="2" border>
              <el-descriptions-item label="用户ID">
                {{ userInfo.id }}
              </el-descriptions-item>
              <el-descriptions-item label="昵称">
                {{ userInfo.nickName || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="头像" :span="2">
                <el-image
                  v-if="userInfo.icon"
                  :src="getImageUrl(userInfo.icon)"
                  style="width: 80px; height: 80px; border-radius: 4px"
                  fit="cover"
                />
                <span v-else>-</span>
              </el-descriptions-item>
            </el-descriptions>
          </el-col>
        </el-row>
      </div>
      <el-empty v-else description="用户不存在" />
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User } from '@element-plus/icons-vue'
import { userApi } from '@/api/user'
import { followApi } from '@/api/follow'
import { useUserStore } from '@/stores/user'
import { getImageUrl } from '@/utils'

const route = useRoute()
const userId = route.params.id
const loading = ref(false)
const userInfo = ref(null)
const isFollowing = ref(false)
const followLoading = ref(false)
const userStore = useUserStore()
const defaultSignature = '这个家伙很懒，什么都没有留下'

const isCurrentUser = computed(() => {
  return userStore.userInfo?.id === Number(userId)
})

// 加载用户信息
const loadUserInfo = async () => {
  if (!userId) return
  
  try {
    loading.value = true
    const res = await userApi.getUserById(userId)
    if (res.success && res.data) {
      userInfo.value = res.data
      // 检查是否已关注
      if (userStore.isLoggedIn() && !isCurrentUser.value) {
        await checkFollowStatus()
      }
    }
  } catch (error) {
    console.error('加载用户信息失败:', error)
  } finally {
    loading.value = false
  }
}

// 检查关注状态
const checkFollowStatus = async () => {
  try {
    const res = await followApi.isFollow(Number(userId))
    if (res.success && res.data !== null) {
      isFollowing.value = res.data
    }
  } catch (error) {
    console.error('检查关注状态失败:', error)
  }
}

// 处理关注/取关
const handleFollow = async () => {
  if (!userStore.isLoggedIn()) {
    ElMessage.warning('请先登录')
    return
  }

  followLoading.value = true
  try {
    const res = await followApi.follow(Number(userId), !isFollowing.value)
    if (res.success) {
      isFollowing.value = !isFollowing.value
      ElMessage.success(isFollowing.value ? '关注成功' : '取消关注成功')
    }
  } catch (error) {
    console.error('关注操作失败:', error)
    ElMessage.error('操作失败')
  } finally {
    followLoading.value = false
  }
}

onMounted(() => {
  loadUserInfo()
})
</script>

<style scoped lang="scss">
.user-profile {
  .card-header {
    font-weight: bold;
    font-size: 16px;
  }

  .profile-content {
    padding: 20px 0;

    .user-avatar {
      text-align: center;
      padding: 20px 0;

      h3 {
        margin: 16px 0 0;
        font-size: 18px;
      }
    }
  }
}
</style>

