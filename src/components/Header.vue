<template>
  <header class="main-header" :style="{ left: sidebarCollapsed ? '70px' : '240px' }">
    <div class="page-title">{{ pageTitle }}</div>

    <div class="header-right">
      <i class="fas fa-bell notification-icon" @click="showToast('Chưa có thông báo mới nha boss! 🔔')"></i>

      <div class="user-dropdown" @click="showUserInfoModal">
        <div class="user-profile">
          <img :src="userAvatar" alt="Avatar" class="user-avatar" @error="handleAvatarError" />
          <div class="user-info">
            <span class="user-name">{{ userName }}</span>
            <span class="user-role-badge">{{ userRole }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- ✅ MODAL THÔNG TIN USER -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showModal" class="modal-overlay" @click="closeModal">
          <div class="modal-container" @click.stop>
            <!-- Header -->
            <div class="modal-header">
              <img :src="userAvatar" alt="Avatar" class="modal-avatar" @error="handleAvatarError" />
              <div class="modal-header-info">
                <h3>{{ userName }}</h3>
                <span class="modal-role-badge">{{ userRole }}</span>
              </div>
              <button class="modal-close" @click="closeModal">
                <i class="fas fa-times"></i>
              </button>
            </div>

            <!-- Body - Thông tin chi tiết -->
            <div class="modal-body">
              <div class="info-row">
                <div class="info-label">
                  <i class="fas fa-envelope"></i>
                  <span>Email</span>
                </div>
                <div class="info-value">{{ userEmail }}</div>
              </div>

              <div class="info-row">
                <div class="info-label">
                  <i class="fas fa-user"></i>
                  <span>Họ tên</span>
                </div>
                <div class="info-value">{{ userName }}</div>
              </div>

              <div class="info-row">
                <div class="info-label">
                  <i class="fas fa-venus-mars"></i>
                  <span>Giới tính</span>
                </div>
                <div class="info-value">{{ userGender }}</div>
              </div>

              <div class="info-row">
                <div class="info-label">
                  <i class="fas fa-shield-alt"></i>
                  <span>Vai trò</span>
                </div>
                <div class="info-value">{{ userRole }}</div>
              </div>

              <div class="info-row">
                <div class="info-label">
                  <i class="fas fa-phone"></i>
                  <span>Số điện thoại</span>
                </div>
                <div class="info-value">{{ userPhone }}</div>
              </div>

              <div class="info-row">
                <div class="info-label">
                  <i class="fas fa-id-card"></i>
                  <span>Mã nhân viên</span>
                </div>
                <div class="info-value">{{ userCode }}</div>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </header>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import Swal from 'sweetalert2'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const toast = useToast()

// ===== STORE =====
const authStore = useAuthStore()

const user = computed(() => authStore.getUser || null)
const role = computed(() => authStore.getRole || '')

// ===== USER INFO =====
const userName = computed(() => user.value?.tenNhanVien || user.value?.hoTen || 'Nhân viên')
const userEmail = computed(() => user.value?.email || 'Chưa có email')
const userPhone = computed(() => user.value?.soDienThoai || user.value?.so_dien_thoai || 'Chưa có SĐT')
const userCode = computed(() => user.value?.maNhanVien || user.value?.ma_nhan_vien || 'Chưa có mã')

const userRole = computed(() => {
  const r = role.value?.toUpperCase() || ''
  switch (r) {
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

const userGender = computed(() => {
  if (!user.value) return 'Chưa xác định'

  // Lấy tất cả key của user
  const keys = Object.keys(user.value)

  // Tìm key khả dĩ chứa giới tính
  const genderKey = keys.find(k => k.toLowerCase().includes('gioi') && k.toLowerCase().includes('tinh'))
  if (!genderKey) return 'Chưa xác định'

  const gt = user.value[genderKey]

  // Chuyển đổi value sang số nếu cần
  const val = typeof gt === 'string' ? gt.toLowerCase() : gt

  if (val === 1 || val === '1' || val === true || val === 'true') return 'Nam'
  if (val === 0 || val === '0' || val === false || val === 'false') return 'Nữ'

  return 'Chưa xác định'
})


// ===== AVATAR =====
const defaultAvatar = computed(() => `https://ui-avatars.com/api/?name=${encodeURIComponent(userName.value)}&background=ffd600&color=333&bold=true&size=128`)
const userAvatar = ref(defaultAvatar.value)

const updateAvatar = () => {
  if (!user.value) { userAvatar.value = defaultAvatar.value; return }
  const avatarFile = user.value.anhNhanVien || user.value.anh_nhan_vien || user.value.anhDaiDien || user.value.avatar || user.value.photoURL
  userAvatar.value = avatarFile ? `http://localhost:8080/uploads/nhanvien/${avatarFile}` : defaultAvatar.value
}

watch(user, updateAvatar, { deep: true, immediate: true })

const handleAvatarError = () => userAvatar.value = defaultAvatar.value

// ===== SIDEBAR =====
const sidebarCollapsed = ref(true)
const handleSidebarState = e => sidebarCollapsed.value = e.detail.collapsed
onMounted(() => window.addEventListener('sidebar-state', handleSidebarState))
onUnmounted(() => window.removeEventListener('sidebar-state', handleSidebarState))

// ===== PAGE TITLE =====
const pageTitle = computed(() => route.meta?.title || route.name || 'Dashboard')

// ===== MODAL =====
const showModal = ref(false)

const showUserInfoModal = () => {
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
}

// ===== NAVIGATE TO PROFILE =====
const goToProfile = () => {
  closeModal()
  router.push('/profile')
}

// ===== TOAST & LOGOUT =====
const showToast = msg => toast.info(msg)

const confirmLogout = async () => {
  closeModal()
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
    authStore.clearAuth()
    window.dispatchEvent(new Event('auth-change'))
    await Swal.fire({ title: 'Đã đăng xuất!', icon: 'success', timer: 1500, showConfirmButton: false })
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
  cursor: pointer;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 14px;
  border-radius: 30px;
  font-weight: 600;
  color: #333;
  font-size: 14px;
  transition: all 0.2s ease;
}

.user-profile:hover {
  background: rgba(255, 255, 255, 0.3);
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

.user-role-badge {
  font-size: 10px;
  font-weight: 500;
  color: #666;
  background: rgba(0, 0, 0, 0.1);
  padding: 2px 8px;
  border-radius: 10px;
  line-height: 1;
}

/* ===== MODAL STYLES ===== */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 20px;
}

.modal-container {
  background: white;
  border-radius: 16px;
  width: 100%;
  max-width: 500px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  overflow: hidden;
}

.modal-header {
  background: linear-gradient(135deg, #ffd600, #f0a500);
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  position: relative;
}

.modal-avatar {
  width: 70px;
  height: 70px;
  border-radius: 50%;
  object-fit: cover;
  border: 4px solid white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.modal-header-info {
  flex: 1;
}

.modal-header-info h3 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #333;
}

.modal-role-badge {
  display: inline-block;
  margin-top: 6px;
  font-size: 12px;
  font-weight: 600;
  color: #333;
  background: rgba(255, 255, 255, 0.8);
  padding: 4px 12px;
  border-radius: 12px;
}

.modal-close {
  position: absolute;
  top: 16px;
  right: 16px;
  background: rgba(255, 255, 255, 0.3);
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  color: #333;
  font-size: 16px;
}

.modal-close:hover {
  background: rgba(255, 255, 255, 0.6);
  transform: rotate(90deg);
}

.modal-body {
  padding: 24px;
}

.info-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 0;
  border-bottom: 1px solid #f0f0f0;
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  display: flex;
  align-items: center;
  gap: 12px;
  font-weight: 600;
  color: #666;
  font-size: 14px;
}

.info-label i {
  width: 20px;
  text-align: center;
  color: #ffd600;
}

.info-value {
  font-weight: 600;
  color: #333;
  font-size: 14px;
  text-align: right;
}

.modal-footer {
  padding: 20px 24px;
  background: #f9fafb;
  display: flex;
  gap: 12px;
}

.btn-profile,
.btn-logout {
  flex: 1;
  padding: 12px 20px;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s;
}

.btn-profile {
  background: #ffd600;
  color: #333;
}

.btn-profile:hover {
  background: #f0a500;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 214, 0, 0.4);
}

.btn-logout {
  background: #dc2626;
  color: white;
}

.btn-logout:hover {
  background: #b91c1c;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(220, 38, 38, 0.4);
}

/* ===== MODAL ANIMATION ===== */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-active .modal-container,
.modal-leave-active .modal-container {
  transition: transform 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal-container,
.modal-leave-to .modal-container {
  transform: scale(0.9) translateY(-20px);
}

@media (max-width: 768px) {
  .main-header { left: 0 !important; }
  .page-title { font-size: 14px; padding-left: 10px; }
  .user-name { display: none; }
  .user-role-badge { display: none; }
  
  .modal-container {
    max-width: 100%;
    margin: 0 10px;
  }
  
  .modal-footer {
    flex-direction: column;
  }
}
</style>