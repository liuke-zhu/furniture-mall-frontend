<template>
  <div>
    <div class="toolbar">
      <el-input v-model="orderNo" placeholder="订单号" clearable style="width: 220px" @keyup.enter="loadData(1)" />
      <el-select v-model="status" placeholder="订单状态" clearable style="width: 140px" @change="loadData(1)">
        <el-option label="待付款" :value="0" />
        <el-option label="待发货" :value="1" />
        <el-option label="待收货" :value="2" />
        <el-option label="已完成" :value="3" />
        <el-option label="已关闭" :value="4" />
      </el-select>
      <el-button type="primary" @click="loadData(1)">查询</el-button>
    </div>

    <el-table :data="list" v-loading="loading" border>
      <el-table-column prop="orderNo" label="订单号" width="180" />
      <el-table-column prop="username" label="用户" width="120" />
      <el-table-column prop="payAmount" label="金额" width="100"><template #default="{ row }">¥{{ row.payAmount.toFixed(2) }}</template></el-table-column>
      <el-table-column label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="statusType(row.orderStatus)">{{ statusText(row.orderStatus) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="receiverName" label="收货人" width="100" />
      <el-table-column prop="receiverPhone" label="电话" width="130" />
      <el-table-column prop="createTime" label="下单时间" width="170" />
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button text type="primary" @click="viewDetail(row)">详情</el-button>
          <el-button v-if="row.orderStatus === 1" text type="success" @click="ship(row)">发货</el-button>
          <el-button v-if="row.orderStatus !== 3 && row.orderStatus !== 4" text type="danger" @click="close(row)">关闭</el-button>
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

    <el-dialog v-model="detailVisible" title="订单详情" width="600px">
      <el-descriptions :column="1" border v-if="detail">
        <el-descriptions-item label="订单号">{{ detail.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="用户">{{ detail.username }}</el-descriptions-item>
        <el-descriptions-item label="订单状态">{{ statusText(detail.orderStatus) }}</el-descriptions-item>
        <el-descriptions-item label="订单金额">¥{{ detail.payAmount?.toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="收货人">{{ detail.receiverName }} {{ detail.receiverPhone }}</el-descriptions-item>
        <el-descriptions-item label="收货地址">{{ detail.receiverAddress }}</el-descriptions-item>
        <el-descriptions-item label="下单时间">{{ detail.createTime }}</el-descriptions-item>
        <el-descriptions-item label="商品">
          <div v-for="item in detail.items" :key="item.productId" class="detail-item">
            {{ item.productName }} × {{ item.quantity }} = ¥{{ item.totalPrice.toFixed(2) }}
          </div>
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import request from '@/utils/request'
import { ElMessage, ElMessageBox } from 'element-plus'

const list = ref<any[]>([])
const loading = ref(true)
const pageNum = ref(1)
const pageSize = 10
const total = ref(0)
const orderNo = ref('')
const status = ref<number | undefined>(undefined)
const detailVisible = ref(false)
const detail = ref<any>(null)

const statusText = (s: number) => ['待付款', '待发货', '待收货', '已完成', '已关闭'][s] || '未知'
const statusType = (s: number): any => (['warning', 'primary', 'primary', 'success', 'info'][s] || 'info')

const loadData = async (resetPage?: number) => {
  if (resetPage) pageNum.value = resetPage
  loading.value = true
  try {
    const params: any = { pageNum: pageNum.value, pageSize }
    if (orderNo.value) params.orderNo = orderNo.value
    if (status.value !== undefined) params.status = status.value
    const res: any = await request.get('/admin/order/page', { params })
    list.value = res.list || []
    total.value = res.total || 0
  } finally {
    loading.value = false
  }
}

const viewDetail = async (row: any) => {
  detail.value = await request.get(`/admin/order/${row.orderNo}`)
  detailVisible.value = true
}

const ship = async (row: any) => {
  await ElMessageBox.confirm(`确定要发货订单「${row.orderNo}」吗？`, '提示', { type: 'warning' })
  await request.put(`/admin/order/ship/${row.orderNo}`)
  ElMessage.success('发货成功')
  loadData()
}

const close = async (row: any) => {
  await ElMessageBox.confirm(`确定要关闭订单「${row.orderNo}」吗？库存将回滚。`, '提示', { type: 'warning' })
  await request.put(`/admin/order/close/${row.orderNo}`)
  ElMessage.success('订单已关闭')
  loadData()
}

onMounted(loadData)
</script>

<style scoped>
.toolbar {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}
.pager {
  margin-top: 16px;
  justify-content: flex-end;
  display: flex;
}
.detail-item {
  line-height: 1.8;
  font-size: 13px;
}
</style>
