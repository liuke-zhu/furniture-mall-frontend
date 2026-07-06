<template>
  <div class="container page-section">
    <div class="page-header">
      <h2 class="page-title">收货地址</h2>
      <el-button type="primary" :icon="Plus" @click="router.push('/address/edit')">新增地址</el-button>
    </div>
    <div v-loading="loading">
      <el-card v-for="addr in addresses" :key="addr.id" class="addr-card" shadow="hover">
        <div class="addr-info">
          <div class="addr-top">
            <span class="receiver">{{ addr.receiverName }}</span>
            <span class="phone">{{ addr.receiverPhone }}</span>
            <el-tag v-if="addr.isDefault" type="danger" size="small">默认</el-tag>
          </div>
          <div class="addr-detail">{{ addr.province }}{{ addr.city }}{{ addr.district }}{{ addr.detailAddress }}</div>
        </div>
        <div class="addr-actions">
          <el-button text type="primary" @click="router.push(`/address/edit/${addr.id}`)">编辑</el-button>
          <el-button text v-if="!addr.isDefault" @click="setDefault(addr.id)">设为默认</el-button>
          <el-button text type="danger" @click="remove(addr.id)">删除</el-button>
        </div>
      </el-card>
      <el-empty v-if="!loading && addresses.length === 0" description="暂无收货地址" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import request from '@/utils/request'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'

const router = useRouter()
const addresses = ref<any[]>([])
const loading = ref(true)

const loadData = async () => {
  loading.value = true
  try {
    addresses.value = await request.get('/address/list')
  } finally {
    loading.value = false
  }
}

const setDefault = async (id: number) => {
  await request.put(`/address/default/${id}`)
  ElMessage.success('已设为默认地址')
  loadData()
}

const remove = async (id: number) => {
  await ElMessageBox.confirm('确定要删除该地址吗？', '提示', { type: 'warning' })
  await request.delete(`/address/delete/${id}`)
  ElMessage.success('删除成功')
  loadData()
}

onMounted(loadData)
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.addr-card {
  margin-bottom: 12px;
}
.addr-card :deep(.el-card__body) {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.addr-top {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 6px;
}
.receiver {
  font-weight: 600;
  font-size: 15px;
}
.phone {
  color: #606266;
}
.addr-detail {
  color: #606266;
  font-size: 14px;
}
.addr-actions {
  display: flex;
  gap: 4px;
  flex-shrink: 0;
}
</style>
