<template>
  <el-container class="app-layout">
    <el-header class="app-header">
      <div class="header-inner container">
        <router-link to="/" class="logo">
          <el-icon size="24"><HomeFilled /></el-icon>
          <span>家具商城</span>
        </router-link>
        <div class="nav-links">
          <router-link to="/">首页</router-link>
          <router-link to="/product">全部商品</router-link>
        </div>
        <div class="header-right">
          <router-link to="/favorite" class="nav-icon" v-if="auth.isLoggedIn && auth.isUser">
            <el-badge :value="0" :hidden="true">
              <el-icon size="20"><Star /></el-icon>
            </el-badge>
          </router-link>
          <router-link to="/cart" class="nav-icon" v-if="auth.isLoggedIn && auth.isUser">
            <el-badge :value="cart.count" :hidden="cart.count === 0" :max="99">
              <el-icon size="20"><ShoppingCart /></el-icon>
            </el-badge>
          </router-link>
          <template v-if="auth.isLoggedIn && auth.isUser">
            <el-dropdown @command="handleCommand">
              <span class="user-name">
                {{ auth.userInfo?.nickname || auth.userInfo?.username }}
                <el-icon><ArrowDown /></el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="orders">我的订单</el-dropdown-item>
                  <el-dropdown-item command="address">收货地址</el-dropdown-item>
                  <el-dropdown-item command="favorite">我的收藏</el-dropdown-item>
                  <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
          <template v-else-if="!auth.isLoggedIn">
            <router-link to="/login" class="login-link">登录 / 注册</router-link>
          </template>
        </div>
      </div>
    </el-header>
    <el-main class="app-main">
      <router-view />
    </el-main>
    <el-footer class="app-footer">
      <div class="container">
        <p>家具商城 © 2026 — 家具商城示例项目</p>
      </div>
    </el-footer>
  </el-container>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import { useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'

const auth = useAuthStore()
const cart = useCartStore()
const router = useRouter()

if (auth.isLoggedIn && auth.isUser) {
  cart.fetchCart()
}

const handleCommand = (command: string) => {
  if (command === 'logout') {
    ElMessageBox.confirm('确定要退出登录吗？', '提示', { type: 'warning' }).then(() => {
      auth.logout()
      cart.clear()
      router.push('/login')
    }).catch(() => {})
  } else if (command === 'orders') {
    router.push('/order')
  } else if (command === 'address') {
    router.push('/address')
  } else if (command === 'favorite') {
    router.push('/favorite')
  }
}
</script>

<style scoped>
.app-layout {
  min-height: 100vh;
}
.app-header {
  background-color: #fff;
  border-bottom: 1px solid #e4e7ed;
  height: 60px;
  position: sticky;
  top: 0;
  z-index: 100;
}
.header-inner {
  height: 60px;
  display: flex;
  align-items: center;
  gap: 32px;
}
.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 20px;
  font-weight: 700;
  color: #409eff;
}
.nav-links {
  display: flex;
  gap: 24px;
  flex: 1;
}
.nav-links a {
  color: #303133;
  font-size: 15px;
  transition: color 0.2s;
}
.nav-links a:hover,
.nav-links a.router-link-exact-active {
  color: #409eff;
}
.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}
.nav-icon {
  color: #606266;
  display: flex;
  align-items: center;
}
.nav-icon:hover {
  color: #409eff;
}
.user-name {
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
  color: #303133;
}
.login-link {
  color: #409eff;
}
.app-main {
  padding: 0;
  min-height: calc(100vh - 120px);
}
.app-footer {
  background-color: #303133;
  color: #909399;
  text-align: center;
  font-size: 13px;
  height: 60px;
  line-height: 60px;
}
</style>
