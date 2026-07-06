<template>
  <div class="container page-section">
    <el-page-header @back="router.back()" title="返回" content="确认订单" class="page-header" />

    <!-- 收货地址 -->
    <el-card class="section-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span>收货地址</span>
          <el-button text type="primary" @click="router.push('/address/edit')">新增地址</el-button>
        </div>
      </template>
      <div v-loading="loadingAddress">
        <div v-if="addresses.length > 0">
          <div v-for="addr in addresses" :key="addr.id" class="address-item"
            :class="{ active: selectedAddressId === addr.id }" @click="selectedAddressId = addr.id">
            <el-radio v-model="selectedAddressId" :label="addr.id" :value="addr.id">
              <span class="addr-name">{{ addr.receiverName }}</span>
              <span class="addr-phone">{{ addr.receiverPhone }}</span>
              <el-tag v-if="addr.isDefault" type="danger" size="small">默认</el-tag>
            </el-radio>
            <div class="addr-detail">{{ addr.province }}{{ addr.city }}{{ addr.district }}{{ addr.detailAddress }}</div>
          </div>
        </div>
        <el-empty v-else description="暂无收货地址，请先添加" :image-size="60" />
      </div>
    </el-card>

    <!-- 商品清单 -->
    <el-card class="section-card" shadow="never">
      <template #header>
        <span>商品清单</span>
      </template>
      <div v-loading="loadingItems">
        <div v-for="item in orderItems" :key="item.productId" class="order-item-row">
          <img :src="item.coverImage" class="item-img" />
          <div class="item-info">
            <div class="item-name text-ellipsis-2">{{ item.productName }}</div>
            <div class="item-price">¥{{ item.price.toFixed(2) }}</div>
          </div>
          <div class="item-qty">×{{ item.quantity }}</div>
          <div class="item-subtotal">¥{{ (item.price * item.quantity).toFixed(2) }}</div>
        </div>
      </div>
    </el-card>

    <!-- 备注 -->
    <el-card class="section-card" shadow="never">
      <template #header><span>订单备注</span></template>
      <el-input v-model="remark" type="textarea" :rows="2" placeholder="选填，给商家留言" maxlength="200" show-word-limit />
    </el-card>

    <!-- 底部提交栏 -->
    <div class="submit-bar">
      <div class="submit-inner">
        <div class="submit-total">
          共 <strong>{{ totalCount }}</strong> 件，应付：
          <span class="total-price">¥{{ totalPrice.toFixed(2) }}</span>
        </div>
        <el-button type="danger" size="large" :loading="submitting" :disabled="!canSubmit" @click="submitOrder">
          提交订单
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import request from '@/utils/request'
import { ElMessage } from 'element-plus'

const router = useRouter()

const addresses = ref<any[]>([])
const orderItems = ref<any[]>([])
const selectedAddressId = ref<number | null>(null)
const remark = ref('')
const loadingAddress = ref(true)
const loadingItems = ref(true)
const submitting = ref(false)
const isBuyNow = ref(false)

const totalCount = computed(() => orderItems.value.reduce((s, i) => s + i.quantity, 0))
const totalPrice = computed(() => orderItems.value.reduce((s, i) => s + i.price * i.quantity, 0))
const canSubmit = computed(() => selectedAddressId.value !== null && orderItems.value.length > 0)

const loadAddresses = async () => {
  loadingAddress.value = true
  try {
    addresses.value = await request.get('/address/list')
    const def = addresses.value.find((a: any) => a.isDefault)
    if (def) selectedAddressId.value = def.id
    else if (addresses.value.length > 0) selectedAddressId.value = addresses.value[0].id
  } finally {
    loadingAddress.value = false
  }
}

const loadItems = async () => {
  loadingItems.value = true
  try {
    // 检查是否直接购买
    const buyNowData = sessionStorage.getItem('buyNow')
    if (buyNowData) {
      isBuyNow.value = true
      orderItems.value = [JSON.parse(buyNowData)]
      sessionStorage.removeItem('buyNow')
    } else {
      // 购物车结算模式：读 checked=1 的商品
      const list: any = await request.get('/cart/list')
      orderItems.value = (list as any[]).filter((i: any) => i.checked === 1)
      if (orderItems.value.length === 0) {
        ElMessage.warning('请先在购物车中选择商品')
        router.replace('/cart')
      }
    }
  } finally {
    loadingItems.value = false
  }
}

const submitOrder = async () => {
  if (!selectedAddressId.value) {
    ElMessage.warning('请选择收货地址')
    return
  }
  submitting.value = true
  try {
    const payload: any = { addressId: selectedAddressId.value, remark: remark.value }
    if (isBuyNow.value) {
      payload.items = orderItems.value.map(i => ({ productId: i.productId, quantity: i.quantity }))
    }
    const res: any = await request.post('/order/submit', payload)
    ElMessage.success('下单成功')
    router.replace(`/order/${res.orderNo}`)
  } catch (e: any) {
    // request.ts 已处理错误提示
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  loadAddresses()
  loadItems()
})
</script>

<style scoped>
.page-header {
  margin-bottom: 16px;
}
.section-card {
  margin-bottom: 16px;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.address-item {
  padding: 14px 16px;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  margin-bottom: 10px;
  cursor: pointer;
  transition: all 0.2s;
}
.address-item:hover {
  border-color: #409eff;
}
.address-item.active {
  border-color: #409eff;
  background: #ecf5ff;
}
.addr-name {
  font-weight: 600;
  margin-right: 12px;
}
.addr-phone {
  color: #606266;
}
.addr-detail {
  color: #909399;
  font-size: 13px;
  margin-top: 6px;
  padding-left: 24px;
}
.order-item-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #f5f5f5;
}
.order-item-row:last-child {
  border-bottom: none;
}
.item-img {
  width: 64px;
  height: 64px;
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
.item-price {
  color: #909399;
  font-size: 13px;
  margin-top: 4px;
}
.item-qty {
  color: #909399;
  width: 60px;
  text-align: center;
}
.item-subtotal {
  width: 100px;
  text-align: right;
  color: #f56c6c;
  font-weight: 600;
}
.submit-bar {
  position: sticky;
  bottom: 0;
  background: #fff;
  padding: 16px 24px;
  border-top: 1px solid #ebeef5;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.04);
  z-index: 10;
}
.submit-inner {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 24px;
}
.submit-total {
  font-size: 15px;
  color: #606266;
}
.total-price {
  font-size: 26px;
  color: #f56c6c;
  font-weight: 700;
}
</style>
