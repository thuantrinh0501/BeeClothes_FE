// directives/permission.js
import { useAuthStore } from '../stores/auth'

export const permission = {
  mounted(el, binding) {
    const authStore = useAuthStore()
    const requiredRole = binding.value

    if (!requiredRole) {
      return
    }

    const hasPermission = authStore.hasPermission(requiredRole)

    if (!hasPermission) {
      // Ẩn element nếu không có quyền
      el.style.display = 'none'
      
      // Hoặc có thể remove element hoàn toàn
      // el.parentNode && el.parentNode.removeChild(el)
    }
  },
  
  updated(el, binding) {
    const authStore = useAuthStore()
    const requiredRole = binding.value

    if (!requiredRole) {
      el.style.display = ''
      return
    }

    const hasPermission = authStore.hasPermission(requiredRole)

    if (!hasPermission) {
      el.style.display = 'none'
    } else {
      el.style.display = ''
    }
  }
}

// main.js - Đăng ký directive
// import { permission } from './directives/permission'
// app.directive('permission', permission)