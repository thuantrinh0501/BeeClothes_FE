<template>
  <div class="container-fluid py-4 px-5">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <router-link to="/khach-hang/them" class="btn btn-warning shadow-sm fw-bold">
        <i class="fas fa-plus me-2"></i>Thêm khách hàng
      </router-link>
    </div>

    <!-- Filter -->
    <KhachHangFilter
      v-model:searchText="search"
      v-model:filterGioiTinh="filterGioiTinh"
      v-model:filterTrangThai="filterTrangThai"
      @reset="resetFilters"
    />

    <!-- Loading -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-warning" style="width: 4rem; height: 4rem"></div>
      <p class="mt-3 text-secondary fw-bold">Đang tải dữ liệu...</p>
    </div>

    <!-- Table + Pagination -->
    <div v-else>
      <KhachHangTable
        :khachHangList="paginatedList"
        @toggle="openToggleModal"
        @delete="openDeleteModal"
      />

      <!-- Pagination -->
      <nav class="d-flex justify-content-between align-items-center mt-4">
        <span class="text-muted small">
          Hiển thị {{ from }}–{{ to }} của <strong>{{ total }}</strong> khách hàng
        </span>

        <ul class="pagination pagination-secondary m-0">
          <li class="page-item" :class="{ disabled: currentPage === 1 }">
            <button class="page-link" @click="prevPage" :disabled="currentPage === 1">Trước</button>
          </li>

          <li
            v-for="page in visiblePages"
            :key="page"
            class="page-item"
            :class="{ active: page === currentPage, disabled: page === '...' }"
          >
            <button v-if="page !== '...'" class="page-link" @click="currentPage = page">
              {{ page }}
            </button>
            <span v-else class="page-link">...</span>
          </li>

          <li class="page-item" :class="{ disabled: currentPage === totalPages }">
            <button class="page-link" @click="nextPage" :disabled="currentPage === totalPages">
              Sau
            </button>
          </li>
        </ul>
      </nav>
    </div>

    <!-- Modal xác nhận đổi trạng thái -->
    <div
      v-if="toggleModal.show"
      class="modal fade show d-block"
      tabindex="-1"
      style="background: rgba(0, 0, 0, 0.5)"
    >
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content rounded-3 shadow">
          <div class="modal-header bg-warning text-dark border-0">
            <h5 class="modal-title fw-bold">Xác nhận thay đổi trạng thái</h5>
            <button @click="closeToggleModal" class="btn-close"></button>
          </div>
          <div class="modal-body text-center py-4">
            <p class="mb-0 fs-5">
              Bạn có chắc muốn
              <strong class="text-danger">{{ toggleModal.willActive ? 'MỞ KHÓA' : 'KHÓA' }}</strong>
              <br />
              khách hàng <strong class="text-primary">{{ toggleModal.ten }}</strong> không?
            </p>
          </div>
          <div class="modal-footer border-0 justify-content-center gap-3">
            <button @click="closeToggleModal" class="btn btn-secondary px-4">Hủy</button>
            <button
              @click="confirmToggle"
              class="btn btn-warning fw-bold px-4"
              :disabled="toggling"
            >
              <span v-if="toggling" class="spinner-border spinner-border-sm me-2"></span>
              Xác nhận
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal xác nhận xóa -->
    <div
      v-if="deleteModal.show"
      class="modal fade show d-block"
      tabindex="-1"
      style="background: rgba(0, 0, 0, 0.5)"
    >
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content rounded-3 shadow">
          <div class="modal-header bg-danger text-white border-0">
            <h5 class="modal-title fw-bold">
              <i class="fas fa-exclamation-triangle me-2"></i>Xác nhận xóa
            </h5>
            <button @click="closeDeleteModal" class="btn-close btn-close-white"></button>
          </div>
          <div class="modal-body text-center py-4">
            <p class="mb-0 fs-5">
              Bạn có chắc muốn <strong class="text-danger">XÓA</strong> khách hàng
              <strong class="text-primary">{{ deleteModal.ten }}</strong> không?<br />
              <small class="text-muted d-block mt-2">Thao tác này không thể hoàn tác!</small>
            </p>
          </div>
          <div class="modal-footer border-0 justify-content-center gap-3">
            <button @click="closeDeleteModal" class="btn btn-secondary px-4">Hủy</button>
            <button @click="confirmDelete" class="btn btn-danger fw-bold px-4" :disabled="deleting">
              <span v-if="deleting" class="spinner-border spinner-border-sm me-2"></span>
              <i v-else class="fas fa-trash me-2"></i>Xóa
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import axios from 'axios'
import { useToast } from 'vue-toastification'
import { useRouter } from 'vue-router' // Nếu cần redirect khi hết token

