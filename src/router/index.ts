import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const AppLayout = () => import('@/layouts/AppLayout.vue')
const AdminLayout = () => import('@/layouts/AdminLayout.vue')

const routes: RouteRecordRaw[] = [
  { path: '/login', name: 'Login', component: () => import('@/views/app/Login.vue') },
  { path: '/register', name: 'Register', component: () => import('@/views/app/Register.vue') },
  {
    path: '/',
    component: AppLayout,
    children: [
      { path: '', name: 'Home', component: () => import('@/views/app/Home.vue') },
      { path: 'product', name: 'ProductList', component: () => import('@/views/app/ProductList.vue') },
      { path: 'product/:id', name: 'ProductDetail', component: () => import('@/views/app/ProductDetail.vue') },
      { path: 'cart', name: 'Cart', component: () => import('@/views/app/Cart.vue'), meta: { requiresUser: true } },
      { path: 'checkout', name: 'Checkout', component: () => import('@/views/app/Checkout.vue'), meta: { requiresUser: true } },
      { path: 'order', name: 'OrderList', component: () => import('@/views/app/OrderList.vue'), meta: { requiresUser: true } },
      { path: 'order/:orderNo', name: 'OrderDetail', component: () => import('@/views/app/OrderDetail.vue'), meta: { requiresUser: true } },
      { path: 'address', name: 'AddressList', component: () => import('@/views/app/AddressList.vue'), meta: { requiresUser: true } },
      { path: 'address/edit/:id?', name: 'AddressEdit', component: () => import('@/views/app/AddressEdit.vue'), meta: { requiresUser: true } },
      { path: 'favorite', name: 'Favorite', component: () => import('@/views/app/Favorite.vue'), meta: { requiresUser: true } }
    ]
  },
  { path: '/admin/login', redirect: '/login' },
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAdmin: true },
    children: [
      { path: '', redirect: '/admin/dashboard' },
      { path: 'dashboard', name: 'Dashboard', component: () => import('@/views/admin/Dashboard.vue') },
      { path: 'product', name: 'AdminProductList', component: () => import('@/views/admin/ProductList.vue') },
      { path: 'product/add', name: 'AdminProductAdd', component: () => import('@/views/admin/ProductEdit.vue') },
      { path: 'product/edit/:id', name: 'AdminProductEdit', component: () => import('@/views/admin/ProductEdit.vue') },
      { path: 'category', name: 'AdminCategory', component: () => import('@/views/admin/CategoryList.vue') },
      { path: 'order', name: 'AdminOrder', component: () => import('@/views/admin/OrderList.vue') },
      { path: 'user', name: 'AdminUser', component: () => import('@/views/admin/UserList.vue') },
      { path: 'banner', name: 'AdminBanner', component: () => import('@/views/admin/BannerList.vue') }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 })
})

router.beforeEach((to, _from, next) => {
  const token = localStorage.getItem('token')
  const role = localStorage.getItem('role')
  if (to.meta.requiresUser) {
    if (!token) {
      next({ path: '/login' })
      return
    }
  }
  if (to.meta.requiresAdmin) {
    if (!token || role !== 'ADMIN') {
      next({ path: '/login' })
      return
    }
  }
  next()
})

export default router
