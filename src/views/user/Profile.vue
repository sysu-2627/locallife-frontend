<template>
  <div class="profile">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card>
          <div class="user-info-card">
            <div class="avatar-container">
              <el-avatar :size="100" :src="avatarUrl">
                <el-icon><User /></el-icon>
              </el-avatar>
              <el-upload
                class="avatar-uploader"
                :show-file-list="false"
                :before-upload="beforeAvatarUpload"
                :http-request="handleUpload"
              >
                <el-button type="primary" size="small" :loading="uploading">
                  <el-icon><Upload /></el-icon>
                  上传头像
                </el-button>
              </el-upload>
            </div>
            <h3>{{ userStore.userInfo?.nickName || '未设置昵称' }}</h3>
            <p class="user-id">ID: {{ userStore.userInfo?.id }}</p>
            <div class="follow-stats">
              <div class="stat-item" @click="showFollowList = true">
                <div class="stat-value">{{ followCount }}</div>
                <div class="stat-label">关注</div>
              </div>
              <div class="stat-item" @click="showFansList = true">
                <div class="stat-value">{{ fansCount }}</div>
                <div class="stat-label">粉丝</div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="18">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>我的信息</span>
            </div>
          </template>
          <div class="profile-content">
            <el-descriptions :column="2" border>
              <el-descriptions-item label="用户ID">
                {{ userStore.userInfo?.id || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="昵称">
                <div class="nickname-item">
                  <span>{{ userStore.userInfo?.nickName || '-' }}</span>
                  <el-button type="text" size="small" @click="openEditNicknameDialog">
                    <el-icon><Edit /></el-icon>
                    修改
                  </el-button>
                </div>
              </el-descriptions-item>
              <el-descriptions-item label="个性签名" :span="2">
                <div class="nickname-item">
                  <span>{{ userStore.userInfo?.signature || defaultSignature }}</span>
                  <el-button type="text" size="small" @click="openEditSignatureDialog">
                    <el-icon><Edit /></el-icon>
                    修改
                  </el-button>
                </div>
              </el-descriptions-item>
              <el-descriptions-item label="关注数">
                {{ followCount }}
              </el-descriptions-item>
              <el-descriptions-item label="粉丝数">
                {{ fansCount }}
              </el-descriptions-item>
              <el-descriptions-item label="头像" :span="2">
                <el-image
                  v-if="userStore.userInfo?.icon"
                  :src="getImageUrl(userStore.userInfo.icon)"
                  style="width: 80px; height: 80px; border-radius: 4px"
                  fit="cover"
                />
                <span v-else>-</span>
              </el-descriptions-item>
              <el-descriptions-item label="操作" :span="2">
                <el-button type="primary" @click="openChangePasswordDialog">
                  修改密码
                </el-button>
              </el-descriptions-item>
            </el-descriptions>
          </div>
        </el-card>

        <!-- 关注列表卡片 -->
        <el-card style="margin-top: 20px">
          <template #header>
            <div class="card-header">
              <span>我的关注</span>
              <el-button type="text" size="small" @click="loadFollowList">刷新</el-button>
            </div>
          </template>
          <div class="follow-list" v-loading="followListLoading">
            <el-empty v-if="!followListLoading && followList.length === 0" description="暂无关注" />
            <div v-else class="user-list">
              <div
                v-for="user in followList"
                :key="user.id"
                class="user-item"
                @click="$router.push(`/user/${user.id}`)"
              >
                <el-avatar :size="50" :src="getImageUrl(user.icon)">
                  <el-icon><User /></el-icon>
                </el-avatar>
                <div class="user-info">
                  <div class="user-name">{{ user.nickName || '未设置昵称' }}</div>
                  <div class="user-id">ID: {{ user.id }}</div>
                </div>
              </div>
            </div>
          </div>
        </el-card>

        <!-- 粉丝列表卡片 -->
        <el-card style="margin-top: 20px">
          <template #header>
            <div class="card-header">
              <span>我的粉丝</span>
              <el-button type="text" size="small" @click="loadFansList">刷新</el-button>
            </div>
          </template>
          <div class="fans-list" v-loading="fansListLoading">
            <el-empty v-if="!fansListLoading && fansList.length === 0" description="暂无粉丝" />
            <div v-else class="user-list">
              <div
                v-for="user in fansList"
                :key="user.id"
                class="user-item"
                @click="$router.push(`/user/${user.id}`)"
              >
                <el-avatar :size="50" :src="getImageUrl(user.icon)">
                  <el-icon><User /></el-icon>
                </el-avatar>
                <div class="user-info">
                  <div class="user-name">{{ user.nickName || '未设置昵称' }}</div>
                  <div class="user-id">ID: {{ user.id }}</div>
                </div>
              </div>
            </div>
          </div>
        </el-card>

        <!-- 修改昵称对话框 -->
        <el-dialog v-model="showEditNicknameDialog" title="修改昵称" width="400px">
          <el-form :model="nicknameForm" :rules="nicknameRules" ref="nicknameFormRef" label-width="80px">
            <el-form-item label="新昵称" prop="nickName">
              <el-input v-model="nicknameForm.nickName" placeholder="请输入新昵称" maxlength="20" show-word-limit />
            </el-form-item>
          </el-form>
          <template #footer>
            <el-button @click="showEditNicknameDialog = false">取消</el-button>
            <el-button type="primary" @click="handleUpdateNickname" :loading="nicknameLoading">确定</el-button>
          </template>
        </el-dialog>

        <!-- 修改签名对话框 -->
        <el-dialog v-model="showEditSignatureDialog" title="修改个性签名" width="400px">
          <el-form :model="signatureForm" :rules="signatureRules" ref="signatureFormRef" label-width="80px">
            <el-form-item label="个性签名" prop="signature">
              <el-input
                v-model="signatureForm.signature"
                type="textarea"
                :rows="3"
                placeholder="请输入个性签名"
                maxlength="100"
                show-word-limit
              />
            </el-form-item>
          </el-form>
          <template #footer>
            <el-button @click="showEditSignatureDialog = false">取消</el-button>
            <el-button type="primary" @click="handleUpdateSignature" :loading="signatureLoading">确定</el-button>
          </template>
        </el-dialog>

        <!-- 修改密码对话框 -->
        <el-dialog v-model="showChangePasswordDialog" title="修改密码" width="400px">
          <el-form :model="passwordForm" :rules="passwordRules" ref="passwordFormRef" label-width="100px">
            <el-form-item label="手机号">
              <el-input :value="userStore.userInfo?.phone || ''" disabled />
            </el-form-item>
            <el-form-item label="验证码" prop="code">
              <div class="code-input">
                <el-input v-model="passwordForm.code" placeholder="请输入验证码" maxlength="6" />
                <el-button
                  :disabled="passwordCodeDisabled"
                  @click="sendPasswordCode"
                  :loading="passwordCodeLoading"
                >
                  {{ passwordCodeText }}
                </el-button>
              </div>
            </el-form-item>
            <el-form-item label="原密码" prop="oldPassword">
              <el-input
                v-model="passwordForm.oldPassword"
                type="password"
                placeholder="请输入原密码（如未设置过密码可留空）"
                show-password
              />
            </el-form-item>
            <el-form-item label="新密码" prop="newPassword">
              <el-input
                v-model="passwordForm.newPassword"
                type="password"
                placeholder="请输入新密码（至少6位）"
                show-password
              />
            </el-form-item>
            <el-form-item label="确认密码" prop="confirmPassword">
              <el-input
                v-model="passwordForm.confirmPassword"
                type="password"
                placeholder="请再次输入新密码"
                show-password
              />
            </el-form-item>
          </el-form>
          <template #footer>
            <el-button @click="showChangePasswordDialog = false">取消</el-button>
            <el-button type="primary" @click="handleUpdatePassword" :loading="passwordLoading">确定</el-button>
          </template>
        </el-dialog>

        <el-card style="margin-top: 20px">
          <template #header>
            <div class="card-header">
              <span>签到功能</span>
            </div>
          </template>
          <div class="sign-content">
            <el-space direction="vertical" size="large" style="width: 100%">
              <div class="sign-stats">
                <el-descriptions :column="2" border>
                  <el-descriptions-item label="本月签到次数">
                    {{ signMonthCount }}
                  </el-descriptions-item>
                  <el-descriptions-item label="连续签到次数">
                    {{ signContinuousCount }}
                  </el-descriptions-item>
                </el-descriptions>
              </div>
              
              <el-button
                type="primary"
                @click="handleSign"
                :loading="signLoading"
                :disabled="isSignedToday"
                size="large"
                style="width: 100%"
              >
                {{ isSignedToday ? '今日已签到' : '每日签到' }}
              </el-button>

              <div class="sign-calendar">
                <h4>{{ currentMonth }}</h4>
                <div class="calendar-grid">
                  <div class="calendar-weekday" v-for="day in weekdays" :key="day">
                    {{ day }}
                  </div>
                  <div
                    v-for="(day, index) in calendarDays"
                    :key="index"
                    class="calendar-day"
                    :class="getDayClass(day)"
                  >
                    <span v-if="day">{{ day }}</span>
                  </div>
                </div>
                <div class="calendar-legend">
                  <div class="legend-item">
                    <span class="legend-box today"></span>
                    <span>今天</span>
                  </div>
                  <div class="legend-item">
                    <span class="legend-box signed"></span>
                    <span>已签到</span>
                  </div>
                  <div class="legend-item">
                    <span class="legend-box unsigned"></span>
                    <span>未签到</span>
                  </div>
                </div>
              </div>
            </el-space>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { User, Upload, Edit } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { userApi } from '@/api/user'
import { uploadApi } from '@/api/upload'
import { followApi } from '@/api/follow'

const userStore = useUserStore()
const signLoading = ref(false)
const signMonthCount = ref(0)
const signContinuousCount = ref(0)
const uploading = ref(false)
const signedDays = ref(new Set()) // 已签到的日期集合
const currentDate = ref(new Date())

// 关注和粉丝相关
const followCount = ref(0)
const fansCount = ref(0)
const followList = ref([])
const fansList = ref([])
const followListLoading = ref(false)
const fansListLoading = ref(false)
const showFollowList = ref(false)
const showFansList = ref(false)
const defaultSignature = '这个家伙很懒，什么都没有留下'

// 修改昵称相关
const showEditNicknameDialog = ref(false)
const nicknameFormRef = ref(null)
const nicknameLoading = ref(false)
const nicknameForm = ref({
  nickName: ''
})

const nicknameRules = {
  nickName: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 1, max: 20, message: '昵称长度在1到20个字符之间', trigger: 'blur' }
  ]
}