import KhachHangFilter from '@/components/khachhang/KhachHangFilter.vue'
import KhachHangTable from '@/components/khachhang/KhachHangTable.vue'

const toast = useToast()
const router = useRouter()

// ╔══════════════════════════════════════════════════════╗
// ║               THÊM INTERCEPTOR LẤY TOKEN             ║
// ╚══════════════════════════════════════════════════════╝

// Request interceptor: tự động gắn token vào mọi request
axios.interceptors.request.use(
  (config) => {
    // Thử lấy token từ nhiều key phổ biến (tùy dự án của bạn)
    const token =
      localStorage.getItem('access_token') ||
      localStorage.getItem('token') ||
      localStorage.getItem('auth_token')

    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    config.headers['Content-Type'] = 'application/json'
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor: bắt lỗi 401 → tự động logout
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Xóa token
      localStorage.removeItem('access_token')
      localStorage.removeItem('token')
      localStorage.removeItem('auth_token')

      toast.error('Phiên đăng nhập đã hết hạn! Vui lòng đăng nhập lại.')
      
      // Redirect về login (bỏ comment nếu dùng)
      // router.push('/login')
    }
    return Promise.reject(error)
  }
)

// ╔══════════════════════════════════════════════════════╗
// ║               TOÀN BỘ CODE GỐC (GIỮ NGUYÊN)           ║
// ╚══════════════════════════════════════════════════════╝

const khachHangList = ref<any[]>([])
const loading = ref(true)
const search = ref('')
const filterGioiTinh = ref('')
const filterTrangThai = ref('')
const currentPage = ref(1)
const pageSize = 10

// Modal toggle trạng thái
const toggleModal = ref({
  show: false,
  id: null as number | null,
  ten: '',
  willActive: false,
})
const toggling = ref(false)

// Modal xóa
const deleteModal = ref({
  show: false,
  id: null as number | null,
  ten: '',
})
const deleting = ref(false)

// Lọc + phân trang
const filteredList = computed(() => {
  return khachHangList.value.filter((kh) => {
    const s = search.value.toLowerCase()
    const matchSearch =
      !s ||
      kh.ten_khach_hang?.toLowerCase().includes(s) ||
      kh.so_dien_thoai?.includes(s) ||
      kh.email?.toLowerCase().includes(s) ||
      kh.ma_khach_hang?.toLowerCase().includes(s)

    const matchGender = !filterGioiTinh.value || kh.gioi_tinh === filterGioiTinh.value

    const matchStatus =
      filterTrangThai.value === '' ||
      (filterTrangThai.value === 'true' ? Boolean(kh.trang_thai) : !Boolean(kh.trang_thai))

    return matchSearch && matchGender && matchStatus
  })
})

const total = computed(() => filteredList.value.length)
const totalPages = computed(() => Math.ceil(total.value / pageSize) || 1)
const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredList.value.slice(start, start + pageSize)
})
const from = computed(() => (total.value === 0 ? 0 : (currentPage.value - 1) * pageSize + 1))
const to = computed(() => Math.min(currentPage.value * pageSize, total.value))

