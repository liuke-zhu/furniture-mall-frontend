<template>
  <div class="container page-section" v-loading="loading">
    <div class="page-nav">
      <el-button link type="primary" @click="goBack">
        <el-icon><ArrowLeft /></el-icon>
        返回
      </el-button>
    </div>
    <div class="detail-wrap" v-if="product">
      <div class="detail-left">
        <img :src="product.coverImage" class="main-img" :alt="product.name" />
      </div>
      <div class="detail-right">
        <h1 class="product-name">{{ product.name }}</h1>
        <p class="sub-title" v-if="product.subTitle">{{ product.subTitle }}</p>
        <div class="price-box">
          <span class="label">价格</span>
          <span class="price">¥{{ product.price.toFixed(2) }}</span>
        </div>
        <div class="info-row">
          <span class="label">库存</span>
          <span>{{ product.stock }} 件</span>
        </div>
        <div class="info-row">
          <span class="label">销量</span>
          <span>{{ product.sales }} 件</span>
        </div>
        <div class="quantity-row">
          <span class="label">数量</span>
          <el-input-number v-model="quantity" :min="1" :max="product.stock" />
        </div>
        <div class="action-row">
          <el-button type="warning" size="large" @click="addToCart">加入购物车</el-button>
          <el-button type="danger" size="large" @click="buyNow">立即购买</el-button>
          <el-button :icon="Star" :type="isFavorited ? 'primary' : 'default'" @click="toggleFavorite">
            {{ isFavorited ? '已收藏' : '收藏' }}
          </el-button>
        </div>
      </div>
    </div>

    <div class="detail-info" v-if="product">
      <el-tabs>
        <el-tab-pane label="商品详情">
          <div v-if="product.detailImages" class="detail-images">
            <img v-for="(img, i) in detailImages" :key="i" :src="img" alt="详情图" />
          </div>
          <el-descriptions :column="1" border v-if="product.material || product.sizeInfo || product.colorInfo || product.styleInfo">
            <el-descriptions-item label="材质" v-if="product.material">{{ product.material }}</el-descriptions-item>
            <el-descriptions-item label="尺寸" v-if="product.sizeInfo">{{ product.sizeInfo }}</el-descriptions-item>
            <el-descriptions-item label="颜色" v-if="product.colorInfo">{{ product.colorInfo }}</el-descriptions-item>
            <el-descriptions-item label="风格" v-if="product.styleInfo">{{ product.styleInfo }}</el-descriptions-item>
          </el-descriptions>
          <div class="description" v-if="product.description" v-html="product.description"></div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import request from '@/utils/request'
import { Star, ArrowLeft } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const cart = useCartStore()
const product = ref<any>(null)
const loading = ref(true)
const quantity = ref(1)
const isFavorited = ref(false)

const detailImages = computed(() => {
  if (!product.value?.detailImages) return []
  try {
    return JSON.parse(product.value.detailImages)
  } catch {
    return product.value.detailImages.split(',').filter(Boolean)
  }
})

const loadData = async () => {
  loading.value = true
  try {
    product.value = await request.get(`/product/${route.params.id}`)
    if (auth.isLoggedIn && auth.isUser) {
      isFavorited.value = await request.get(`/favorite/check/${route.params.id}`)
    }
  } finally {
    loading.value = false
  }
}

const addToCart = async () => {
  if (!auth.isLoggedIn || !auth.isUser) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }
  await request.post('/cart/add', { productId: product.value.id, quantity: quantity.value })
  ElMessage.success('加入购物车成功')
  cart.fetchCart()
}

const buyNow = async () => {
  if (!auth.isLoggedIn || !auth.isUser) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }
  sessionStorage.setItem('buyNow', JSON.stringify({
    productId: product.value.id,
    productName: product.value.name,
    coverImage: product.value.coverImage,
    price: product.value.price,
    quantity: quantity.value
  }))
  router.push('/checkout')
}

const toggleFavorite = async () => {
  if (!auth.isLoggedIn || !auth.isUser) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }
  if (isFavorited.value) {
    await request.delete(`/favorite/delete/${product.value.id}`)
    isFavorited.value = false
    ElMessage.success('已取消收藏')
  } else {
    await request.post(`/favorite/add/${product.value.id}`)
    isFavorited.value = true
    ElMessage.success('收藏成功')
  }
}

const goBack = () => {
  if (window.history.length > 1) {
    router.back()
    return
  }
  router.push('/product')
}

onMounted(loadData)
</script>

<style scoped>
.page-nav {
  margin-bottom: 16px;
}
.detail-wrap {
  display: flex;
  gap: 40px;
  background: #fff;
  padding: 24px;
  border-radius: 8px;
}
.detail-left {
  flex: 0 0 400px;
}
.main-img {
  width: 400px;
  height: 400px;
  object-fit: cover;
  border-radius: 8px;
}
.detail-right {
  flex: 1;
}
.product-name {
  font-size: 22px;
  margin-bottom: 8px;
}
.sub-title {
  color: #909399;
  margin-bottom: 16px;
}
.price-box {
  background: #fafafa;
  padding: 16px;
  border-radius: 6px;
  margin-bottom: 16px;
}
.price-box .label,
.info-row .label,
.quantity-row .label {
  display: inline-block;
  width: 60px;
  color: #909399;
}
.price {
  font-size: 28px;
  color: #f56c6c;
  font-weight: 700;
}
.info-row {
  margin-bottom: 12px;
}
.quantity-row {
  margin: 20px 0;
}
.action-row {
  margin-top: 24px;
  display: flex;
  gap: 12px;
}
.detail-info {
  margin-top: 24px;
  background: #fff;
  padding: 24px;
  border-radius: 8px;
}
.detail-images img {
  width: 100%;
  margin-bottom: 8px;
}
.description {
  margin-top: 16px;
  line-height: 1.8;
}
</style>