// 修改签名相关
const showEditSignatureDialog = ref(false)
const signatureFormRef = ref(null)
const signatureLoading = ref(false)
const signatureForm = ref({
  signature: ''
})

const signatureRules = {
  signature: [
    { required: true, message: '请输入个性签名', trigger: 'blur' },
    { max: 100, message: '长度不能超过100个字符', trigger: 'blur' }
  ]
}

// 修改密码相关
const showChangePasswordDialog = ref(false)
const passwordFormRef = ref(null)
const passwordLoading = ref(false)
const passwordCodeLoading = ref(false)
const passwordCodeDisabled = ref(false)
const passwordCodeText = ref('发送验证码')
const hasPassword = ref(false) // 用户是否已设置密码

const passwordForm = ref({
  code: '',
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 密码验证规则（动态）
const getPasswordRules = () => {
  return {
    code: [
      { required: true, message: '请输入验证码', trigger: 'blur' }
    ],
    oldPassword: [
      // 原密码不是必填，如果用户未设置过密码可以留空
      // 后端会判断是否需要原密码
    ],
    newPassword: [
      { required: true, message: '请输入新密码', trigger: 'blur' },
      { min: 6, message: '密码长度不能少于6位', trigger: 'blur' },
      { validator: (rule, value, callback) => {
          if (value && passwordForm.value.oldPassword && value === passwordForm.value.oldPassword) {
            callback(new Error('新密码不能与原密码相同'))
          } else {
            callback()
          }
        }, trigger: 'blur' }
    ],
    confirmPassword: [
      { required: true, message: '请再次输入新密码', trigger: 'blur' },
      { validator: (rule, value, callback) => {
          if (value !== passwordForm.value.newPassword) {
            callback(new Error('两次输入的密码不一致'))
          } else {
            callback()
          }
        }, trigger: 'blur' }
    ]
  }
}

const passwordRules = getPasswordRules()

const weekdays = ['日', '一', '二', '三', '四', '五', '六']

// 计算当前月份字符串
const currentMonth = computed(() => {
  const year = currentDate.value.getFullYear()
  const month = currentDate.value.getMonth() + 1
  return `${year}年${month}月`
})

// 计算头像 URL
const avatarUrl = computed(() => {
  if (userStore.userInfo?.icon) {
    return getImageUrl(userStore.userInfo.icon)
  }
  return ''
})

// 自定义上传方法
const handleUpload = async (options) => {
  const file = options.file
  uploading.value = true
  try {
    // 上传用户头像，指定 type=avatar 和 userId
    const userId = userStore.userInfo?.id
    if (!userId) {
      ElMessage.error('用户信息不存在，请重新登录')
      return
    }
    
    // 使用 FormData 上传，包含 type 和 userId 参数
    const formData = new FormData()
    formData.append('file', file)
    formData.append('type', 'avatar')
    formData.append('userId', userId.toString())
    
    const res = await uploadApi.uploadBlogImage(formData)
    if (res.success && res.data) {
      const iconPath = res.data
      // 更新用户头像
      const updateRes = await userApi.updateIcon(iconPath)
      if (updateRes.success) {
        ElMessage.success('头像上传成功!')
        // 刷新用户信息
        await userStore.getCurrentUser()
      }
    }
  } catch (error) {
    console.error('上传头像失败:', error)
    ElMessage.error('上传头像失败')
  } finally {
    uploading.value = false
  }
}

// 判断今天是否已签到
const isSignedToday = computed(() => {
  const today = new Date().getDate()
  return signedDays.value.has(today)
})

// 生成日历天数数组
const calendarDays = computed(() => {
  const year = currentDate.value.getFullYear()
  const month = currentDate.value.getMonth()
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const firstDayWeek = firstDay.getDay()
  const daysInMonth = lastDay.getDate()
  
  const days = []
  // 填充月初空白
  for (let i = 0; i < firstDayWeek; i++) {
    days.push(null)
  }
  // 填充日期
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i)
  }
  return days
})

