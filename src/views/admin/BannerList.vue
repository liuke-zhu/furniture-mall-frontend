<template>
  <div>
    <div class="toolbar">
      <el-button type="success" :icon="Plus" @click="openDialog()">新增Banner</el-button>
    </div>
    <el-table :data="list" v-loading="loading" border>
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column label="图片" width="120">
        <template #default="{ row }"><img :src="row.imageUrl" class="thumb" /></template>
      </el-table-column>
      <el-table-column prop="title" label="标题" />
      <el-table-column prop="linkUrl" label="链接" show-overflow-tooltip />
      <el-table-column prop="sort" label="排序" width="80" />
      <el-table-column label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'warning'">{{ row.status === 1 ? '启用' : '禁用' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="220">
        <template #default="{ row }">
          <el-button text type="primary" @click="openDialog(row)">编辑</el-button>
          <el-button text :type="row.status === 1 ? 'warning' : 'success'" @click="toggleStatus(row)">{{ row.status === 1 ? '禁用' : '启用' }}</el-button>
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

    <el-dialog v-model="dialogVisible" :title="editForm.id ? '编辑Banner' : '新增Banner'" width="500px">
      <el-form ref="formRef" :model="editForm" :rules="rules" label-width="80px">
        <el-form-item label="标题" prop="title">
          <el-input v-model="editForm.title" />
        </el-form-item>
        <el-form-item label="图片URL" prop="imageUrl">
          <el-input v-model="editForm.imageUrl" />
        </el-form-item>
        <el-form-item label="链接URL">
          <el-input v-model="editForm.linkUrl" placeholder="可选" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="editForm.sort" :min="0" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="editForm.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import request from '@/utils/request'
import { ElMessage, ElMessageBox, type FormInstance } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'

const list = ref<any[]>([])
const loading = ref(true)
const pageNum = ref(1)
const pageSize = 10
const total = ref(0)
const dialogVisible = ref(false)
const submitting = ref(false)
const formRef = ref<FormInstance>()

const editForm = reactive({ id: undefined as number | undefined, title: '', imageUrl: '', linkUrl: '', sort: 0, status: 1 })
const rules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  imageUrl: [{ required: true, message: '请输入图片URL', trigger: 'blur' }]
}

const loadData = async () => {
  loading.value = true
  try {
    const res: any = await request.get('/admin/banner/page', { params: { pageNum: pageNum.value, pageSize } })
    list.value = res.list || []
    total.value = res.total || 0
  } finally {
    loading.value = false
  }
}

const openDialog = (row?: any) => {
  if (row) {
    Object.assign(editForm, row)
  } else {
    Object.assign(editForm, { id: undefined, title: '', imageUrl: '', linkUrl: '', sort: 0, status: 1 })
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  await formRef.value?.validate()
  submitting.value = true
  try {
    if (editForm.id) {
      await request.put('/admin/banner/update', editForm)
    } else {
      await request.post('/admin/banner/add', editForm)
    }
    ElMessage.success('保存成功')
    dialogVisible.value = false
    loadData()
  } finally {
    submitting.value = false
  }
}

const toggleStatus = async (row: any) => {
  await request.put(`/admin/banner/status/${row.id}`, { status: row.status === 1 ? 0 : 1 })
  ElMessage.success('操作成功')
  loadData()
}

const remove = async (row: any) => {
  await ElMessageBox.confirm(`确定要删除Banner「${row.title}」吗？`, '提示', { type: 'warning' })
  await request.delete(`/admin/banner/delete/${row.id}`)
  ElMessage.success('删除成功')
  loadData()
}

onMounted(loadData)
</script>

<style scoped>
.toolbar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 16px;
}
.thumb {
  width: 100px;
  height: 50px;
  object-fit: cover;
  border-radius: 4px;
}
.pager {
  margin-top: 16px;
  justify-content: flex-end;
  display: flex;
}
</style>
