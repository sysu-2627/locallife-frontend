<template>
  <div class="login-container">
    <el-card class="login-card">
      <template #header>
        <h2>登录</h2>
      </template>
      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="rules"
        label-width="80px"
      >
        <el-form-item label="手机号" prop="phone">
          <el-input
            v-model="loginForm.phone"
            placeholder="请输入手机号"
            maxlength="11"
          />
        </el-form-item>
        <el-form-item label="验证码" prop="code" v-if="loginType === 'code'">
          <div class="code-input">
            <el-input
              v-model="loginForm.code"
              placeholder="请输入验证码"
              maxlength="6"
            />
            <el-button
              :disabled="codeDisabled"
              @click="sendCode"
              :loading="codeLoading"
            >
              {{ codeText }}
            </el-button>
          </div>
        </el-form-item>
        <el-form-item label="密码" prop="password" v-if="loginType === 'password'">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            show-password
          />
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            @click="handleLogin"
            :loading="loading"
            style="width: 100%"
          >
            登录
          </el-button>
        </el-form-item>
        <el-form-item>
          <div class="login-switch">
            <el-link
              type="primary"
              @click="toggleLoginType"
            >
              {{ loginType === 'code' ? '使用密码登录' : '使用验证码登录' }}
            </el-link>
            <el-link
              type="primary"
              @click="$router.push('/register')"
            >
              还没有账号？去注册
            </el-link>
          </div>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { userApi } from '@/api/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const loginFormRef = ref(null)
const loading = ref(false)
const codeLoading = ref(false)
const codeDisabled = ref(false)
const codeText = ref('发送验证码')
const loginType = ref('code') // 'code' 或 'password'

const loginForm = reactive({
  phone: '',
  code: '',
  password: ''
})

const rules = {
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入验证码', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ]
}

// 切换登录方式
const toggleLoginType = () => {
  loginType.value = loginType.value === 'code' ? 'password' : 'code'
  loginForm.code = ''
  loginForm.password = ''
}

// 发送验证码
const sendCode = async () => {
  if (!loginForm.phone) {
    ElMessage.warning('请先输入手机号')
    return
  }
  
  if (!/^1[3-9]\d{9}$/.test(loginForm.phone)) {
    ElMessage.warning('请输入正确的手机号')
    return
  }

  try {
    codeLoading.value = true
    const res = await userApi.sendCode(loginForm.phone)
    if (res.success) {
      ElMessage.success('验证码已发送')
      // 倒计时
      let count = 60
      codeDisabled.value = true
      const timer = setInterval(() => {
        count--
        codeText.value = `${count}秒后重新发送`
        if (count <= 0) {
          clearInterval(timer)
          codeDisabled.value = false
          codeText.value = '发送验证码'
        }
      }, 1000)
    }
  } catch (error) {
    console.error('发送验证码失败:', error)
  } finally {
    codeLoading.value = false
  }
}

// 登录
const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        loading.value = true
        const formData = {
          phone: loginForm.phone
        }
        
        if (loginType.value === 'code') {
          formData.code = loginForm.code
        } else {
          formData.password = loginForm.password
        }

        const res = await userStore.login(formData)
        if (res.success) {
          ElMessage.success('登录成功')
          // 跳转到原页面或首页
          const redirect = route.query.redirect || '/'
          router.push(redirect)
        }
      } catch (error) {
        console.error('登录失败:', error)
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<style scoped lang="scss">
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 200px);
  padding: 40px 20px;

  .login-card {
    width: 100%;
    max-width: 400px;

    h2 {
      text-align: center;
      margin: 0;
    }

    .code-input {
      display: flex;
      gap: 10px;

      .el-input {
        flex: 1;
      }
    }

    .login-switch {
      display: flex;
      justify-content: space-between;
      width: 100%;
    }
  }
}
</style>

