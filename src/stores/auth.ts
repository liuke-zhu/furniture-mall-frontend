import { defineStore } from 'pinia'
import request from '@/utils/request'

interface UserInfo {
  userId: number
  username: string
  nickname: string
  role: string
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    role: localStorage.getItem('role') || '',
    userInfo: JSON.parse(localStorage.getItem('userInfo') || 'null') as UserInfo | null
  }),
  getters: {
    isLoggedIn: (state) => !!state.token,
    isAdmin: (state) => state.role === 'ADMIN',
    isUser: (state) => state.role === 'USER'
  },
  actions: {
    async login(data: { username: string; password: string }) {
      const res: any = await request.post('/auth/login', data)
      this.token = res.token
      this.role = res.role
      this.userInfo = { userId: res.userId, username: res.username, nickname: res.nickname, role: res.role }
      localStorage.setItem('token', res.token)
      localStorage.setItem('role', res.role)
      localStorage.setItem('userInfo', JSON.stringify(this.userInfo))
    },
    async adminLogin(data: { username: string; password: string }) {
      const res: any = await request.post('/admin/auth/login', data)
      this.token = res.token
      this.role = res.role
      this.userInfo = { userId: res.userId, username: res.username, nickname: res.nickname, role: res.role }
      localStorage.setItem('token', res.token)
      localStorage.setItem('role', res.role)
      localStorage.setItem('userInfo', JSON.stringify(this.userInfo))
    },
    async register(data: { username: string; password: string; confirmPassword: string; phone: string }) {
      await request.post('/auth/register', data)
    },
    logout() {
      this.token = ''
      this.role = ''
      this.userInfo = null
      localStorage.removeItem('token')
      localStorage.removeItem('role')
      localStorage.removeItem('userInfo')
    }
  }
})