// 获取图片完整 URL
const getImageUrl = (path) => {
  if (!path) return ''
  // 如果是完整 URL，直接返回
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path
  }
  // 如果路径以 /imgs 开头，直接使用
  if (path.startsWith('/imgs/')) {
    return `http://localhost:8080${path}`
  }
  // 如果路径以 /blogs 开头（兼容旧格式），转换为 /imgs/blogs
  if (path.startsWith('/blogs/')) {
    return `http://localhost:8080/imgs${path}`
  }
  // 如果路径以 / 开头，直接拼接后端地址
  if (path.startsWith('/')) {
    return `http://localhost:8080${path}`
  }
  // 否则拼接后端地址和 /imgs 前缀
  return `http://localhost:8080/imgs/${path}`
}

// 获取日期样式类
const getDayClass = (day) => {
  if (!day) return ''
  
  const today = new Date().getDate()
  const isToday = day === today
  const isSigned = signedDays.value.has(day)
  const isPast = day < today
  
  return {
    'day-today': isToday,
    'day-signed': isSigned && !isToday,
    'day-unsigned': !isSigned && isPast && !isToday,
    'day-future': day > today
  }
}

// 上传前验证
const beforeAvatarUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB!')
    return false
  }
  return true
}

// 获取签到统计
const loadSignStats = async () => {
  try {
    const [monthRes, continuousRes] = await Promise.all([
      userApi.getSignMonthCount(),
      userApi.getSignMonthContinuousCount()
    ])
    
    if (monthRes.success && monthRes.data !== null) {
      signMonthCount.value = monthRes.data
    }
    if (continuousRes.success && continuousRes.data !== null) {
      signContinuousCount.value = continuousRes.data
    }
    
    // 根据签到次数，模拟已签到日期（实际应该从后端获取）
    // 这里简化处理：假设连续签到的日期都已签到
    const today = new Date().getDate()
    const signedSet = new Set()
    // 从今天往前推连续签到的天数
    if (signContinuousCount.value > 0) {
      for (let i = 0; i < signContinuousCount.value && (today - i) > 0; i++) {
        signedSet.add(today - i)
      }
    }
    // 如果还有其他签到（非连续的），随机分布（这里简化处理）
    const remaining = signMonthCount.value - signContinuousCount.value
    if (remaining > 0) {
      // 简单处理：在月初随机分布剩余的签到
      for (let i = 1; i <= Math.min(remaining, today - signContinuousCount.value); i++) {
        const day = i
        if (!signedSet.has(day)) {
          signedSet.add(day)
        }
      }
    }
    signedDays.value = signedSet
  } catch (error) {
    console.error('获取签到统计失败:', error)
  }
}

