<template>
  <div class="container page-section">
    <h2 class="page-title">我的订单</h2>
    <div v-loading="loading">
      <el-card v-for="order in orders" :key="order.orderNo" class="order-card" shadow="hover">
        <div class="order-header">
          <span class="order-no">订单号：{{ order.orderNo }}</span>
          <span class="order-status" :class="'status-' + order.orderStatus">{{ statusText(order.orderStatus) }}</span>
        </div>
        <div v-for="item in order.items" :key="item.productId" class="order-item">
          <img :src="item.productImage" class="item-img" />
          <div class="item-info">
            <div class="item-name text-ellipsis-2">{{ item.productName }}</div>
            <div class="item-meta">¥{{ item.productPrice.toFixed(2) }} × {{ item.quantity }}</div>
          </div>
        </div>
        <div class="order-footer">
          <span class="order-total">共 {{ order.items.length }} 种商品，合计：<span class="price">¥{{ order.payAmount.toFixed(2) }}</span></span>
          <div class="order-actions">
            <el-button size="small" @click="router.push(`/order/${order.orderNo}`)">查看详情</el-button>
            <el-button v-if="order.orderStatus === 0" type="danger" size="small" @click="pay(order.orderNo)">立即支付</el-button>
            <el-button v-if="order.orderStatus === 0" size="small" @click="cancel(order.orderNo)">取消订单</el-button>
            <el-button v-if="order.orderStatus === 2" type="primary" size="small" @click="confirm(order.orderNo)">确认收货</el-button>
          </div>
        </div>
      </el-card>
      <el-empty v-if="!loading && orders.length === 0" description="暂无订单" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import request from '@/utils/request'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()
const orders = ref<any[]>([])
const loading = ref(true)

const statusText = (s: number) => ['待付款', '待发货', '待收货', '已完成', '已关闭'][s] || '未知'

const loadData = async () => {
  loading.value = true
  try {
    orders.value = await request.get('/order/list')
  } finally {
    loading.value = false
  }
}

const pay = async (orderNo: string) => {
  await ElMessageBox.confirm('确认支付该订单？（Mock 模拟支付）', '支付确认', { type: 'info' })
  await request.put(`/order/pay/${orderNo}`, { payType: 1 })
  ElMessage.success('支付成功')
  loadData()
}

const cancel = async (orderNo: string) => {
  await ElMessageBox.confirm('确定要取消该订单吗？', '提示', { type: 'warning' })
  await request.put(`/order/cancel/${orderNo}`)
  ElMessage.success('订单已取消')
  loadData()
}

const confirm = async (orderNo: string) => {
  await ElMessageBox.confirm('确认已收到商品？', '提示', { type: 'warning' })
  await request.put(`/order/confirm/${orderNo}`)
  ElMessage.success('确认收货成功')
  loadData()
}

onMounted(loadData)
</script>

<style scoped>
.page-title {
  margin-bottom: 16px;
}
.order-card {
  margin-bottom: 16px;
}
.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 12px;
  border-bottom: 1px solid #ebeef5;
  margin-bottom: 12px;
}
.order-no {
  color: #909399;
  font-size: 13px;
}
.order-status {
  font-weight: 600;
}
.status-0 { color: #e6a23c; }
.status-1 { color: #409eff; }
.status-2 { color: #409eff; }
.status-3 { color: #67c23a; }
.status-4 { color: #909399; }
.order-item {
  display: flex;
  gap: 12px;
  padding: 8px 0;
}
.item-img {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 4px;
}
.item-info {
  flex: 1;
}
.item-name {
  font-size: 14px;
  color: #303133;
}
.item-meta {
  color: #909399;
  font-size: 13px;
  margin-top: 4px;
}
.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #ebeef5;
  margin-top: 8px;
}
.order-total {
  font-size: 14px;
  color: #606266;
}
.order-actions {
  display: flex;
  gap: 8px;
}
</style>
