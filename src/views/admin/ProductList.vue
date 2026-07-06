<template>
  <div>
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="商品名称" clearable style="width: 200px" @keyup.enter="loadData(1)" />
      <el-select v-model="categoryId" placeholder="分类" clearable style="width: 140px" @change="loadData(1)">
        <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
      </el-select>
      <el-select v-model="status" placeholder="状态" clearable style="width: 120px" @change="loadData(1)">
        <el-option label="上架" :value="1" />
        <el-option label="下架" :value="0" />
        <el-option label="已删除" :value="2" />
      </el-select>
      <el-button type="primary" @click="loadData(1)">查询</el-button>
      <el-button type="success" :icon="Plus" @click="router.push('/admin/product/add')">新增商品</el-button>
    </div>

    <el-table :data="list" v-loading="loading" border>
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column label="图片" width="90">
        <template #default="{ row }"><img :src="row.coverImage" class="thumb" /></template>
      </el-table-column>
      <el-table-column prop="name" label="商品名称" min-width="180" show-overflow-tooltip />
      <el-table-column prop="price" label="价格" width="100"><template #default="{ row }">¥{{ row.price.toFixed(2) }}</template></el-table-column>
      <el-table-column prop="stock" label="库存" width="80" />
      <el-table-column prop="sales" label="销量" width="80" />
      <el-table-column label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : (row.status === 0 ? 'warning' : 'info')">
            {{ ({ 0: '下架', 1: '上架', 2: '已删除' } as any)[row.status] }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="240" fixed="right">
        <template #default="{ row }">
          <el-button text type="primary" @click="router.push(`/admin/product/edit/${row.id}`)">编辑</el-button>
          <el-button text :type="row.status === 1 ? 'warning' : 'success'" @click="toggleStatus(row)">{{ row.status === 1 ? '下架' : '上架' }}</el-button>
          <el-button text type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      v-model:current-page="pageNum"
      :page-size="pageSize"
      :total="total"
      layout="total, prev, pager, next"
      @current-change="loadData()"
      class="pager"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import request from '@/utils/request'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'

const router = useRouter()
const list = ref<any[]>([])
const loading = ref(true)
const pageNum = ref(1)
const pageSize = 10
const total = ref(0)
const keyword = ref('')
const categoryId = ref<number | undefined>(undefined)
const status = ref<number | undefined>(undefined)
const categories = ref<any[]>([])

const loadData = async (resetPage?: number) => {
  if (resetPage) pageNum.value = resetPage
  loading.value = true
  try {
    const params: any = { pageNum: pageNum.value, pageSize }
    if (keyword.value) params.keyword = keyword.value
    if (categoryId.value !== undefined) params.categoryId = categoryId.value
    if (status.value !== undefined) params.status = status.value
    const res: any = await request.get('/admin/product/page', { params })
    list.value = res.list || []
    total.value = res.total || 0
  } finally {
    loading.value = false
  }
}

const loadCategories = async () => {
  categories.value = await request.get('/category/list')
}

const toggleStatus = async (row: any) => {
  const newStatus = row.status === 1 ? 0 : 1
  await request.put(`/admin/product/status/${row.id}`, { status: newStatus })
  ElMessage.success(newStatus === 1 ? '已上架' : '已下架')
  loadData()
}

const remove = async (row: any) => {
  await ElMessageBox.confirm(`确定要删除商品「${row.name}」吗？`, '提示', { type: 'warning' })
  await request.delete(`/admin/product/delete/${row.id}`)
  ElMessage.success('删除成功')
  loadData()
}

onMounted(() => {
  loadData()
  loadCategories()
})
</script>

<style scoped>
.toolbar {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}
.thumb {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 4px;
}
.pager {
  margin-top: 16px;
  justify-content: flex-end;
  display: flex;
}
</style>
