// composables/usePermission.js
import { computed } from 'vue'
import { useAuthStore } from '../stores/auth'

export function usePermission() {
  const authStore = useAuthStore()

  // Kiểm tra có phải Quản lý không
  const isQuanLy = computed(() => authStore.isQuanLy)

  // Kiểm tra có phải Nhân viên không
  const isNhanVien = computed(() => authStore.isNhanVien)

  // Kiểm tra có quyền cụ thể không
  const hasPermission = (requiredRole) => {
    return authStore.hasPermission(requiredRole)
  }

  // Kiểm tra có một trong các quyền không
  const hasAnyPermission = (roles) => {
    if (!Array.isArray(roles)) return false
    return roles.includes(authStore.role)
  }

  // Kiểm tra có tất cả các quyền không (dùng cho tương lai nếu có nhiều role phức tạp)
  const hasAllPermissions = (roles) => {
    if (!Array.isArray(roles)) return false
    // Hiện tại mỗi user chỉ có 1 role, nên logic này đơn giản
    return roles.includes(authStore.role)
  }

  // ✅ QUYỀN CRUD - CHỈ QUẢN LÝ MỚI CÓ
  const canCreate = computed(() => authStore.isQuanLy)
  const canEdit = computed(() => authStore.isQuanLy)
  const canDelete = computed(() => authStore.isQuanLy)
  const canUpdate = computed(() => authStore.isQuanLy)
  const canExport = computed(() => authStore.isQuanLy)
  const canImport = computed(() => authStore.isQuanLy)

  return {
    isQuanLy,
    isNhanVien,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    // CRUD permissions
    canCreate,
    canEdit,
    canDelete,
    canUpdate,
    canExport,
    canImport
  }
}