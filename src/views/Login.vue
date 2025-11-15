<template>
  <div class="login-container">
    <div class="login-box">
      <!-- Logo + Tên thương hiệu -->
      <div class="text-center mb-5">
        <img src="../assest/2.jpg" alt="Bee Clothes Logo" class="bee-logo" />
        <h1 class="brand-title">BEE CLOTHES</h1>
        <p class="text-muted slogan">Chào mừng bạn đến với hệ thống !</p>
      </div>

      <form @submit.prevent="handleLogin">
        <div class="mb-3">
          <label class="form-label">Tên tài khoản</label>
          <input
            v-model="username"
            type="text"
            class="form-control"
            required
            autocomplete="username"
            ref="usernameInput"
            :disabled="loading"
          />
        </div>

        <div class="mb-4">
          <label class="form-label">Mật khẩu</label>
          <input
            v-model="password"
            type="password"
            class="form-control"
            required
            autocomplete="current-password"
            :disabled="loading"
          />
        </div>

        <button
          type="submit"
          class="btn btn-bee w-100 d-flex justify-content-center align-items-center"
          :disabled="loading"
        >
          <span
            v-if="loading"
            class="spinner-border spinner-border-sm me-2"
            role="status"
          ></span>
          {{ loading ? 'Đang đăng nhập...' : 'Đăng nhập' }}
        </button>

        <div class="mt-3 text-center">
          <p v-if="error" class="text-danger fw-bold">{{ error }}</p>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from '@/config/Axios'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '../stores/auth' // ✅ THÊM IMPORT STORE

const router = useRouter()
const toast = useToast()
const authStore = useAuthStore() // ✅ KHỞI TẠO STORE

const username = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)
const usernameInput = ref(null)

onMounted(() => {
  usernameInput.value?.focus()
})

const handleLogin = async () => {
  error.value = ''
  loading.value = true

  try {
    const res = await axios.post('/auth/login', {
      tenTaiKhoan: username.value.trim(),
      matKhau: password.value
    })

    console.log('=== BACKEND RESPONSE ===')
    console.log('Full response:', res.data)
    console.log('tenNhanVien:', res.data.tenNhanVien)
    console.log('anhNhanVien:', res.data.anhNhanVien)
    console.log('maNhanVien:', res.data.maNhanVien)
    console.log('role:', res.data.role)
    console.log('token:', res.data.token ? 'CÓ' : 'KHÔNG')

    // ✅ LƯU VÀO PINIA STORE (thay vì localStorage trực tiếp)
    authStore.setAuth({
      token: res.data.token,
      role: res.data.role,
      id: res.data.id,
      maNhanVien: res.data.maNhanVien,
      tenNhanVien: res.data.tenNhanVien,
      email: res.data.email,
      soDienThoai: res.data.soDienThoai,
      anhNhanVien: res.data.anhNhanVien
    })

    console.log('=== VERIFY SAVED DATA ===')
    console.log('Store token:', authStore.token ? 'CÓ' : 'KHÔNG')
    console.log('Store role:', authStore.role)
    console.log('Store user:', authStore.user)
    console.log('Is Quản Lý:', authStore.isQuanLy)
    console.log('Is Nhân Viên:', authStore.isNhanVien)

    // Dispatch event để các component khác biết đã login
    window.dispatchEvent(new Event('auth-change'))

    // Hiển thị thông báo thành công
    const roleName = authStore.isQuanLy ? 'Quản Lý' : 'Nhân Viên'
    toast.success(`Chào mừng ${res.data.tenNhanVien || username.value}! (${roleName})`, {
      timeout: 3000,
      icon: 'rocket',
      closeOnClick: true,
    })

    // Chuyển hướng về trang chủ
    setTimeout(() => {
      router.push('/home')
    }, 300)

  } catch (err) {
    console.error('Login error:', err)

    if (err.response?.status === 401) {
      error.value = err.response.data?.error || 'Sai tên tài khoản hoặc mật khẩu!'
      toast.error(error.value, { icon: 'warning' })
    } else if (!navigator.onLine) {
      error.value = 'Không có kết nối mạng!'
      toast.error('Kết nối mạng bị gián đoạn!', { icon: 'wifi-off' })
    } else {
      error.value = err.response?.data?.error || 'Đăng nhập thất bại. Vui lòng thử lại!'
      toast.error('Lỗi hệ thống. Thử lại sau!', { icon: 'bug' })
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #FFF9C4 0%, #FFF3C4 100%);
  padding: 20px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.login-box {
  width: 100%;
  max-width: 400px;
  padding: 40px 30px;
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 18px 36px rgba(255, 215, 0, 0.12);
  border: 1px solid #FDE68A;
  backdrop-filter: blur(8px);
}

/* Logo ong */
.bee-logo {
  width: 85px;
  height: 85px;
  margin-bottom: 10px;
  filter: drop-shadow(0 2px 4px rgba(255, 193, 7, 0.15));
  animation: float 3.5s ease-in-out infinite;
}

/* Tên thương hiệu */
.brand-title {
  font-size: 1.9rem;
  font-weight: 800;
  color: #D97706;
  margin: 0;
  letter-spacing: 1.2px;
  text-shadow: 0 1px 3px rgba(217, 119, 6, 0.1);
}

.slogan {
  font-size: 0.9rem;
  color: #8B6F47;
  margin-top: 6px;
  font-weight: 500;
}

/* Input - vàng nhạt */
.form-control {
  height: 48px;
  border-radius: 8px;
  border: 1px solid #FDE68A;
  padding: 0 16px;
  font-size: 15px;
  background-color: #FFFBEB;
  transition: all 0.3s;
}

.form-control:focus {
  border-color: #FBBF24;
  box-shadow: 0 0 0 3px rgba(251, 191, 36, 0.15);
  background-color: #ffffff;
}

/* Nút vàng nhạt */
.btn-bee {
  height: 50px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 16px;
  background: linear-gradient(135deg, #FDE68A, #FBBF24);
  border: none;
  color: #92400E;
  transition: all 0.3s;
  box-shadow: 0 4px 12px rgba(251, 191, 36, 0.25);
}

.btn-bee:hover:not(:disabled) {
  background: linear-gradient(135deg, #FBBF24, #F59E0B);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(251, 146, 60, 0.3);
}

.btn-bee:disabled {
  background: #E5E7EB;
  color: #9CA3AF;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

/* Lỗi */
.text-danger {
  animation: shake 0.5s ease-in-out;
  color: #DC2626 !important;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  20%, 60% { transform: translateX(-8px); }
  40%, 80% { transform: translateX(8px); }
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
}

@media (max-width: 480px) {
  .login-box {
    padding: 30px 20px;
    margin: 10px;
  }
  .brand-title {
    font-size: 1.7rem;
  }
  .bee-logo {
    width: 70px;
    height: 70px;
  }
}
</style>