// 发送修改密码验证码
const sendPasswordCode = async () => {
  let phone = userStore.userInfo?.phone
  
  // 如果 userInfo 中没有 phone，从后端获取完整用户信息
  if (!phone && userStore.userInfo?.id) {
    try {
      const userRes = await userApi.getUserById(userStore.userInfo.id)
      if (userRes.success && userRes.data) {
        // 更新 userInfo
        userStore.userInfo.phone = userRes.data.phone
        phone = userRes.data.phone
      }
    } catch (error) {
      console.error('获取用户信息失败:', error)
    }
  }
  
  if (!phone) {
    ElMessage.error('无法获取手机号，请重新登录')
    return
  }

  try {
    passwordCodeLoading.value = true
    const res = await userApi.sendCode(phone)
    if (res.success) {
      ElMessage.success('验证码已发送')
      // 倒计时
      let count = 60
      passwordCodeDisabled.value = true
      const timer = setInterval(() => {
        count--
        passwordCodeText.value = `${count}秒后重新发送`
        if (count <= 0) {
          clearInterval(timer)
          passwordCodeDisabled.value = false
          passwordCodeText.value = '发送验证码'
        }
      }, 1000)
    }
  } catch (error) {
    console.error('发送验证码失败:', error)
    ElMessage.error('发送验证码失败，请稍后重试')
  } finally {
    passwordCodeLoading.value = false
  }
}

