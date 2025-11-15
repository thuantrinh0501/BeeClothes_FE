<template>
  <header class="main-header" :style="{ left: sidebarCollapsed ? '70px' : '240px' }">
    <!-- TIÊU ĐỀ TRANG -->
    <div class="page-title">
      {{ pageTitle }}
    </div>

    <!-- HEADER RIGHT -->
    <div class="header-right">
      <i class="fas fa-bell notification-icon" @click="showToast('Chưa có thông báo mới nha boss! 🔔')"></i>

      <!-- USER PROFILE DROPDOWN -->
      <div class="user-dropdown" @click.stop="toggleDropdown">
        <div class="user-profile">
          <img 
            :src="userAvatar" 
            alt="Avatar" 
            class="user-avatar"
            @error="handleAvatarError"
          />
          <div class="user-info">
            <span class="user-name">{{ userName }}</span>
            <span class="user-role-badge">{{ userRole }}</span>
          </div>
          <i class="fas fa-caret-down dropdown-arrow" :class="{ 'rotated': isDropdownOpen }"></i>
        </div>

        <!-- Dropdown Menu -->
        <div v-if="isDropdownOpen" class="dropdown-menu" @click.stop>
          <div class="dropdown-header">
            <img :src="userAvatar" alt="Avatar" class="dropdown-avatar" @error="handleAvatarError" />
            <div>
              <div class="dropdown-name">{{ userName }}</div>
              <div class="dropdown-role">{{ userRole }}</div>
            </div>
          </div>
          <div class="dropdown-divider"></div>
          <div class="dropdown-item" @click="confirmLogout">
            <i class="fas fa-sign-out-alt"></i> Đăng xuất
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import Swal from 'sweetalert2'

const route = useRoute()
const router = useRouter()
const toast = useToast()

// === USER STATE ===
const user = ref(null)
const role = ref('')

const updateUser = () => {
  console.log('🔄 === UPDATING USER FROM LOCALSTORAGE ===')
  const stored = localStorage.getItem('user')
  const storedRole = localStorage.getItem('role')
  
  console.log('Raw user:', stored)
  console.log('Raw role:', storedRole)
  
  user.value = stored ? JSON.parse(stored) : null
  role.value = storedRole || ''
  
  console.log('Parsed user:', user.value)
  console.log('Role:', role.value)
  console.log('tenNhanVien:', user.value?.tenNhanVien)
  console.log('anhNhanVien:', user.value?.anhNhanVien)
}

// Cập nhật ngay + khi login/logout
onMounted(() => {
  console.log('🚀 Header mounted - loading user data')
  updateUser()
  window.addEventListener('auth-change', updateUser)
})

onUnmounted(() => {
  window.removeEventListener('auth-change', updateUser)
})

// === TÊN HIỂN THỊ ===
const userName = computed(() => {
  const name = user.value?.tenNhanVien || user.value?.hoTen || 'Nhân viên'
  console.log('📝 userName computed:', name)
  return name
})

// === ROLE TIẾNG VIỆT ===
const userRole = computed(() => {
  console.log('👤 Checking role:', role.value)
  
  // ✅ Xử lý tất cả các trường hợp role
  const currentRole = role.value?.toUpperCase() || ''
  
  switch (currentRole) {
    case 'QUAN_TRI':
    case 'QUẢN TRỊ':
    case 'ADMIN':
      return 'Quản trị viên'
      
    case 'QUAN_LY':
    case 'QUẢN LÝ':
    case 'MANAGER':
      return 'Quản lý'
      
    case 'NHAN_VIEN':
    case 'NHÂN VIÊN':
    case 'STAFF':
    case 'EMPLOYEE':
      return 'Nhân viên'
      
    default:
      return 'Nhân viên'
  }
})

// === AVATAR MẶC ĐỊNH ===
const defaultAvatar = computed(() => {
  const name = userName.value
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=ffd600&color=333&bold=true&size=128`
})

const userAvatar = ref('')

const updateAvatar = () => {
  console.log('🖼️ === UPDATING AVATAR ===')
  console.log('Current user:', user.value)
  
  if (!user.value) {
    console.log('⚠️ No user data')
    userAvatar.value = defaultAvatar.value
    return
  }

  // Kiểm tra tất cả field có thể chứa ảnh
  const avatarFile = user.value.anhNhanVien || 
                     user.value.anh_nhan_vien || 
                     user.value.anhDaiDien || 
                     user.value.avatar || 
                     user.value.photoURL

  console.log('Avatar file:', avatarFile)

  if (avatarFile && avatarFile.trim() !== '' && avatarFile !== 'null' && avatarFile !== null) {
    userAvatar.value = `http://localhost:8080/uploads/${avatarFile.trim()}`
    console.log('✅ Ảnh backend:', userAvatar.value)
  } else {
    userAvatar.value = defaultAvatar.value
    console.log('⚠️ Dùng avatar mặc định')
  }
}

// Watch để cập nhật realtime
watch(user, () => {
  console.log('👁️ User changed, updating avatar')
  updateAvatar()
}, { deep: true, immediate: true })

