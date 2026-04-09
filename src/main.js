import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'

import App from './App.vue'
import router from './router'
import { useUserStore } from './stores/user'

const app = createApp(App)
const pinia = createPinia()

// 注册 Element Plus 图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(pinia)
app.use(router)
app.use(ElementPlus, { locale: zhCn })

// 应用启动时初始化用户信息（恢复登录状态）
// 必须在挂载前完成初始化，确保路由守卫能正确判断登录状态
const userStore = useUserStore()
userStore.init().then(() => {
  app.mount('#app')
}).catch(() => {
  // 即使初始化失败也挂载应用（可能是未登录状态）
  app.mount('#app')
})

