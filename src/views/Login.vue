<template>
  <div class="login-container">
    <div class="login-box">
      <!-- Logo + Tên thương hiệu -->
      <div class="text-center mb-5">
        <img src="../assest/2.jpg" alt="Bee Clothes Logo" class="bee-logo" />
        <h1 class="brand-title">BEE CLOTHES</h1>
        <p class="text-muted slogan">Chào mừng bạn đến với hệ thống!</p>
      </div>

      <!-- ===================== ĐĂNG NHẬP ===================== -->
      <form v-if="!showForgotPassword" @submit.prevent="handleLogin">
        <div class="mb-3">
          <label class="form-label">Tên tài khoản</label>
          <input v-model="username" type="text" class="form-control" required autocomplete="username" ref="usernameInput" :disabled="loading" />
        </div>

        <div class="mb-4">
          <label class="form-label">Mật khẩu</label>
          <input v-model="password" type="password" class="form-control" required autocomplete="current-password" :disabled="loading" />
        </div>

        <button type="submit" class="btn btn-bee w-100 d-flex justify-content-center align-items-center" :disabled="loading">
          <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
          {{ loading ? 'Đang đăng nhập...' : 'Đăng nhập' }}
        </button>

        <div class="mt-3 text-center">
          <p v-if="error" class="text-danger fw-bold">{{ error }}</p>
        </div>

        <div class="text-center mt-4">
          <a href="#" class="text-decoration-underline text-primary fw-medium" @click.prevent="startForgotPassword">
            Quên mật khẩu?
          </a>
        </div>
      </form>

      <!-- ===================== QUÊN MẬT KHẨU - 3 BƯỚC ===================== -->
      <div v-else>
        <!-- Bước 1: Nhập email/sđt -->
        <div v-if="step === 1">
          <h4 class="mb-4 text-center fw-bold text-warning">Khôi phục mật khẩu</h4>
          <p class="text-muted small text-center mb-4">Nhập email hoặc số điện thoại của bạn</p>

          <form @submit.prevent="sendOtp">
            <input v-model="identifier" type="text" class="form-control mb-3" placeholder="email hoặc số điện thoại" required :disabled="loading" />
            <div class="d-flex gap-2">
              <button type="submit" class="btn btn-bee flex-fill" :disabled="loading">
                <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                Gửi mã OTP
              </button>
              <button type="button" class="btn btn-outline-secondary" @click="showForgotPassword = false" :disabled="loading">Hủy</button>
            </div>
          </form>
        </div>

        <!-- Bước 2: Nhập OTP -->
        <div v-if="step === 2">
          <h4 class="mb-4 text-center fw-bold text-info">Nhập mã xác nhận</h4>
          <p class="text-muted small text-center mb-4">
            Mã OTP đã được gửi đến <strong>{{ maskedIdentifier }}</strong>
          </p>

          <form @submit.prevent="verifyOtp">
            <input
              v-model="otp"
              type="text"
              maxlength="6"
              class="form-control text-center mb-3 fs-3 fw-bold"
              style="letter-spacing: 12px; font-size: 2rem !important;"
              placeholder="______"
              required
              :disabled="loading"
            />
            <div class="d-flex gap-2">
              <button type="submit" class="btn btn-bee flex-fill" :disabled="loading">
                <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                Xác nhận
              </button>
              <button type="button" class="btn btn-outline-secondary" @click="step--">Quay lại</button>
            </div>
          </form>

          <div class="text-center mt-3">
            <small class="text-muted">Không nhận được mã? <a href="#" @click.prevent="sendOtp">Gửi lại</a></small>
          </div>
        </div>

        <!-- Bước 3: Đặt mật khẩu mới -->
        <div v-if="step === 3">
          <h4 class="mb-4 text-center fw-bold text-success">Đặt mật khẩu mới</h4>
          <p class="text-muted small text-center mb-4">Mật khẩu phải có ít nhất 6 ký tự</p>

          <form @submit.prevent="resetPassword">
            <input v-model="newPassword" type="password" class="form-control mb-3" placeholder="Mật khẩu mới" required :disabled="loading" />
            <input v-model="confirmPassword" type="password" class="form-control mb-3" placeholder="Nhập lại mật khẩu" required :disabled="loading" />

            <div v-if="passwordError" class="text-danger small mb-2">{{ passwordError }}</div>

            <div class="d-flex gap-2">
              <button type="submit" class="btn btn-success flex-fill" :disabled="loading || newPassword !== confirmPassword">
                <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                Hoàn tất
              </button>
              <button type="button" class="btn btn-outline-secondary" @click="showForgotPassword = false" :disabled="loading">Hủy</button>
            </div>
          </form>
        </div>

        <!-- Thông báo chung -->
        <div class="mt-3 text-center">
          <p v-if="forgotError" class="text-danger fw-bold">{{ forgotError }}</p>
          <p v-if="forgotSuccess" class="text-success fw-bold">{{ forgotSuccess }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import axios from '@/config/axios'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const toast = useToast()
const authStore = useAuthStore()

// Đăng nhập
const username = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)
const usernameInput = ref(null)