watch(userName, () => {
  if (!userAvatar.value.includes('uploads')) {
    console.log('👁️ UserName changed, updating default avatar')
    userAvatar.value = defaultAvatar.value
  }
})

// Xử lý lỗi load ảnh
const handleAvatarError = (e) => {
  console.log('❌ Avatar load error:', e.target.src)
  userAvatar.value = defaultAvatar.value
}

// === SIDEBAR ===
const sidebarCollapsed = ref(true)
const handleSidebarState = (e) => {
  sidebarCollapsed.value = e.detail.collapsed
}
onMounted(() => window.addEventListener('sidebar-state', handleSidebarState))
onUnmounted(() => window.removeEventListener('sidebar-state', handleSidebarState))

// === TIÊU ĐỀ ===
const pageTitle = computed(() => route.meta?.title || route.name || 'Dashboard')

// === DROPDOWN ===
const isDropdownOpen = ref(false)
const toggleDropdown = () => {
  isDropdownOpen.value = !isDropdownOpen.value
}

// Đóng khi click ngoài
const closeDropdown = (e) => {
  if (!e.target.closest('.user-dropdown')) {
    isDropdownOpen.value = false
  }
}
onMounted(() => document.addEventListener('click', closeDropdown))
onUnmounted(() => document.removeEventListener('click', closeDropdown))

// === TOAST & LOGOUT ===
const showToast = (msg) => toast.info(msg)

const confirmLogout = async () => {
  isDropdownOpen.value = false
  const result = await Swal.fire({
    title: 'Đăng xuất ngay?',
    text: "Bạn sẽ phải đăng nhập lại!",
    icon: 'question',
    showCancelButton: true,
    confirmButtonColor: '#dc2626',
    cancelButtonColor: '#6b7280',
    confirmButtonText: 'Đăng xuất',
    cancelButtonText: 'Hủy',
    reverseButtons: true
  })

  if (result.isConfirmed) {
    localStorage.clear()
    window.dispatchEvent(new Event('auth-change'))
    await Swal.fire({ 
      title: 'Đã đăng xuất!', 
      icon: 'success', 
      timer: 1500, 
      showConfirmButton: false 
    })
    router.push('/')
  }
}
</script>

<style scoped>
.main-header {
  height: 50px;
  background: #ffd600;
  display: flex;
  align-items: center;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
  position: fixed;
  top: 0;
  right: 0;
  z-index: 1030;
  font-family: 'Segoe UI', sans-serif;
  padding: 0 20px;
  transition: left 0.3s ease;
}

.page-title {
  flex: 1;
  font-weight: 600;
  font-size: 16px;
  color: #333;
  text-transform: capitalize;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  padding-left: 20px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
  position: relative;
}

.notification-icon {
  font-size: 20px;
  color: #555;
  cursor: pointer;
  transition: all 0.2s;
}

.notification-icon:hover {
  color: #000;
  transform: scale(1.1);
}

.user-dropdown {
  position: relative;
  cursor: pointer;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(255, 255, 255, 0.5);
  padding: 6px 14px;
  border-radius: 30px;
  font-weight: 600;
  color: #333;
  font-size: 14px;
  transition: all 0.2s ease;
}

.user-profile:hover {
  background: rgba(255, 255, 255, 0.8);
  transform: translateY(-1px);
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #fff;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

/* ✅ THÊM CSS CHO USER INFO */
.user-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
}

.user-name {
  font-weight: 600;
  font-size: 14px;
  line-height: 1;
  color: #333;
}

/* ✅ BADGE HIỂN THỊ ROLE */
.user-role-badge {
  font-size: 10px;
  font-weight: 500;
  color: #666;
  background: rgba(0, 0, 0, 0.1);
  padding: 2px 8px;
  border-radius: 10px;
  line-height: 1;
}

.dropdown-arrow {
  font-size: 12px;
  transition: transform 0.3s ease;
  margin-left: 4px;
}

.dropdown-arrow.rotated {
  transform: rotate(180deg);
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  background: white;
  min-width: 220px;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
  margin-top: 8px;
  overflow: hidden;
  animation: dropdownSlide 0.3s ease;
  z-index: 1050;
}

@keyframes dropdownSlide {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}

.dropdown-header {
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  background: linear-gradient(135deg, #ffd600, #f0a500);
  color: #333;
}

.dropdown-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid white;
}

.dropdown-name {
  font-weight: 700;
  font-size: 15px;
}

.dropdown-role {
  font-size: 12px;
  opacity: 0.9;
}

.dropdown-divider {
  height: 1px;
  background: #e5e7eb;
  margin: 8px 0;
}

.dropdown-item {
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 10px;
  color: #dc2626;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.dropdown-item:hover {
  background: #fee2e2;
}

@media (max-width: 768px) {
  .main-header { left: 0 !important; }
  .page-title { font-size: 14px; padding-left: 10px; }
  .user-name { display: none; }
  .user-role-badge { display: none; }
  .dropdown-menu { right: -50px; min-width: 180px; }
}
</style>