// 打开修改密码对话框
const openChangePasswordDialog = async () => {
  showChangePasswordDialog.value = true
  // 重置表单
  passwordForm.value = {
    code: '',
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  }
  // 检查用户是否已设置密码（通过查询用户信息）
  // 这里简化处理，假设如果用户有密码，hasPassword 为 true
  // 实际应该通过接口查询
  hasPassword.value = true // 默认认为已设置密码，如果未设置，后端会提示
}

// 修改昵称
const handleUpdateNickname = async () => {
  if (!nicknameFormRef.value) return
  
  await nicknameFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        nicknameLoading.value = true
        const res = await userApi.updateNickName(nicknameForm.value.nickName)
        if (res.success) {
          ElMessage.success('昵称修改成功!')
          showEditNicknameDialog.value = false
          // 刷新用户信息
          await userStore.getCurrentUser()
        }
      } catch (error) {
        console.error('修改昵称失败:', error)
      } finally {
        nicknameLoading.value = false
      }
    }
  })
}

// 修改签名
const handleUpdateSignature = async () => {
  if (!signatureFormRef.value) return
  await signatureFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        signatureLoading.value = true
        const res = await userApi.updateSignature(signatureForm.value.signature)
        if (res.success) {
          ElMessage.success('签名修改成功!')
          showEditSignatureDialog.value = false
          await userStore.getCurrentUser()
        }
      } catch (error) {
        console.error('修改签名失败:', error)
      } finally {
        signatureLoading.value = false
      }
    }
  })
}

const openEditSignatureDialog = () => {
  signatureForm.value.signature = userStore.userInfo?.signature || ''
  showEditSignatureDialog.value = true
}

// 修改密码
const handleUpdatePassword = async () => {
  if (!passwordFormRef.value) return
  
  await passwordFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        passwordLoading.value = true
        const res = await userApi.updatePassword(
          passwordForm.value.oldPassword || undefined,
          passwordForm.value.newPassword,
          passwordForm.value.code
        )
        if (res.success) {
          ElMessage.success('密码修改成功!')
          showChangePasswordDialog.value = false
          // 重置表单
          passwordForm.value = {
            code: '',
            oldPassword: '',
            newPassword: '',
            confirmPassword: ''
          }
        }
      } catch (error) {
        console.error('修改密码失败:', error)
      } finally {
        passwordLoading.value = false
      }
    }
  })
}

// 打开修改昵称对话框
const openEditNicknameDialog = () => {
  showEditNicknameDialog.value = true
  nicknameForm.value.nickName = userStore.userInfo?.nickName || ''
}

// 签到
const handleSign = async () => {
  if (isSignedToday.value) {
    ElMessage.warning('今日已签到')
    return
  }
  
  try {
    signLoading.value = true
    const res = await userApi.sign()
    if (res.success) {
      ElMessage.success('签到成功！')
      // 刷新签到统计
      await loadSignStats()
    }
  } catch (error) {
    console.error('签到失败:', error)
  } finally {
    signLoading.value = false
  }
}

