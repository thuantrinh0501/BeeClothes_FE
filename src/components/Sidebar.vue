<template>
  <aside
    :class="['sidebar', { collapsed: isCollapsed }]"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <!-- LOGO -->
    <div class="logo-section">
      <img :src="logoSrc" alt="BEE CLOTHES Logo" class="logo-img" />
    </div>

    <!-- MENU -->
    <ul class="menu">
      <li
        v-for="item in filteredMenuItems"
        :key="item.name"
        :class="[
          'menu-item',
          {
            'submenu-parent': item.isSubmenu,
            'active-item': isParentActive(item),
            'is-open': item.isSubmenu && item.isOpen,
          },
        ]"
        @click="toggleItem(item)"
        @mouseleave="handleMenuItemLeave(item)"
      >
        <div class="menu-title">
          <i :class="item.icon"></i>
          <span v-show="!isCollapsed">{{ item.name }}</span>
          <i
            v-if="item.isSubmenu && !isCollapsed"
            class="fas fa-chevron-down ms-auto submenu-icon"
          ></i>
        </div>

        <!-- Submenu -->
        <ul
          v-if="item.isSubmenu && item.isOpen && !isCollapsed"
          class="submenu"
          @mouseenter="handleSubmenuEnter(item)"
        >
          <li
            v-for="child in getFilteredChildren(item)"
            :key="child.name"
            :class="['submenu-item', { 'active-child': isChildActive(child.routeName) }]"
            @click.stop="clickSubItem(item, child)"
          >
            {{ child.name }}
          </li>
        </ul>
      </li>

      <!-- ĐĂNG XUẤT -->
      <li class="menu-item logout-item" @click="confirmLogout">
        <div class="menu-title logout-title">
          <i class="fas fa-sign-out-alt"></i>
          <span v-show="!isCollapsed">Đăng xuất</span>
        </div>
      </li>
    </ul>
  </aside>
</template>

<script setup>
import { ref, computed, watch, inject } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import Swal from 'sweetalert2'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const logoSrc = new URL('../assest/2.jpg', import.meta.url).href
const isCollapsed = ref(true)
const currentProductId = inject('currentProductId', ref(null))

// ======= SIDEBAR COLLAPSE =======
const handleMouseEnter = () => {
  isCollapsed.value = false
  window.dispatchEvent(new CustomEvent('sidebar-state', { detail: { collapsed: false } }))
}

const handleMouseLeave = () => {
  isCollapsed.value = true
  window.dispatchEvent(new CustomEvent('sidebar-state', { detail: { collapsed: true } }))
}

// ======= MENU ITEMS VỚI PHÂN QUYỀN =======
const menuItems = ref([
  { name: 'Trang Chủ', icon: 'fas fa-home', routeName: 'Home', isSubmenu: false },
  { name: 'Thống Kê', icon: 'fas fa-chart-bar', routeName: 'Thống Kê', isSubmenu: false, roles: ['QUAN_LY'] },
  { name: 'Bán Hàng', icon: 'fas fa-shopping-cart', routeName: 'BanHang', isSubmenu: false },
  { name: 'Quản lý hóa đơn', icon: 'fas fa-file-invoice', routeName: 'Quản Lý Hóa Đơn', isSubmenu: false },
  {
    name: 'Quản lý sản phẩm',
    icon: 'fas fa-tshirt',
    isSubmenu: true,
    isOpen: false,
    children: [
      { name: 'Sản phẩm', routeName: 'Sản Phẩm' },
      { name: 'Biến Thể Sản phẩm', routeName: 'Biến thể sản phẩm' },
      { name: 'Kích Cỡ', routeName: 'Kích Cỡ', roles: ['QUAN_LY'] },
      { name: 'Danh Mục', routeName: 'Danh Mục', roles: ['QUAN_LY'] },
      { name: 'Chất liệu', routeName: 'Chất Liệu', roles: ['QUAN_LY'] },
      { name: 'Nhà Sản Xuất', routeName: 'Nhà Sản Xuất', roles: ['QUAN_LY'] },
      { name: 'Màu sắc', routeName: 'Màu Sắc', roles: ['QUAN_LY'] },
      { name: 'Cổ áo', routeName: 'Cổ Áo', roles: ['QUAN_LY'] },
      { name: 'Tay áo', routeName: 'Tay Áo', roles: ['QUAN_LY'] },
      { name: 'Kiểu Dáng', routeName: 'Kiểu Dáng', roles: ['QUAN_LY'] },
      { name: 'Họa Tiết', routeName: 'Họa Tiết', roles: ['QUAN_LY'] },
    ],
  },
  { name: 'Quản lý giảm giá', icon: 'fas fa-tags', routeName: 'GiamGia', isSubmenu: false, roles: ['QUAN_LY'] },
  { name: 'Quản lý nhân viên', icon: 'fas fa-user-circle', routeName: 'NhanVienList', isSubmenu: false, roles: ['QUAN_LY'] },
  {
    name: 'Quản lý khách hàng',
    icon: 'fas fa-user-circle',
    routeName: 'KhachHang',
    isSubmenu: false,roles: ['QUAN_LY']
  },
])

