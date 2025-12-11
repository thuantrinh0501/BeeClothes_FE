<template>
  <div class="unauthorized-container">
    <div class="unauthorized-card">
      <div class="icon-container">
        <i class="fas fa-lock"></i>
      </div>
      <h1>Không Có Quyền Truy Cập</h1>
      <p>Xin lỗi, bạn không có quyền truy cập trang này.</p>
      <p class="role-info">
        Chức vụ của bạn: <strong>{{ roleName }}</strong>
      </p>
      <div class="button-group">
        <button @click="goBack" class="btn btn-secondary">
          <i class="fas fa-arrow-left"></i> Quay Lại
        </button>
        <button @click="goHome" class="btn btn-primary">
          <i class="fas fa-home"></i> Trang Chủ
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/store/auth'

const router = useRouter()
const authStore = useAuthStore()

const roleName = computed(() => {
  return authStore.role === 'QUAN_LY' ? 'Quản Lý' : 'Nhân Viên'
})

const goBack = () => {
  router.go(-1)
}

const goHome = () => {
  router.push({ name: 'Home' })
}
</script>

<style scoped>
.unauthorized-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.unauthorized-card {
  background: white;
  border-radius: 16px;
  padding: 60px 40px;
  text-align: center;
  max-width: 500px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  animation: slideUp 0.5s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.icon-container {
  margin-bottom: 30px;
}

.icon-container i {
  font-size: 80px;
  color: #f44336;
  animation: shake 0.5s ease-in-out;
}

@keyframes shake {
  0%,
  100% {
    transform: rotate(0deg);
  }
  25% {
    transform: rotate(-10deg);
  }
  75% {
    transform: rotate(10deg);
  }
}

h1 {
  font-size: 32px;
  color: #333;
  margin-bottom: 20px;
  font-weight: 700;
}

p {
  color: #666;
  font-size: 16px;
  margin-bottom: 15px;
  line-height: 1.6;
}

.role-info {
  background: #f5f5f5;
  padding: 12px 20px;
  border-radius: 8px;
  margin: 25px 0;
  font-size: 15px;
}

.role-info strong {
  color: #667eea;
  font-weight: 600;
}

.button-group {
  display: flex;
  gap: 15px;
  justify-content: center;
  margin-top: 30px;
}

.btn {
  padding: 12px 28px;
  border: none;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.btn i {
  font-size: 14px;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
}

.btn-secondary {
  background: #e0e0e0;
  color: #333;
}

.btn-secondary:hover {
  background: #d0d0d0;
  transform: translateY(-2px);
}

@media (max-width: 600px) {
  .unauthorized-card {
    padding: 40px 25px;
  }

  h1 {
    font-size: 24px;
  }

  .button-group {
    flex-direction: column;
  }

  .btn {
    width: 100%;
  }
}
</style>
