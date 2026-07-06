<template>
  <div class="auth-page">
    <el-card class="auth-card">
      <h2 class="auth-title">家具商城</h2>
      <p class="auth-subtitle">统一登录入口</p>
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top" @submit.prevent="handleLogin">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="用户名 / 管理员账号" :prefix-icon="User" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" show-password placeholder="请输入密码" :prefix-icon="Lock"
            @keyup.enter="handleLogin" />
        </el-form-item>
        <el-button type="primary" :loading="loading" style="width: 100%" @click="handleLogin">登 录</el-button>
        <div class="auth-footer">
          还没有账号？<router-link to="/register">立即注册</router-link>
        </div>
        <div class="auth-tip">
          <el-alert type="info" :closable="false" show-icon>
            <template #title>
              普通用户与管理员均可从此入口登录，系统自动识别身份跳转
            </template>
          </el-alert>
        </div>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { User, Lock } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'

const router = useRouter()
const auth = useAuthStore()
const formRef = ref<FormInstance>()
const loading = ref(false)

const form = reactive({ username: '', password: '' })
const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const handleLogin = async () => {
  await formRef.value?.validate()
  loading.value = true
  try {
    await auth.login(form)
    if (auth.role === 'ADMIN') {
      ElMessage.success('管理员登录成功')
      router.push('/admin/dashboard')
    } else {
      ElMessage.success('登录成功')
      router.push('/')
    }
  } catch (e: any) {
    // request.ts 已处理错误提示
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
.auth-card {
  width: 420px;
  padding: 24px;
}
.auth-title {
  text-align: center;
  margin-bottom: 4px;
  color: #303133;
  font-size: 24px;
}
.auth-subtitle {
  text-align: center;
  margin-bottom: 28px;
  color: #909399;
  font-size: 14px;
}
.auth-footer {
  text-align: center;
  margin-top: 16px;
  font-size: 14px;
  color: #606266;
}
.auth-footer a {
  color: #409eff;
}
.auth-tip {
  margin-top: 20px;
}
</style>
