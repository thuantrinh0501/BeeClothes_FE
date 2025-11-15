<template>
  <div id="app">
    <!-- CHỈ HIỆN HEADER + SIDEBAR KHI ĐÃ ĐĂNG NHẬP -->
    <template v-if="isLoggedIn">
      <Header :style="headerStyle" />
      <Sidebar />
      <main :style="mainStyle">
        <router-view />
      </main>
    </template>

    <!-- TRƯỚC KHI ĐĂNG NHẬP: CHỈ HIỆN ROUTER-VIEW (tức là trang Login) -->
    <template v-else>
      <router-view />
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import Header from '@/components/Header.vue'
import Sidebar from '@/components/Sidebar.vue'

const router = useRouter()

// Kiểm tra trạng thái đăng nhập
const isLoggedIn = ref(!!localStorage.getItem('token'))

// Cập nhật lại khi token thay đổi (sau khi login/logout)
const checkLoginStatus = () => {
  isLoggedIn.value = !!localStorage.getItem('token')
}

// Lắng nghe sự kiện login/logout từ bất kỳ đâu (Login.vue sẽ dispatch)
const handleAuthChange = () => {
  checkLoginStatus()
  
  // Sau khi login → tự động vào /home
  if (isLoggedIn.value && router.currentRoute.value.path === '/') {
    router.push('/home')
  }
}

onMounted(() => {
  window.addEventListener('auth-change', handleAuthChange)
  checkLoginStatus() // kiểm tra ngay khi load
})

onUnmounted(() => {
  window.removeEventListener('auth-change', handleAuthChange)
})

// === Sidebar collapse (giữ nguyên logic cũ) ===
const isSidebarCollapsed = ref(true)

const headerStyle = computed(() => ({
  position: 'fixed',
  top: 0,
  left: isSidebarCollapsed.value ? '70px' : '240px',
  width: `calc(100% - ${isSidebarCollapsed.value ? '70px' : '240px'})`,
  height: '50px',
  zIndex: 1000,
  transition: 'left 0.3s ease, width 0.3s ease',
}))

const mainStyle = computed(() => ({
  marginTop: '50px',
  marginLeft: isSidebarCollapsed.value ? '70px' : '240px',
  padding: '20px',
  marginRight: '1px',
  transition: 'margin-left 0.3s ease',
  minHeight: 'calc(100vh - 50px)',
  background: '#f5f5f5',
}))

// Lắng nghe sidebar collapse
const handleSidebarState = (event) => {
  isSidebarCollapsed.value = event.detail.collapsed
}

onMounted(() => {
  window.addEventListener('sidebar-state', handleSidebarState)
})

onUnmounted(() => {
  window.removeEventListener('sidebar-state', handleSidebarState)
})
</script>

<style scoped>
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
}
</style>