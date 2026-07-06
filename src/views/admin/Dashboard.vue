<template>
  <div class="dashboard" v-loading="loading">
    <div class="stat-cards">
      <el-card class="stat-card" shadow="hover">
        <div class="stat-item">
          <div class="stat-label">今日销售额</div>
          <div class="stat-value price">¥{{ overview.todaySales?.toFixed(2) || '0.00' }}</div>
        </div>
      </el-card>
      <el-card class="stat-card" shadow="hover">
        <div class="stat-item">
          <div class="stat-label">今日订单数</div>
          <div class="stat-value">{{ overview.todayOrderCount || 0 }}</div>
        </div>
      </el-card>
      <el-card class="stat-card" shadow="hover">
        <div class="stat-item">
          <div class="stat-label">总用户数</div>
          <div class="stat-value">{{ overview.totalUserCount || 0 }}</div>
        </div>
      </el-card>
      <el-card class="stat-card" shadow="hover">
        <div class="stat-item">
          <div class="stat-label">在售商品</div>
          <div class="stat-value">{{ overview.totalProductCount || 0 }}</div>
        </div>
      </el-card>
      <el-card class="stat-card" shadow="hover">
        <div class="stat-item">
          <div class="stat-label">待发货订单</div>
          <div class="stat-value warn">{{ overview.pendingShipCount || 0 }}</div>
        </div>
      </el-card>
    </div>

    <div class="chart-row">
      <el-card class="chart-card" shadow="hover">
        <template #header>近 7 天销售趋势</template>
        <div class="bar-chart">
          <div v-for="item in salesTrend" :key="item.date" class="bar-col">
            <div class="bar-value">¥{{ Number(item.sales).toFixed(0) }}</div>
            <div class="bar-wrap">
              <div class="bar" :style="{ height: barHeight(item.sales, maxSales) + 'px' }"></div>
            </div>
            <div class="bar-label">{{ item.date.slice(5) }}</div>
          </div>
        </div>
      </el-card>

      <el-card class="chart-card" shadow="hover">
        <template #header>订单状态分布</template>
        <div class="status-list">
          <div v-for="item in orderStatus" :key="item.orderStatus" class="status-row">
            <span class="status-name">{{ statusText(item.orderStatus) }}</span>
            <el-progress :percentage="statusPercent(item.count)" :stroke-width="18" :color="statusColor(item.orderStatus)" />
            <span class="status-count">{{ item.count }}</span>
          </div>
        </div>
      </el-card>
    </div>

    <el-card class="chart-card" shadow="hover">
      <template #header>近 7 天用户增长</template>
      <div class="bar-chart">
        <div v-for="item in userGrowth" :key="item.date" class="bar-col">
          <div class="bar-value">{{ item.newUsers }}</div>
          <div class="bar-wrap">
            <div class="bar green" :style="{ height: barHeight(item.newUsers, maxNewUsers) + 'px' }"></div>
          </div>
          <div class="bar-label">{{ item.date.slice(5) }}</div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import request from '@/utils/request'

const loading = ref(true)
const overview = ref<any>({})
const salesTrend = ref<any[]>([])
const orderStatus = ref<any[]>([])
const userGrowth = ref<any[]>([])

const maxSales = computed(() => Math.max(1, ...salesTrend.value.map((i) => Number(i.sales))))
const maxNewUsers = computed(() => Math.max(1, ...userGrowth.value.map((i) => Number(i.newUsers))))
const totalOrders = computed(() => Math.max(1, orderStatus.value.reduce((s, i) => s + Number(i.count), 0)))

const statusText = (s: number) => ['待付款', '待发货', '待收货', '已完成', '已关闭'][s] || '未知'
const statusColor = (s: number) => (['#e6a23c', '#409eff', '#409eff', '#67c23a', '#909399'][s] || '#909399')
const statusPercent = (count: number) => Math.round((count / totalOrders.value) * 100)
const barHeight = (val: number, max: number) => Math.max(4, (val / max) * 140)

onMounted(async () => {
  loading.value = true
  try {
    const [ov, st, os, ug] = await Promise.all([
      request.get('/admin/dashboard/overview'),
      request.get('/admin/dashboard/sales-trend'),
      request.get('/admin/dashboard/order-status'),
      request.get('/admin/dashboard/user-growth')
    ]) as any[]
    overview.value = ov
    salesTrend.value = st
    orderStatus.value = os
    userGrowth.value = ug
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.stat-cards {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}
.stat-label {
  color: #909399;
  font-size: 13px;
  margin-bottom: 8px;
}
.stat-value {
  font-size: 26px;
  font-weight: 700;
  color: #303133;
}
.stat-value.warn {
  color: #e6a23c;
}
.chart-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 20px;
}
.bar-chart {
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  height: 200px;
  padding: 10px 0;
}
.bar-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
}
.bar-value {
  font-size: 12px;
  color: #606266;
  margin-bottom: 4px;
}
.bar-wrap {
  height: 150px;
  display: flex;
  align-items: flex-end;
  width: 40px;
}
.bar {
  width: 100%;
  background: #409eff;
  border-radius: 4px 4px 0 0;
  transition: height 0.3s;
}
.bar.green {
  background: #67c23a;
}
.bar-label {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}
.status-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.status-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.status-name {
  width: 70px;
  font-size: 14px;
  color: #606266;
}
.status-row :deep(.el-progress) {
  flex: 1;
}
.status-count {
  width: 40px;
  text-align: right;
  font-weight: 600;
}
</style>
