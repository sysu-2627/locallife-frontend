<template>
  <div class="admin-layout">
    <el-container>
      <el-aside width="200px">
        <div class="logo">
          <el-icon><Monitor /></el-icon>
          <span>LocalLife</span>
        </div>
        <el-menu
          :default-active="activeMenu"
          router
          class="admin-menu"
          background-color="#304156"
          text-color="#bfcbd9"
          active-text-color="#409EFF"
        >
          <el-menu-item index="/admin/dashboard">
            <el-icon><DataAnalysis /></el-icon>
            <span>数据面板</span>
          </el-menu-item>
          <el-menu-item index="/admin/user">
            <el-icon><User /></el-icon>
            <span>用户管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/shop">
            <el-icon><Shop /></el-icon>
            <span>商铺管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/blog">
            <el-icon><Document /></el-icon>
            <span>博客管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/voucher">
            <el-icon><Ticket /></el-icon>
            <span>优惠券管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/comment">
            <el-icon><ChatDotRound /></el-icon>
            <span>评论管理</span>
          </el-menu-item>
        </el-menu>
      </el-aside>
      <el-container>
        <el-header>
          <div class="header-content">
            <span class="page-title">{{ pageTitle }}</span>
            <div class="user-info">
              <el-dropdown @command="handleCommand">
                <span class="user-dropdown">
                  <el-avatar :size="32" :icon="UserFilled" />
                  <span>管理员</span>
                </span>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="logout">退出登录</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>
        </el-header>
        <el-main>
          <router-view />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { useAdminStore } from '@/stores/admin'
import {
  Monitor,
  DataAnalysis,
  User,
  Shop,
  Document,
  Ticket,
  ChatDotRound,
  UserFilled
} from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const adminStore = useAdminStore()

const activeMenu = computed(() => route.path)

const pageTitle = computed(() => {
  const titles = {
    '/admin/dashboard': '数据面板',
    '/admin/user': '用户管理',
    '/admin/shop': '商铺管理',
    '/admin/blog': '博客管理',
    '/admin/voucher': '优惠券管理',
    '/admin/comment': '评论管理'
  }
  return titles[route.path] || '管理中心'
})

const handleCommand = (command) => {
  if (command === 'logout') {
    ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      adminStore.clearToken()
      router.push('/admin/login')
    }).catch(() => {})
  }
}
</script>

<style scoped lang="scss">
.admin-layout {
  height: 100vh;
  background-color: #f0f2f5;

  .el-container {
    height: 100%;
  }

  .el-aside {
    background-color: #304156;

    .logo {
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-size: 20px;
      font-weight: bold;
      border-bottom: 1px solid #3d4a5c;

      .el-icon {
        margin-right: 8px;
        font-size: 24px;
      }
    }

    .admin-menu {
      border-right: none;
    }
  }

  .el-header {
    background-color: #fff;
    box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
    padding: 0 20px;

    .header-content {
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;

      .page-title {
        font-size: 18px;
        font-weight: 600;
        color: #303133;
      }

      .user-info {
        .user-dropdown {
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
        }
      }
    }
  }

  .el-main {
    padding: 20px;
    overflow-y: auto;
  }
}
</style>
