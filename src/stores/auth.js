// store/auth.js
import { defineStore } from 'pinia'
import { v4 as uuidv4 } from 'uuid'

let TAB_ID = sessionStorage.getItem('TAB_ID')
if (!TAB_ID) {
  TAB_ID = uuidv4()
  sessionStorage.setItem('TAB_ID', TAB_ID)
}

const LS_KEY = 'auth_tabs'

function getTabAuth() {
  const allTabs = JSON.parse(localStorage.getItem(LS_KEY) || '{}')
  return allTabs[TAB_ID] || { token: null, role: null, user: null }
}

function setTabAuth(authData) {
  const allTabs = JSON.parse(localStorage.getItem(LS_KEY) || '{}')
  allTabs[TAB_ID] = authData
  localStorage.setItem(LS_KEY, JSON.stringify(allTabs))
}

function clearTabAuth() {
  const allTabs = JSON.parse(localStorage.getItem(LS_KEY) || '{}')
  delete allTabs[TAB_ID]
  localStorage.setItem(LS_KEY, JSON.stringify(allTabs))
}

export const useAuthStore = defineStore('auth', {
  state: () => getTabAuth(),

  getters: {
    isAuthenticated: (state) => !!state.token,
    getRole: (state) => state.user?.role || state.role,
    getToken: (state) => state.token,
    isQuanLy() {
      return this.getRole === 'QUAN_LY'
    },
    isNhanVien() {
      return this.getRole === 'NHAN_VIEN'
    },
    getUser: (state) => state.user,
    getGioiTinh: (state) => state.user?.gioiTinh || null, // ✅ Thêm getter giới tính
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
  role: data.role,
  // Ép về number luôn để tránh lỗi string "0"/"1"
  gioiTinh: data.gioiTinh != null ? Number(data.gioiTinh) : (data.gioi_tinh != null ? Number(data.gioi_tinh) : null)
}

      setTabAuth({ token: this.token, role: this.role, user: this.user })

      // Đồng bộ token ra key riêng để Axios lấy
      localStorage.setItem('token', this.token)
    },

    clearAuth() {
      this.token = null
      this.role = null
      this.user = null
      clearTabAuth()
      localStorage.removeItem('token')
    },

    hasPermission(requiredRole) {
      const role = this.getRole
      if (!requiredRole) return true
      if (Array.isArray(requiredRole)) return requiredRole.includes(role)
      return role === requiredRole
    },

    loadAuth() {
      const tabAuth = getTabAuth()
      this.token = tabAuth.token
      this.role = tabAuth.role
      this.user = tabAuth.user
      if (this.token) localStorage.setItem('token', this.token)
    },
  },
})
