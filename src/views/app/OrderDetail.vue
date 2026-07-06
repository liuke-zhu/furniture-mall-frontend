<template>
  <div class="container page-section" v-loading="loading">
    <el-page-header @back="router.back()" title="返回" content="订单详情" class="page-header" />
    <div v-if="order" class="order-detail">
      <el-card class="section-card">
        <div class="status-line">
          <span>订单状态：</span>
          <el-tag :type="statusType(order.orderStatus)">{{ statusText(order.orderStatus) }}</el-tag>
        </div>
        <div class="info-grid">
          <div><span class="label">订单编号：</span>{{ order.orderNo }}</div>
          <div><span class="label">下单时间：</span>{{ order.createTime }}</div>
          <div><span class="label">支付方式：</span>{{ payTypeText(order.payType) }}</div>
          <div v-if="order.paymentTime"><span class="label">支付时间：</span>{{ order.paymentTime }}</div>
          <div><span class="label">收货人：</span>{{ order.receiverName }}</div>
          <div><span class="label">联系电话：</span>{{ order.receiverPhone }}</div>
          <div class="full"><span class="label">收货地址：</span>{{ order.receiverAddress }}</div>
          <div class="full" v-if="order.remark"><span class="label">备注：</span>{{ order.remark }}</div>
        </div>
      </el-card>

      <el-card class="section-card">
        <template #header>商品清单</template>
        <div v-for="item in order.items" :key="item.productId" class="order-item">
          <img :src="item.productImage" class="item-img" />
          <div class="item-info">
            <div class="item-name">{{ item.productName }}</div>
            <div class="item-meta">¥{{ item.productPrice.toFixed(2) }} × {{ item.quantity }}</div>
          </div>
          <div class="item-total">¥{{ item.totalPrice.toFixed(2) }}</div>
        </div>
        <div class="amount-line">
          <span>订单总额：</span>
          <span class="price">¥{{ order.payAmount.toFixed(2) }}</span>
        </div>
      </el-card>

      <div class="action-bar">
        <el-button v-if="order.orderStatus === 0" type="danger" @click="pay">立即支付</el-button>
        <el-button v-if="order.orderStatus === 0" @click="cancel">取消订单</el-button>
        <el-button v-if="order.orderStatus === 2" type="primary" @click="confirm">确认收货</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import request from '@/utils/request'
import { ElMessage, ElMessageBox } from 'element-plus'

const route = useRoute()
const router = useRouter()
const order = ref<any>(null)
const loading = ref(true)

const statusText = (s: number) => ['待付款', '待发货', '待收货', '已完成', '已关闭'][s] || '未知'
const statusType = (s: number): any => (['warning', 'primary', 'primary', 'success', 'info'][s] || 'info')
const payTypeText = (t: number) => ({ 1: '微信支付', 2: '支付宝' }[t] || '未支付')

const loadData = async () => {
  loading.value = true
  try {
    order.value = await request.get(`/order/${route.params.orderNo}`)
  } finally {
    loading.value = false
  }
}

const pay = async () => {
  await ElMessageBox.confirm('确认支付该订单？（Mock 模拟支付）', '支付确认', { type: 'info' })
  await request.put(`/order/pay/${order.value.orderNo}`, { payType: 1 })
  ElMessage.success('支付成功')
  loadData()
}

const cancel = async () => {
  await ElMessageBox.confirm('确定要取消该订单吗？', '提示', { type: 'warning' })
  await request.put(`/order/cancel/${order.value.orderNo}`)
  ElMessage.success('订单已取消')
  loadData()
}

const confirm = async () => {
  await ElMessageBox.confirm('确认已收到商品？', '提示', { type: 'warning' })
  await request.put(`/order/confirm/${order.value.orderNo}`)
  ElMessage.success('确认收货成功')
  loadData()
}

onMounted(loadData)
</script>

<style scoped>
.page-header {
  margin-bottom: 16px;
}
.section-card {
  margin-bottom: 16px;
}
.status-line {
  margin-bottom: 16px;
  font-size: 16px;
}
.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.info-grid .full {
  grid-column: 1 / 3;
}
.info-grid .label {
  color: #909399;
  display: inline-block;
  width: 90px;
}
.order-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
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
}
.item-meta {
  color: #909399;
  font-size: 13px;
  margin-top: 4px;
}
.item-total {
  color: #f56c6c;
  font-weight: 600;
}
.amount-line {
  text-align: right;
  margin-top: 16px;
  font-size: 16px;
}
.action-bar {
  text-align: center;
  padding: 16px 0;
}
</style>
