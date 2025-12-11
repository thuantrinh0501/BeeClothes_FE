<template>
  <div id="app">
    <!-- CHỈ HIỆN HEADER + SIDEBAR KHI ĐÃ ĐĂNG NHẬP -->
    <template v-if="isLoggedIn">
      <Header :style="headerStyle" />
      <Sidebar />
      <main :style="mainStyle">
        <router-view v-slot="{ Component }">
          <!-- Route cần giữ trạng thái -->
          <keep-alive>
            <component v-if="$route.meta.keepAlive" :is="Component" />
          </keep-alive>
          <!-- Các route khác không giữ trạng thái -->
          <component v-if="!$route.meta.keepAlive" :is="Component" />
        </router-view>
      </main>
    </template>

    <!-- TRƯỚC KHI ĐĂNG NHẬP: CHỈ HIỆN ROUTER-VIEW (Login) -->
    <template v-else>
      <router-view />
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import Header from '@/components/Header.vue'
import Sidebar from '@/components/Sidebar.vue'

const router = useRouter()
const authStore = useAuthStore()

// Kiểm tra trạng thái đăng nhập dựa trên Pinia Store
const isLoggedIn = ref(authStore.isAuthenticated)

// Khi auth thay đổi, update UI
const handleAuthChange = () => {
  isLoggedIn.value = authStore.isAuthenticated

  // Nếu logout, đưa về trang login
  if (!isLoggedIn.value) {
    router.push('/')
  }
  // Nếu login trên trang login, chuyển đến /home
  else if (isLoggedIn.value && router.currentRoute.value.path === '/') {
    router.push('/home')
  }
}

// Sidebar collapse
const isSidebarCollapsed = ref(true)
const handleSidebarState = (event) => {
  isSidebarCollapsed.value = event.detail.collapsed
}

// Styles động cho Header & Main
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

// Mount / Unmount
onMounted(() => {
  window.addEventListener('auth-change', handleAuthChange)
  window.addEventListener('sidebar-state', handleSidebarState)
})

onUnmounted(() => {
  window.removeEventListener('auth-change', handleAuthChange)
  window.removeEventListener('sidebar-state', handleSidebarState)
})

// Đồng bộ trạng thái login giữa các tab
window.addEventListener('storage', (event) => {
  if (event.key === 'token') handleAuthChange()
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
