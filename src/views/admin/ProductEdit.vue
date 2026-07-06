<template>
  <div v-loading="loading">
    <el-page-header @back="router.back()" title="返回" :content="isEdit ? '编辑商品' : '新增商品'" class="page-header" />
    <el-card>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px" style="max-width: 800px">
        <el-divider content-position="left">基础信息</el-divider>
        <el-form-item label="商品名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入商品名称" />
        </el-form-item>
        <el-form-item label="副标题" prop="subTitle">
          <el-input v-model="form.subTitle" placeholder="请输入副标题" />
        </el-form-item>
        <el-form-item label="分类" prop="categoryId">
          <el-select v-model="form.categoryId" placeholder="请选择分类" style="width: 240px">
            <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="封面图" prop="coverImage">
          <el-input v-model="form.coverImage" placeholder="请输入图片URL" />
        </el-form-item>
        <el-form-item label="价格" prop="price">
          <el-input-number v-model="form.price" :min="0" :precision="2" />
        </el-form-item>
        <el-form-item label="库存" prop="stock">
          <el-input-number v-model="form.stock" :min="0" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">上架</el-radio>
            <el-radio :value="0">下架</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="标记">
          <el-checkbox v-model="form.isHot" :true-value="1" :false-value="0">热销</el-checkbox>
          <el-checkbox v-model="form.isNew" :true-value="1" :false-value="0">新品</el-checkbox>
        </el-form-item>

        <el-divider content-position="left">商品详情</el-divider>
        <el-form-item label="详情图URL">
          <el-input v-model="detail.detailImages" type="textarea" :rows="2" placeholder="多张图用英文逗号分隔" />
        </el-form-item>
        <el-form-item label="材质">
          <el-input v-model="detail.material" />
        </el-form-item>
        <el-form-item label="尺寸信息">
          <el-input v-model="detail.sizeInfo" />
        </el-form-item>
        <el-form-item label="颜色信息">
          <el-input v-model="detail.colorInfo" />
        </el-form-item>
        <el-form-item label="风格信息">
          <el-input v-model="detail.styleInfo" />
        </el-form-item>
        <el-form-item label="图文描述">
          <el-input v-model="detail.description" type="textarea" :rows="4" />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="submitting" @click="handleSubmit">保存</el-button>
          <el-button @click="router.back()">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import request from '@/utils/request'
import { ElMessage, type FormInstance } from 'element-plus'

const route = useRoute()
const router = useRouter()
const formRef = ref<FormInstance>()
const loading = ref(false)
const submitting = ref(false)
const categories = ref<any[]>([])

const isEdit = computed(() => !!route.params.id)

const form = reactive({
  name: '',
  subTitle: '',
  categoryId: undefined as number | undefined,
  coverImage: '',
  price: 0,
  stock: 0,
  status: 1,
  isHot: 0,
  isNew: 0
})

const detail = reactive({
  detailImages: '',
  material: '',
  sizeInfo: '',
  colorInfo: '',
  styleInfo: '',
  description: ''
})

const rules = {
  name: [{ required: true, message: '请输入商品名称', trigger: 'blur' }],
  categoryId: [{ required: true, message: '请选择分类', trigger: 'change' }],
  coverImage: [{ required: true, message: '请输入封面图URL', trigger: 'blur' }],
  price: [{ required: true, message: '请输入价格', trigger: 'blur' }]
}

const loadData = async () => {
  if (!isEdit.value) return
  loading.value = true
  try {
    const res: any = await request.get(`/admin/product/${route.params.id}`)
    Object.assign(form, { id: res.id, name: res.name, subTitle: res.subTitle, categoryId: res.categoryId, coverImage: res.coverImage, price: res.price, stock: res.stock, status: res.status, isHot: res.isHot, isNew: res.isNew })
    Object.assign(detail, { detailImages: res.detailImages || '', material: res.material || '', sizeInfo: res.sizeInfo || '', colorInfo: res.colorInfo || '', styleInfo: res.styleInfo || '', description: res.description || '' })
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  await formRef.value?.validate()
  submitting.value = true
  try {
    const payload: any = { ...form, detail }
    if (isEdit.value) {
      payload.id = Number(route.params.id)
      await request.put('/admin/product/update', payload)
    } else {
      await request.post('/admin/product/add', payload)
    }
    ElMessage.success('保存成功')
    router.push('/admin/product')
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  loadData()
  request.get('/category/list').then((res: any) => (categories.value = res || []))
})
</script>

<style scoped>
.page-header {
  margin-bottom: 16px;
}
</style>
