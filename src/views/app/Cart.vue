<template>
  <div class="container page-section">
    <h2 class="page-title">我的购物车</h2>
    <el-card v-loading="loading">
      <div v-if="items.length > 0">
        <!-- 表头 -->
        <div class="cart-header">
          <el-checkbox v-model="allChecked" @change="toggleAll">全选</el-checkbox>
          <span class="col-info">商品信息</span>
          <span class="col-price">单价</span>
          <span class="col-qty">数量</span>
          <span class="col-sub">小计</span>
          <span class="col-op">操作</span>
        </div>

        <!-- 商品列表 -->
        <div v-for="item in items" :key="item.id" class="cart-row">
          <el-checkbox v-model="item.checked" :true-label="1" :false-label="0" @change="updateCheck(item)" />
          <div class="col-info cart-product" @click="router.push(`/product/${item.productId}`)">
            <img :src="item.coverImage" class="cart-img" />
            <span class="cart-name text-ellipsis-2">{{ item.productName }}</span>
          </div>
          <div class="col-price"><span class="price">¥{{ item.price.toFixed(2) }}</span></div>
          <div class="col-qty">
            <el-input-number v-model="item.quantity" :min="1" size="small" @change="updateQty(item)" />
          </div>
          <div class="col-sub"><span class="price">¥{{ (item.price * item.quantity).toFixed(2) }}</span></div>
          <div class="col-op">
            <el-button text type="danger" @click="removeItem(item)">删除</el-button>
          </div>
        </div>

        <!-- 底部结算栏 -->
        <div class="cart-footer">
          <el-checkbox v-model="allChecked" @change="toggleAll">全选</el-checkbox>
          <div class="footer-right">
            <span class="selected-info">
              已选 <strong>{{ selectedCount }}</strong> 件
            </span>
            <span class="total-info">
              合计：<span class="total-price">¥{{ totalPrice.toFixed(2) }}</span>
            </span>
            <el-button type="danger" size="large" :disabled="selectedCount === 0" @click="checkout">
              去结算 ({{ selectedCount }})
            </el-button>
          </div>
        </div>
      </div>
      <el-empty v-else description="购物车是空的">
        <el-button type="primary" @click="router.push('/product')">去逛逛</el-button>
      </el-empty>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import request from '@/utils/request'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useCartStore } from '@/stores/cart'

const router = useRouter()
const cart = useCartStore()
const items = ref<any[]>([])
const loading = ref(true)

const selectedItems = computed(() => items.value.filter(i => i.checked === 1))
const selectedCount = computed(() => selectedItems.value.reduce((s, i) => s + i.quantity, 0))
const totalPrice = computed(() => selectedItems.value.reduce((s, i) => s + i.price * i.quantity, 0))
const allChecked = computed({
  get: () => items.value.length > 0 && items.value.every(i => i.checked === 1),
  set: () => {}
})

const loadData = async () => {
  loading.value = true
  try {
    items.value = await request.get('/cart/list')
  } finally {
    loading.value = false
  }
}

const updateCheck = async (item: any) => {
  await request.put('/cart/check', { id: item.id, checked: item.checked })
}

const toggleAll = (val: any) => {
  const checked = val ? 1 : 0
  items.value.forEach(async item => {
    if (item.checked !== checked) {
      item.checked = checked
      await request.put('/cart/check', { id: item.id, checked })
    }
  })
}

const updateQty = async (item: any) => {
  await request.put('/cart/update', { id: item.id, quantity: item.quantity })
  cart.fetchCart()
}

const removeItem = async (item: any) => {
  await ElMessageBox.confirm('确定要删除该商品吗？', '提示', { type: 'warning' })
  await request.delete(`/cart/delete/${item.id}`)
  ElMessage.success('删除成功')
  loadData()
  cart.fetchCart()
}

const checkout = async () => {
  router.push('/checkout')
}

onMounted(loadData)
</script>

<style scoped>
.page-title {
  margin-bottom: 16px;
}
.cart-header {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 2px solid #f0f0f0;
  font-size: 14px;
  color: #909399;
}
.cart-row {
  display: flex;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}
.col-info {
  flex: 1;
  margin-left: 16px;
}
.col-price {
  width: 120px;
  text-align: center;
}
.col-qty {
  width: 160px;
  text-align: center;
}
.col-sub {
  width: 120px;
  text-align: center;
}
.col-op {
  width: 80px;
  text-align: center;
}
.cart-product {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
}
.cart-img {
  width: 70px;
  height: 70px;
  object-fit: cover;
  border-radius: 4px;
  flex-shrink: 0;
}
.cart-name {
  color: #303133;
  font-size: 14px;
}
.cart-name:hover {
  color: #409eff;
}
.price {
  color: #f56c6c;
  font-weight: 600;
}
.cart-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16px;
  margin-top: 8px;
  border-top: 2px solid #f0f0f0;
}
.footer-right {
  display: flex;
  align-items: center;
  gap: 24px;
}
.selected-info {
  font-size: 14px;
  color: #606266;
}
.total-info {
  font-size: 14px;
  color: #606266;
}
.total-price {
  font-size: 24px;
  color: #f56c6c;
  font-weight: 700;
}
</style>