const visiblePages = computed(() => {
  const delta = 2
  const range: any[] = []
  const rangeWithDots: any[] = []
  let l: number | undefined

  for (let i = 1; i <= totalPages.value; i++) {
    if (
      i === 1 ||
      i === totalPages.value ||
      (i >= currentPage.value - delta && i <= currentPage.value + delta)
    ) {
      range.push(i)
    }
  }

  range.forEach((i) => {
    if (l) {
      if (i - l === 2) rangeWithDots.push(l + 1)
      else if (i - l !== 1) rangeWithDots.push('...')
    }
    rangeWithDots.push(i)
    l = i
  })

  return rangeWithDots
})

// Navigation
const prevPage = () => currentPage.value > 1 && currentPage.value--
const nextPage = () => currentPage.value < totalPages.value && currentPage.value++

// Reset page khi filter
watch([search, filterGioiTinh, filterTrangThai], () => {
  currentPage.value = 1
})

// Load data
const loadKhachHang = async () => {
  try {
    loading.value = true
    const { data } = await axios.get('http://localhost:8080/api/khach-hang')
    khachHangList.value = Array.isArray(data) ? data : []
    console.log('Đã tải', khachHangList.value.length, 'khách hàng')
    console.log('Sample data:', khachHangList.value[0])
  } catch (err: any) {
    console.error('Lỗi tải danh sách:', err)
    toast.error('Lỗi tải danh sách khách hàng!')
    khachHangList.value = []
  } finally {
    loading.value = false
  }
}

// Toggle trạng thái
const openToggleModal = (kh: any) => {
  toggleModal.value = {
    show: true,
    id: kh.id,
    ten: kh.ten_khach_hang,
    willActive: !Boolean(kh.trang_thai),
  }
}

const closeToggleModal = () => {
  toggleModal.value.show = false
  toggling.value = false
}

const confirmToggle = async () => {
  if (!toggleModal.value.id) return

  toggling.value = true
  try {
    const response = await axios.put(
      `http://localhost:8080/api/khach-hang/toggle/${toggleModal.value.id}`,
    )

    toast.success(
      toggleModal.value.willActive
        ? 'Đã mở khóa tài khoản thành công!'
        : 'Đã khóa tài khoản thành công!',
    )

    await loadKhachHang()
    closeToggleModal()
  } catch (err: any) {
    console.error('Lỗi toggle:', err.response || err)
    const errorMsg =
      err.response?.data?.error || err.response?.data?.message || 'Không thể thay đổi trạng thái!'
    toast.error(errorMsg)
    toggling.value = false
  }
}

// Xóa khách hàng
const openDeleteModal = (kh: any) => {
  deleteModal.value = {
    show: true,
    id: kh.id,
    ten: kh.ten_khach_hang,
  }
}

const closeDeleteModal = () => {
  deleteModal.value.show = false
  deleting.value = false
}

const confirmDelete = async () => {
  if (!deleteModal.value.id) return

  deleting.value = true
  try {
    await axios.delete(`http://localhost:8080/api/khach-hang/${deleteModal.value.id}`)
    toast.success('Xóa khách hàng thành công!')
    await loadKhachHang()
    closeDeleteModal()
  } catch (err: any) {
    console.error('Lỗi xóa:', err)
    const msg = err.response?.data?.error || err.response?.data?.message || 'Xóa thất bại!'
    toast.error(msg)
    deleting.value = false
  }
}

const resetFilters = () => {
  search.value = ''
  filterGioiTinh.value = ''
  filterTrangThai.value = ''
}

onMounted(loadKhachHang)
</script>

<style scoped>
.pagination-secondary .page-link {
  color: #6c757d;
  border-color: #dee2e6;
  background-color: #fff;
  padding: 0.5rem 0.75rem;
  font-size: 0.875rem;
  border-radius: 0.375rem;
  transition: all 0.2s;
}

.pagination-secondary .page-link:hover {
  color: #5a6268;
  background-color: #e9ecef;
  border-color: #dee2e6;
}

.pagination-secondary .page-item.active .page-link {
  background-color: #6c757d;
  border-color: #6c757d;
  color: #fff;
  font-weight: 600;
}

.pagination-secondary .page-item.disabled .page-link {
  color: #6c757d;
  background-color: #fff;
  opacity: 0.65;
}

.modal {
  animation: fadeIn 0.3s ease-in;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
</style>