// Lọc menu theo role
const filteredMenuItems = computed(() => {
  return menuItems.value.filter(item => !item.roles || item.roles.includes(authStore.role))
})

// Lọc children submenu theo role
const getFilteredChildren = (item) => {
  if (!item.isSubmenu || !item.children) return []
  return item.children.filter(child => !child.roles || child.roles.includes(authStore.role))
}

// ======= NAVIGATION =======
const navigateTo = (routeName, params = {}) => {
  try {
    router.push({ name: routeName, params })
  } catch {
    window.location.href = '/' + routeName.toLowerCase()
  }
}

const isChildActive = (routeName) => route?.name === routeName
const isParentActive = (item) =>
  item.isSubmenu
    ? item.children?.some((c) => c.routeName === route?.name)
    : item.routeName === route?.name

const toggleItem = (item) => {
  if (item.isSubmenu) item.isOpen = !item.isOpen
  else navigateTo(item.routeName)
}

const handleMenuItemLeave = (item) => {
  if (item.isSubmenu && item.isOpen) setTimeout(() => (item.isOpen = false), 300)
}
const handleSubmenuEnter = (item) => { if (item.isSubmenu) item.isOpen = true }

const clickSubItem = (parent, child) => {
  if (parent.isSubmenu) parent.isOpen = !parent.isOpen
  if (child.routeName === 'Biến thể sản phẩm' && currentProductId.value) {
    router.push({ name: 'Biến thể sản phẩm theo sản phẩm', params: { id: currentProductId.value } })
  } else {
    navigateTo(child.routeName)
  }
}

// ======= LOGOUT =======
const confirmLogout = async () => {
  const result = await Swal.fire({
    title: 'Đăng xuất khỏi hệ thống?',
    text: "Bạn sẽ phải đăng nhập lại để tiếp tục sử dụng!",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#dc2626',
    cancelButtonColor: '#6b7280',
    confirmButtonText: 'Đăng xuất ngay',
    cancelButtonText: 'Hủy bỏ',
    reverseButtons: true,
    heightAuto: false,
    backdrop: `rgba(0,0,0,0.8)`,
    customClass: { popup: 'animated zoomIn faster', confirmButton: 'btn btn-danger mx-2', cancelButton: 'btn btn-secondary mx-2' }
  })
  if (result.isConfirmed) {
    authStore.clearAuth()
    window.dispatchEvent(new Event('auth-change'))
    await Swal.fire({ title: 'Đã đăng xuất!', text: 'Hẹn gặp lại bạn!', icon: 'success', timer: 1500, showConfirmButton: false, customClass: { popup: 'animated fadeOut faster' } })
    router.push('/')
  }
}

// ======= WATCH ROUTE =======
watch(
  () => route?.name,
  (name) => {
    if (!name) return
    menuItems.value.forEach(item => {
      if (item.isSubmenu && item.children?.some(c => c.routeName === name)) item.isOpen = true
    })
  },
  { immediate: true },
)
</script>

<style scoped>
/* GIỮ NGUYÊN 100% STYLE CŨ CỦA BOSS */

/* === SIDEBAR === */
.sidebar {
  width: 240px;
  height: 100vh;
  background: #ffffff;
  color: #1f2937;
  font-family: 'Segoe UI', sans-serif;
  box-shadow: 2px 0 12px rgba(0, 0, 0, 0.08);
  padding: 0;
  transition:
    width 0.3s ease,
    box-shadow 0.3s ease;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 1040;
  overflow-y: auto;
  overflow-x: hidden;
  display: flex;
  flex-direction: column; /* ← Thêm để logout xuống cuối */
}

