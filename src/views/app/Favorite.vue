<template>
  <div class="container page-section">
    <h2 class="page-title">我的收藏</h2>
    <div v-loading="loading">
      <div class="fav-grid">
        <div v-for="item in favorites" :key="item.productId" class="fav-card">
          <img :src="item.coverImage" class="fav-img" @click="router.push(`/product/${item.productId}`)" />
          <div class="fav-info">
            <div class="fav-name text-ellipsis-2" @click="router.push(`/product/${item.productId}`)">{{ item.productName }}</div>
            <div class="fav-bottom">
              <span class="price">¥{{ item.price.toFixed(2) }}</span>
              <el-button text type="danger" size="small" @click="remove(item.productId)">取消收藏</el-button>
            </div>
          </div>
        </div>
      </div>
      <el-empty v-if="!loading && favorites.length === 0" description="暂无收藏商品" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import request from '@/utils/request'
import { ElMessage } from 'element-plus'

const router = useRouter()
const favorites = ref<any[]>([])
const loading = ref(true)

const loadData = async () => {
  loading.value = true
  try {
    favorites.value = await request.get('/favorite/list')
  } finally {
    loading.value = false
  }
}

const remove = async (productId: number) => {
  await request.delete(`/favorite/delete/${productId}`)
  ElMessage.success('已取消收藏')
  loadData()
}

onMounted(loadData)
</script>

<style scoped>
.page-title {
  margin-bottom: 16px;
}
.fav-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}
.fav-card {
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  transition: box-shadow 0.2s;
}
.fav-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}
.fav-img {
  width: 100%;
  height: 180px;
  object-fit: cover;
  cursor: pointer;
}
.fav-info {
  padding: 12px;
}
.fav-name {
  font-size: 14px;
  height: 40px;
  cursor: pointer;
  color: #303133;
}
.fav-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
}
</style>
