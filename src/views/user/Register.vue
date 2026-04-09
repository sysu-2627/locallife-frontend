<template>
  <div class="register-container">
    <el-card class="register-card">
      <template #header>
        <h2>注册</h2>
      </template>
      <el-form
        ref="registerFormRef"
        :model="registerForm"
        :rules="rules"
        label-width="80px"
      >
        <el-form-item label="手机号" prop="phone">
          <el-input
            v-model="registerForm.phone"
            placeholder="请输入手机号"
            maxlength="11"
          />
        </el-form-item>
        <el-form-item label="验证码" prop="code">
          <div class="code-input">
            <el-input
              v-model="registerForm.code"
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
        <el-form-item>
          <el-button
            type="primary"
            @click="handleRegister"
            :loading="loading"
            style="width: 100%"
          >
            注册
          </el-button>
        </el-form-item>
        <el-form-item>
          <div class="register-switch">
            <el-link
              type="primary"
              @click="$router.push('/login')"
            >
              已有账号？去登录
            </el-link>
          </div>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { userApi } from '@/api/user'

const router = useRouter()
const userStore = useUserStore()

const registerFormRef = ref(null)
const loading = ref(false)
const codeLoading = ref(false)
const codeDisabled = ref(false)
const codeText = ref('发送验证码')

const registerForm = reactive({
  phone: '',
  code: ''
})

const rules = {
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入验证码', trigger: 'blur' }
  ]
}

// 发送验证码
const sendCode = async () => {
  if (!registerForm.phone) {
    ElMessage.warning('请先输入手机号')
    return
  }
  
  if (!/^1[3-9]\d{9}$/.test(registerForm.phone)) {
    ElMessage.warning('请输入正确的手机号')
    return
  }

  try {
    codeLoading.value = true
    const res = await userApi.sendCode(registerForm.phone)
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

// 注册
const handleRegister = async () => {
  if (!registerFormRef.value) return
  
  await registerFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        loading.value = true
        // 注册实际上也是调用登录接口（根据后端实现）
        const res = await userStore.login({
          phone: registerForm.phone,
          code: registerForm.code
        })
        if (res.success) {
          ElMessage.success('注册成功')
          router.push('/')
        }
      } catch (error) {
        console.error('注册失败:', error)
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<style scoped lang="scss">
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 200px);
  padding: 40px 20px;

  .register-card {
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

    .register-switch {
      display: flex;
      justify-content: center;
      width: 100%;
    }
  }
}
</style>

