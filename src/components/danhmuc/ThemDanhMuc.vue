<template>
  <div class="modal fade show d-block" tabindex="-1" style="background: rgba(0, 0, 0, 0.5)">
    <div class="modal-dialog modal-lg">
      <div class="modal-content border-0 shadow-lg">
        <!-- Header -->
        <div class="modal-header bg-secondary text-white">
          <h5 class="modal-title">
            {{ category?.id ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới' }}
          </h5>
          <button
            type="button"
            class="btn-close btn-close-white"
            @click="$emit('close')"
            :disabled="loading"
          ></button>
        </div>

        <!-- Body -->
        <div class="modal-body">
          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label fw-semibold">Tên danh mục <span class="text-danger">*</span></label>
              <input
                v-model="form.ten_danh_muc"
                type="text"
                class="form-control"
                placeholder="Nhập tên danh mục..."
                :disabled="loading"
              />
            </div>
            <div class="col-md-6">
              <label class="form-label fw-semibold">Mã danh mục <span class="text-danger">*</span></label>
              <input
                v-model="form.ma_danh_muc"
                type="text"
                class="form-control"
                placeholder="Nhập mã danh mục..."
                :disabled="loading"
              />
            </div>
            <div class="col-md-6">
              <label class="form-label fw-semibold">Trạng thái</label>
              <select v-model="form.trang_thai" class="form-select" :disabled="loading">
                <option value="Đang sử dụng">Đang sử dụng</option>
                <option value="Ngừng sử dụng">Ngừng sử dụng</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="$emit('close')" :disabled="loading">
            <i class="bi bi-x-circle"></i> Đóng
          </button>
          <button class="btn btn-warning" @click="save" :disabled="loading">
            <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
            <i class="bi bi-check-circle"></i>
            {{ loading ? 'Đang lưu...' : 'Lưu' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import axios from 'axios'
import { useToast } from 'vue-toastification' // hoặc SweetAlert2, bạn chọn cái đang dùng

const toast = useToast()

const props = defineProps({
  category: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['close', 'saved']) // 'saved' để cha refresh lại danh sách

const loading = ref(false)

const form = ref({
  id: null,
  ten_danh_muc: '',
  ma_danh_muc: '',
  trang_thai: 'Đang sử dụng'
})

// Lấy token chuẩn (hỗ trợ nhiều key phổ biến)
const getToken = () => {
  return (
    localStorage.getItem('access_token') ||
    localStorage.getItem('token') ||
    localStorage.getItem('auth_token') ||
    ''
  )
}

// Tạo instance axios có gắn token tự động
const api = axios.create({
  baseURL: import.meta.env.VITE_APP_API_URL || 'http://localhost:8000', // đổi theo dự án của bạn
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json'
  }
})

// Interceptor tự động gắn Bearer token
api.interceptors.request.use(config => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Watch props để fill form khi sửa
watch(
  () => props.category,
  (val) => {
    if (val && val.id) {
      form.value = {
        id: val.id,
        ten_danh_muc: val.ten_danh_muc || '',
        ma_danh_muc: val.ma_danh_muc || '',
        trang_thai: val.trang_thai === 1 || val.trang_thai === 'Đang sử dụng'
          ? 'Đang sử dụng'
          : 'Ngừng sử dụng'
      }
    } else {
      // Reset form khi thêm mới
      form.value = {
        id: null,
        ten_danh_muc: '',
        ma_danh_muc: '',
        trang_thai: 'Đang sử dụng'
      }
    }
  },
  { immediate: true }
)

const save = async () => {
  // Validate
  if (!form.value.ten_danh_muc?.trim()) {
    toast.warning('Vui lòng nhập Tên danh mục!')
    return
  }
  if (!form.value.ma_danh_muc?.trim()) {
    toast.warning('Vui lòng nhập Mã danh mục!')
    return
  }

  loading.value = true

  try {
    const payload = {
      ten_danh_muc: form.value.ten_danh_muc.trim(),
      ma_danh_muc: form.value.ma_danh_muc.trim(),
      trang_thai: form.value.trang_thai === 'Đang sử dụng' ? 1 : 0
    }

    let response
    if (form.value.id) {
      // Cập nhật
      response = await api.put(`/api/danh-muc/${form.value.id}`, payload)
      toast.success('Cập nhật danh mục thành công!')
    } else {
      // Thêm mới
      response = await api.post('/api/danh-muc', payload)
      toast.success('Thêm danh mục thành công!')
    }

    // Thông báo cha để refresh table
    emit('saved', response.data)
    emit('close')
  } catch (error) {
    console.error(error)
    const msg = error.response?.data?.message || 'Có lỗi xảy ra khi lưu danh mục!'
    toast.error(msg)

    // Nếu token hết hạn (401), có thể redirect login
    if (error.response?.status === 401) {
      localStorage.clear()
      window.location.href = '/login'
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.form-label {
  font-size: 0.9rem;
}
.modal-content {
  animation: fadeIn 0.2s ease-in-out;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-10px); }
  to   { opacity: 1; transform: translateY(0); }
}
</style>