// 加载关注数和粉丝数
const loadFollowStats = async () => {
  if (!userStore.userInfo?.id) return
  try {
    const [followRes, fansRes] = await Promise.all([
      followApi.getFollowCount(userStore.userInfo.id),
      followApi.getFansCount(userStore.userInfo.id)
    ])
    if (followRes.success && followRes.data !== null) {
      followCount.value = followRes.data
    }
    if (fansRes.success && fansRes.data !== null) {
      fansCount.value = fansRes.data
    }
  } catch (error) {
    console.error('加载关注统计失败:', error)
  }
}

// 加载关注列表
const loadFollowList = async () => {
  if (!userStore.userInfo?.id) return
  followListLoading.value = true
  try {
    const res = await followApi.getFollowList(userStore.userInfo.id)
    if (res.success && res.data) {
      followList.value = res.data
    }
  } catch (error) {
    console.error('加载关注列表失败:', error)
    ElMessage.error('加载关注列表失败')
  } finally {
    followListLoading.value = false
  }
}

// 加载粉丝列表
const loadFansList = async () => {
  if (!userStore.userInfo?.id) return
  fansListLoading.value = true
  try {
    const res = await followApi.getFansList(userStore.userInfo.id)
    if (res.success && res.data) {
      fansList.value = res.data
    }
  } catch (error) {
    console.error('加载粉丝列表失败:', error)
    ElMessage.error('加载粉丝列表失败')
  } finally {
    fansListLoading.value = false
  }
}

onMounted(() => {
  loadSignStats()
  loadFollowStats()
  loadFollowList()
  loadFansList()
})
</script>

<style scoped lang="scss">
.profile {
  .card-header {
    font-weight: bold;
    font-size: 16px;
  }

  .user-info-card {
    text-align: center;
    padding: 20px 0;

    .avatar-container {
      position: relative;
      display: inline-block;
      margin-bottom: 16px;

      .avatar-uploader {
        position: absolute;
        bottom: 0;
        right: 0;
        transform: translate(50%, 50%);
      }
    }

    h3 {
      margin: 16px 0 8px;
      font-size: 18px;
    }

    .user-id {
      color: #909399;
      font-size: 14px;
      margin: 0;
    }
  }

  .user-list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 16px;

    .user-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px;
      border: 1px solid #f0f0f0;
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.3s;

      &:hover {
        border-color: #409eff;
        background-color: #f5f7fa;
      }

      .user-info {
        flex: 1;

        .user-name {
          font-weight: 600;
          margin-bottom: 4px;
        }

        .user-id {
          font-size: 12px;
          color: #909399;
        }
      }
    }
  }

  .profile-content,
  .sign-content {
    padding: 20px 0;
  }

  .nickname-item {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .code-input {
    display: flex;
    gap: 10px;

    .el-input {
      flex: 1;
    }
  }

  .sign-stats {
    margin-bottom: 20px;
  }

  .sign-calendar {
    margin-top: 20px;

    h4 {
      margin: 0 0 16px;
      text-align: center;
      font-size: 16px;
      color: #303133;
    }

    .calendar-grid {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 8px;
      margin-bottom: 16px;

      .calendar-weekday {
        text-align: center;
        font-weight: bold;
        color: #909399;
        padding: 8px 0;
        font-size: 14px;
      }

      .calendar-day {
        aspect-ratio: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 4px;
        font-size: 14px;
        cursor: default;
        transition: all 0.3s;

        &.day-today {
          background-color: #409eff;
          color: #fff;
          font-weight: bold;
        }

        &.day-signed {
          background-color: #67c23a;
          color: #fff;
        }

        &.day-unsigned {
          background-color: #f5f7fa;
          color: #c0c4cc;
        }

        &.day-future {
          background-color: #fff;
          color: #909399;
        }
      }
    }

    .calendar-legend {
      display: flex;
      justify-content: center;
      gap: 24px;
      margin-top: 16px;

      .legend-item {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 14px;
        color: #606266;

        .legend-box {
          width: 20px;
          height: 20px;
          border-radius: 4px;
          display: inline-block;

          &.today {
            background-color: #409eff;
          }

          &.signed {
            background-color: #67c23a;
          }

          &.unsigned {
            background-color: #f5f7fa;
            border: 1px solid #e4e7ed;
          }
        }
      }
    }
  }
}
</style>