/* === THU GỌN === */
.sidebar.collapsed {
  width: 70px;
  box-shadow: 1px 0 6px rgba(0, 0, 0, 0.05);
}

/* === LOGO === */
.logo-section {
  height: 50px;
  background: #ffd600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 0 12px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  flex-shrink: 0;
}

.logo-img {
  height: 100px;
  width: auto;
  object-fit: contain;
  transition: height 0.3s ease;
}

.sidebar.collapsed .logo-img {
  height: 30px;
}

.logo-text {
  font-weight: 700;
  font-size: 14px;
  color: #333;
  white-space: nowrap;
  opacity: 1;
  transition: opacity 0.2s ease;
}

.sidebar.collapsed .logo-text {
  opacity: 0;
  display: none;
}

/* === MENU === */
.menu {
  list-style: none;
  padding: 16px 0;
  margin: 0;
  flex: 1; /* ← Đẩy logout xuống dưới */
  display: flex;
  flex-direction: column;
}

/* === ĐĂNG XUẤT MỚI THÊM === */
.logout-item {
  margin-top: auto; /* Đẩy xuống đáy */
  padding: 16px 0;
  border-top: 1px solid #e5e7eb;
}

.logout-title {
  color: #dc2626 !important;
  padding: 12px 20px !important;
}

.logout-title i {
  color: #dc2626 !important;
}

.logout-title:hover {
  background: #fee2e2 !important;
  color: #991b1b !important;
  font-weight: 600;
}

.logout-title:hover i {
  color: #991b1b !important;
}

/* Phần còn lại giữ nguyên 100% */
.menu-item { margin-bottom: 4px; }
.menu-title { display: flex; align-items: center; padding: 12px 20px; font-size: 15px; font-weight: 500; color: #374151; border-radius: 8px; margin: 0 12px; transition: all 0.2s ease; cursor: pointer; white-space: nowrap; }
.menu-title i { font-size: 18px; width: 24px; text-align: center; color: #6b7280; flex-shrink: 0; }
.menu-title span { flex: 1; margin-left: 12px; overflow: hidden; text-overflow: ellipsis; opacity: 1; transition: opacity 0.2s ease; }
.sidebar.collapsed .menu-title span { opacity: 0; }
.submenu-icon { font-size: 12px; transition: transform 0.2s; flex-shrink: 0; }
.is-open .submenu-icon { transform: rotate(180deg); }
.sidebar.collapsed .menu-title { justify-content: center; padding: 12px; }
.sidebar.collapsed .menu-title i { margin: 0; font-size: 20px; }
.menu-title:hover { background: #ffd600; color: #333; font-weight: 600; }
.menu-title:hover i { color: #333; }
.menu-item.active-item > .menu-title,
.menu-item.is-open > .menu-title {
  background: #ffd600;
  color: #333;
  border-left: 4px solid #f0a500;
  font-weight: 600;
}
.menu-item.active-item > .menu-title i,
.menu-item.is-open > .menu-title i { color: #333; }
.submenu { list-style: none; padding: 0; margin: 4px 12px 8px; max-height: 0; overflow: hidden; transition: max-height 0.3s ease, padding 0.3s ease; }
.is-open > .submenu { max-height: 600px; padding: 8px 0; }
.submenu-item { padding: 10px 16px 10px 48px; font-size: 14px; color: #4b5563; border-radius: 6px; margin: 2px 8px; cursor: pointer; transition: all 0.2s ease; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.submenu-item:hover { background: #ffd600; color: #333; font-weight: 600; }
.submenu-item.active-child { background: #ffd600; color: #333; font-weight: 600; border-left: 3px solid #f0a500; }
.sidebar::-webkit-scrollbar { width: 6px; }
.sidebar::-webkit-scrollbar-track { background: transparent; }
.sidebar::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 3px; }
.sidebar::-webkit-scrollbar-thumb:hover { background: #9ca3af; }
@media (max-width: 768px) {
  .sidebar { width: 0; padding: 0; }
  .sidebar:hover { width: 240px; }
}
</style>