// Quên mật khẩu
const showForgotPassword = ref(false)
const step = ref(1) // 1 = nhập email/sđt, 2 = nhập OTP, 3 = đổi mật khẩu
const identifier = ref('')     // email hoặc sđt
const otp = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const userId = ref(null)
const forgotError = ref('')
const forgotSuccess = ref('')

onMounted(() => {
  usernameInput.value?.focus()
})

// === ĐĂNG NHẬP (giữ nguyên) ===
const handleLogin = async () => {
  error.value = ''
  loading.value = true
  // ... code cũ của bạn giữ nguyên 100%
  // (đoạn try-catch login y như cũ)
  try {
    const res = await axios.post('/auth/login', {
      tenTaiKhoan: username.value.trim(),
      matKhau: password.value
    })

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

    window.dispatchEvent(new Event('auth-change'))
    toast.success(`Chào mừng ${res.data.tenNhanVien}!`, { timeout: 3000 })
    setTimeout(() => router.push('/home'), 300)
  } catch (err) {
    error.value = err.response?.data?.error || 'Đăng nhập thất bại!'
    toast.error(error.value)
  } finally {
    loading.value = false
  }
}

// === BƯỚC 1: Gửi OTP ===
const startForgotPassword = () => {
  showForgotPassword.value = true
  step.value = 1
  identifier.value = ''
  otp.value = ''
  newPassword.value = ''
  confirmPassword.value = ''
  forgotError.value = ''
  forgotSuccess.value = ''
}

const sendOtp = async () => {
  forgotError.value = ''
  loading.value = true
  try {
    await axios.post('/auth/forgot-password', { identifier: identifier.value.trim() })
    forgotSuccess.value = 'Đã gửi mã OTP thành công!'
    toast.success('Mã OTP đã được gửi!')
    step.value = 2
  } catch (err) {
    forgotError.value = err.response?.data?.error || 'Không thể gửi mã OTP'
    toast.error(forgotError.value)
  } finally {
    loading.value = false
  }
}

// === BƯỚC 2: Xác nhận OTP ===
const verifyOtp = async () => {
  forgotError.value = ''
  loading.value = true
  try {
    const res = await axios.post('/auth/verify-otp', {
      identifier: identifier.value.trim(),
      otp: otp.value.trim()
    })
    userId.value = res.data.userId
    toast.success('Xác nhận OTP thành công!')
    step.value = 3
  } catch (err) {
    forgotError.value = err.response?.data?.error || 'Mã OTP không đúng'
    toast.error(forgotError.value)
  } finally {
    loading.value = false
  }
}

// === BƯỚC 3: Đặt lại mật khẩu ===
const resetPassword = async () => {
  if (newPassword.value !== confirmPassword.value) {
    forgotError.value = 'Mật khẩu xác nhận không khớp!'
    return
  }
  if (newPassword.value.length < 6) {
    forgotError.value = 'Mật khẩu phải từ 6 ký tự trở lên!'
    return
  }

  loading.value = true
  try {
    await axios.post('/auth/reset-password', {
      userId: userId.value,
      newPassword: newPassword.value
    })
    toast.success('Đặt lại mật khẩu thành công! Vui lòng đăng nhập lại.')
    setTimeout(() => {
      showForgotPassword.value = false
      step.value = 1
      identifier.value = ''
      otp.value = ''
      newPassword.value = ''
      confirmPassword.value = ''
    }, 2000)
  } catch (err) {
    forgotError.value = err.response?.data?.error || 'Đổi mật khẩu thất bại'
    toast.error(forgotError.value)
  } finally {
    loading.value = false
  }
}

// Hiển thị một phần email/sđt để bảo mật
const maskedIdentifier = computed(() => {
  if (!identifier.value) return ''
  if (identifier.value.includes('@')) {
    const [local, domain] = identifier.value.split('@')
    return local.slice(0, 3) + '***@' + domain
  } else {
    return '***' + identifier.value.slice(-4)
  }
})

const passwordError = computed(() => {
  if (!newPassword.value || !confirmPassword.value) return ''
  return newPassword.value !== confirmPassword.value ? 'Mật khẩu không khớp' : ''
})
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
/* Chỉ bổ sung nhẹ để đẹp hơn khi ở màn hình quên mật khẩu */
.text-primary {
  color: #F59E0B !important;
}

.text-primary:hover {
  color: #D97706 !important;
}
</style>