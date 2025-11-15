// store/auth.js
import { defineStore } from 'pinia'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || null,
    role: localStorage.getItem('role') || null,
    user: JSON.parse(localStorage.getItem('user') || 'null'),
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    isQuanLy: (state) => state.role === 'QUAN_LY',
    isNhanVien: (state) => state.role === 'NHAN_VIEN',
    getRole: (state) => state.role,
    getUser: (state) => state.user,
  },

  actions: {
    setAuth(data) {
      this.token = data.token
      this.role = data.role
      this.user = {
        id: data.id,
        maNhanVien: data.maNhanVien,
        tenNhanVien: data.tenNhanVien,
        email: data.email,
        soDienThoai: data.soDienThoai,
        anhNhanVien: data.anhNhanVien,
      }

      // Lưu vào localStorage
      localStorage.setItem('token', data.token)
      localStorage.setItem('role', data.role)
      localStorage.setItem('user', JSON.stringify(this.user))
    },

    clearAuth() {
      this.token = null
      this.role = null
      this.user = null

      localStorage.removeItem('token')
      localStorage.removeItem('role')
      localStorage.removeItem('user')
    },

    // Kiểm tra quyền truy cập
    hasPermission(requiredRole) {
      if (!requiredRole) return true
      if (Array.isArray(requiredRole)) {
        return requiredRole.includes(this.role)
      }
      return this.role === requiredRole
    },
  },
})