<template>
  <div class="home-page">
    <el-carousel height="360px" class="banner-carousel" v-if="banners.length">
      <el-carousel-item v-for="b in banners" :key="b.id">
        <img :src="b.imageUrl" :alt="b.title" class="banner-img" />
      </el-carousel-item>
    </el-carousel>

    <div class="container page-section">
      <h2 class="section-title">商品分类</h2>
      <div class="category-list">
        <div v-for="c in categories" :key="c.id" class="category-item" @click="goCategory(c.id)">
          <el-icon size="28"><Menu /></el-icon>
          <span>{{ c.name }}</span>
        </div>
      </div>
    </div>

    <div class="container page-section">
      <h2 class="section-title">热销商品</h2>
      <div class="product-grid">
        <product-card v-for="p in hotProducts" :key="p.id" :product="p" />
      </div>
    </div>

    <div class="container page-section">
      <h2 class="section-title">新品上架</h2>
      <div class="product-grid">
        <product-card v-for="p in newProducts" :key="p.id" :product="p" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, defineComponent, h } from 'vue'
import { useRouter } from 'vue-router'
import request from '@/utils/request'
import { Menu } from '@element-plus/icons-vue'

interface Banner { id: number; title: string; imageUrl: string; linkUrl?: string }
interface Category { id: number; name: string; icon?: string }
interface Product { id: number; name: string; subTitle?: string; coverImage: string; price: number }

const router = useRouter()
const banners = ref<Banner[]>([])
const categories = ref<Category[]>([])
const hotProducts = ref<Product[]>([])
const newProducts = ref<Product[]>([])

const ProductCard = defineComponent({
  props: { product: { type: Object as () => Product, required: true } },
  setup(props) {
    return () => h('div', { class: 'product-card', onClick: () => router.push(`/product/${props.product.id}`) }, [
      h('img', { src: props.product.coverImage, class: 'product-img', alt: props.product.name }),
      h('div', { class: 'product-name text-ellipsis-2' }, props.product.name),
      h('div', { class: 'product-price' }, '¥' + props.product.price.toFixed(2))
    ])
  }
})

const goCategory = (id: number) => {
  router.push({ path: '/product', query: { categoryId: id } })
}

onMounted(async () => {
  const res: any = await request.get('/home')
  banners.value = res.banners || []
  categories.value = res.categories || []
  hotProducts.value = res.hotProducts || []
  newProducts.value = res.newProducts || []
})
</script>

<style scoped>
.banner-carousel {
  margin-bottom: 0;
}
.banner-img {
  width: 100%;
  height: 360px;
  object-fit: cover;
}
.section-title {
  font-size: 20px;
  margin-bottom: 16px;
  color: #303133;
  border-left: 4px solid #409eff;
  padding-left: 10px;
}
.category-list {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}
.category-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  width: 90px;
  padding: 16px 8px;
  background: #fff;
  border-radius: 8px;
  cursor: pointer;
  transition: box-shadow 0.2s;
  color: #606266;
  font-size: 13px;
}
.category-item:hover {
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  color: #409eff;
}
.product-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}
:deep(.product-card) {
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: box-shadow 0.2s, transform 0.2s;
}
:deep(.product-card:hover) {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  transform: translateY(-2px);
}
:deep(.product-img) {
  width: 100%;
  height: 200px;
  object-fit: cover;
}
:deep(.product-name) {
  padding: 8px 12px 4px;
  font-size: 14px;
  color: #303133;
  height: 44px;
}
:deep(.product-price) {
  padding: 0 12px 12px;
  font-size: 18px;
  color: #f56c6c;
  font-weight: 600;
}
</style>
