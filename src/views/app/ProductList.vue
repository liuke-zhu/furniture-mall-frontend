<template>
  <div class="container page-section">
    <div class="page-nav">
      <el-button link type="primary" @click="goBack">
        <el-icon><ArrowLeft /></el-icon>
        {{ backLabel }}
      </el-button>
      <span v-if="categoryName" class="nav-title">{{ categoryName }}</span>
    </div>
    <div class="filter-bar">
      <el-input v-model="keyword" placeholder="搜索商品名称" clearable style="width: 240px" @keyup.enter="loadData(1)" @clear="loadData(1)" />
      <el-button type="primary" @click="loadData(1)">搜索</el-button>
    </div>
    <div class="product-grid" v-loading="loading">
      <div v-for="p in products" :key="p.id" class="product-card" @click="goDetail(p.id)">
        <img :src="p.coverImage" class="product-img" :alt="p.name" />
        <div class="product-name text-ellipsis-2">{{ p.name }}</div>
        <div class="product-price">¥{{ p.price.toFixed(2) }}</div>
      </div>
      <el-empty v-if="!loading && products.length === 0" description="暂无商品" />
    </div>
    <div class="pagination" v-if="total > 0">
      <el-pagination
        v-model:current-page="pageNum"
        :page-size="pageSize"
        :total="total"
        layout="prev, pager, next"
        @current-change="loadData()"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft } from '@element-plus/icons-vue'
import request from '@/utils/request'

interface Product { id: number; name: string; subTitle?: string; coverImage: string; price: number }
interface Category { id: number; name: string }

const route = useRoute()
const router = useRouter()
const products = ref<Product[]>([])
const categories = ref<Category[]>([])
const loading = ref(false)
const pageNum = ref(1)
const pageSize = 12
const total = ref(0)
const keyword = ref('')

const categoryId = computed(() => {
  const id = route.query.categoryId
  return id ? Number(id) : null
})

const categoryName = computed(() => {
  if (!categoryId.value) return ''
  return categories.value.find(c => c.id === categoryId.value)?.name || ''
})

const backLabel = computed(() => categoryName.value ? '返回首页' : '返回')

const goBack = () => {
  if (window.history.length > 1) {
    router.back()
    return
  }
  router.push('/')
}

const loadData = async (resetPage?: number) => {
  if (resetPage) pageNum.value = resetPage
  loading.value = true
  try {
    const params: any = { pageNum: pageNum.value, pageSize }
    const cid = route.query.categoryId
    if (cid) params.categoryId = cid
    if (keyword.value) params.keyword = keyword.value
    const res: any = await request.get('/product/page', { params })
    products.value = res.list || []
    total.value = res.total || 0
  } finally {
    loading.value = false
  }
}

const goDetail = (id: number) => router.push(`/product/${id}`)

watch(() => route.query.categoryId, () => loadData(1))

onMounted(async () => {
  try {
    categories.value = await request.get('/category/list') || []
  } catch {
    categories.value = []
  }
  loadData(1)
})
</script>

<style scoped>
.page-nav {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}
.nav-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}
.filter-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}
.product-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  min-height: 200px;
}
.product-card {
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: box-shadow 0.2s, transform 0.2s;
}
.product-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  transform: translateY(-2px);
}
.product-img {
  width: 100%;
  height: 200px;
  object-fit: cover;
}
.product-name {
  padding: 8px 12px 4px;
  font-size: 14px;
  height: 44px;
}
.product-price {
  padding: 0 12px 12px;
  font-size: 18px;
  color: #f56c6c;
  font-weight: 600;
}
.pagination {
  margin-top: 24px;
  display: flex;
  justify-content: center;
}
</style>
