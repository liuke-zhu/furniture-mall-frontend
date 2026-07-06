import { defineStore } from 'pinia'
import request from '@/utils/request'

export interface CartItem {
  id: number
  productId: number
  productName: string
  coverImage: string
  price: number
  quantity: number
  checked: number
}

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: [] as CartItem[],
    count: 0
  }),
  actions: {
    async fetchCart() {
      try {
        const res: any = await request.get('/cart/list')
        this.items = res || []
        this.count = this.items.reduce((sum, item) => sum + item.quantity, 0)
      } catch {
        this.items = []
        this.count = 0
      }
    },
    clear() {
      this.items = []
      this.count = 0
    }
  }
})
