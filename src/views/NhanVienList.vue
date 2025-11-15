<template>
  <div class="container-fluid p-4">

    <!-- Bộ lọc -->
    <NhanVienFilter
      :provinces="provinces"
      v-model:searchText="search"
      v-model:filterQuyen="filterQuyen"
      v-model:filterTrangThai="filterTrangThai"
      v-model:filterTinh="filterTinh"
      @export="exportExcel"
      @reset="resetFilters"
    />

    <!-- Loading -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-secondary" role="status" style="width: 3rem; height: 3rem;">
        <span class="visually-hidden">Đang tải...</span>
      </div>
    </div>

    <!-- Bảng -->
    <div v-else class="table-responsive" v-if="displayedNhanVien.length > 0">
      <table class="table table-hover table-sm align-middle mb-0">
        <thead class="table-header">
          <tr>
            <th class="text-center p-2" style="width: 3%">STT</th>
            <th class="text-center p-2" style="width: 8%">Ảnh</th>
            <th class="text-center p-2" style="width: 10%">Mã NV</th>
            <th class="text-start p-2" style="width: 15%">Tên Nhân Viên</th>
            <th class="text-center p-2" style="width: 8%">Ngày Sinh</th>
            <th class="text-center p-2" style="width: 5%">Giới Tính</th>
            <th class="text-center p-2" style="width: 10%">Email</th>
            <th class="text-center p-2" style="width: 8%">SĐT</th>
            <th class="text-center p-2" style="width: 8%">Quyền</th>
            <th class="text-start p-2" style="width: 18%">Địa Chỉ</th>
            <th class="text-center p-2" style="width: 8%">Trạng Thái</th>
            <th class="text-center p-2" style="width: 12%">Hành Động</th>
          </tr>
        </thead>
        <tbody class="table-body-custom">
          <tr v-for="(nv, index) in displayedNhanVien" :key="nv?.id">
            <!-- STT -->
            <td class="text-center small text-dark">
              {{ index + 1 + (currentPage - 1) * pageSize }}
            </td>

            <!-- ẢNH -->
            <td class="text-center">
              <img
                v-if="getAnhNhanVien(nv)"
                :src="getImageUrl(getAnhNhanVien(nv))"
                :alt="nv.ten_nhan_vien || nv.tenNhanVien"
                class="img-thumbnail rounded-circle"
                style="width: 40px; height: 40px; object-fit: cover"
                loading="lazy"
                @error="handleImageError"
              />
              <div
                v-else
                class="bg-secondary bg-opacity-25 rounded-circle d-inline-flex align-items-center justify-content-center text-muted"
                style="width: 40px; height: 40px; font-size: 1.2rem"
              >
                <i class="bi bi-person-fill"></i>
              </div>
            </td>

            <!-- MÃ NV -->
            <td class="text-center fw-medium text-dark">{{ nv?.ma_nhan_vien || '-' }}</td>

            <!-- TÊN NV -->
            <td class="text-start fw-semibold text-dark">{{ nv?.ten_nhan_vien || '-' }}</td>

            <!-- NGÀY SINH -->
            <td class="text-center small text-dark">{{ formatDate(nv?.ngay_sinh) }}</td>

            <!-- GIỚI TÍNH -->
            <td class="text-center">
              <span
                class="badge"
                :class="nv?.gioi_tinh === 'Nam' || nv?.gioi_tinh === true ? 'badge-info' : 'badge-warning'"
              >
                {{ nv?.gioi_tinh === 'Nam' || nv?.gioi_tinh === true ? 'Nam' : 'Nữ' }}
              </span>
            </td>

            <!-- EMAIL -->
            <td class="text-center small text-dark">{{ nv?.email || '-' }}</td>

            <!-- SĐT -->
            <td class="text-center text-dark">{{ nv?.so_dien_thoai || '-' }}</td>

            <!-- QUYỀN -->
            <td class="text-center">
              <span class="badge bg-primary">{{ nv?.ten_phan_quyen || '-' }}</span>
            </td>

            <!-- ĐỊA CHỈ -->
            <td class="text-start small address-col">
              <div class="fw-semibold text-dark">{{ nv?.tinh_thanh_pho || '' }}</div>
              <div v-if="nv?.quan_huyen || nv?.xa_phuong" class="text-dark small">
                {{ nv?.quan_huyen || '' }}{{ nv?.quan_huyen && nv?.xa_phuong ? ' - ' : '' }}{{ nv?.xa_phuong || '' }}
              </div>
              <div
                v-if="nv?.dia_chi_cu_the"
                class="text-muted small text-truncate d-block"
                :title="nv?.dia_chi_cu_the"
              >
                {{ nv?.dia_chi_cu_the }}
              </div>
              <em v-else class="text-muted small">—</em>
            </td>

            <!-- TRẠNG THÁI: MÀU XÁM (BẬT) / VÀNG (TẮT) -->
            <td class="text-center">
              <span
                class="badge status-badge"
                :class="nv?.trang_thai === 1 ? 'status-active' : 'status-inactive'"
              >
                <i :class="nv?.trang_thai === 1 ? 'bi bi-check-circle-fill me-1' : 'bi bi-x-circle-fill me-1'"></i>
                {{ nv?.trang_thai === 1 ? 'Đang hoạt động' : 'Ngừng hoạt động' }}
              </span>
            </td>

            <!-- HÀNH ĐỘNG: SỬA (VÀNG) + TOGGLE -->
            <td class="text-center">
              <div class="d-flex gap-2 justify-content-center align-items-center">
                <!-- Nút Sửa (MÀU VÀNG) -->
                <router-link
                  :to="`/nhan-vien/edit/${nv?.id}`"
                  class="btn btn-icon btn-edit-yellow"
                  title="Sửa"
                >
                  <i class="bi bi-pencil-square"></i>
                </router-link>

                <!-- Switch Toggle -->
                <label class="switch" :title="nv?.trang_thai === 1 ? 'Tắt nhân viên' : 'Bật nhân viên'">
                  <input
                    type="checkbox"
                    :checked="nv?.trang_thai === 1"
                    @change="toggleTrangThai(nv?.id)"
                  />
                  <span class="slider round"></span>
                </label>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Không có dữ liệu -->
    <div v-if="!loading && displayedNhanVien.length === 0" class="text-center py-5">
      <i class="bi bi-emoji-frown display-4 text-muted"></i>
      <p class="mt-3 text-muted">Không tìm thấy nhân viên nào</p>
    </div>

    <!-- Phân trang -->
    <div v-if="!loading && totalPages > 1" class="d-flex justify-content-between align-items-center mt-4 mb-3">
      <div class="text-muted small">
        <span class="fw-semibold text-secondary">{{ displayedNhanVien.length }}</span> /
        <span class="fw-semibold">{{ totalItems }}</span> nhân viên
        <span class="text-muted ms-2">|</span>
        <span class="ms-2">
          Trang <span class="fw-semibold text-secondary">{{ currentPage }}</span> / {{ totalPages }}
        </span>
      </div>
      <div class="d-flex align-items-center gap-2">
        <select v-model.number="pageSize" @change="changePageSize" class="form-select form-select-sm" style="width: auto">
          <option :value="5">5</option>
          <option :value="10">10</option>
          <option :value="20">20</option>
          <option :value="50">50</option>
        </select>
        <nav>
          <ul class="pagination pagination-sm mb-0 custom-pagination">
            <li class="page-item" :class="{ disabled: currentPage === 1 }">
              <button class="page-link" @click="changePage(currentPage - 1)">Trước</button>
            </li>
            <li v-for="page in visiblePages" :key="page" class="page-item" :class="{ active: page === currentPage }">
              <button class="page-link" @click="changePage(page)">{{ page }}</button>
            </li>
            <li class="page-item" :class="{ disabled: currentPage === totalPages }">
              <button class="page-link" @click="changePage(currentPage + 1)">Sau</button>
            </li>
          </ul>
        </nav>
      </div>
    </div>

    <!-- Toast -->
    <div class="toast-container position-fixed top-0 end-0 p-3" style="z-index: 9999">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="toast show align-items-center text-white border-0 shadow-lg"
        :class="`bg-${toast.type}`"
        role="alert"
      >
        <div class="d-flex">
          <div class="toast-body fw-semibold">
            <i
              :class="{
                'bi bi-check-circle-fill': toast.type === 'success',
                'bi bi-x-circle-fill': toast.type === 'danger',
                'bi bi-info-circle-fill': toast.type === 'info',
                'bi bi-exclamation-triangle-fill': toast.type === 'warning',
              }"
              class="me-2"
            ></i>
            {{ toast.message }}
          </div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" @click="removeToast(toast.id)"></button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { debounce } from 'lodash-es'
import nhanVienService from '@/service/nhanVienService'
import NhanVienFilter from '@/components/nhanvien/NhanVienFilter.vue'

const router = useRouter()

// === STATE ===
const nhanVien = ref([])
const provinces = ref([])
const loading = ref(false)
const toasts = ref([])

const currentPage = ref(1)
const totalPages = ref(1)
const totalItems = ref(0)
const pageSize = ref(5)

const search = ref('')
const filterQuyen = ref('')
const filterTrangThai = ref('')
const filterTinh = ref('')

// === TOAST ===
const showToast = (msg, type = 'success') => {
  const id = Date.now()
  toasts.value.push({ id, message: msg, type })
  setTimeout(() => removeToast(id), type === 'danger' ? 6000 : 4000)
}
const removeToast = (id) => {
  toasts.value = toasts.value.filter((t) => t.id !== id)
}

// === FORMAT ===
const formatDate = (d) => (d ? new Date(d).toLocaleDateString('vi-VN') : '-')

// === ẢNH ===
const getAnhNhanVien = (nv) => nv?.anh_nhan_vien || nv?.anhNhanVien || nv?.AnhNhanVien || null

const getImageUrl = (fileName) => {
  if (!fileName) return null
  if (fileName.startsWith('http')) return fileName
  if (fileName.startsWith('/uploads')) return `http://localhost:5000${fileName}`
  return `http://localhost:5000/uploads/nhanvien/${fileName}`
}

const handleImageError = (event) => {
  const parent = event.target.parentElement
  if (parent) {
    parent.innerHTML = `
      <div class="bg-secondary bg-opacity-25 rounded-circle d-inline-flex align-items-center justify-content-center text-muted" 
           style="width: 40px; height: 40px;">
        <i class="bi bi-person-fill"></i>
      </div>
    `
  }
}

// === TOGGLE TRẠNG THÁI ===
async function toggleTrangThai(id) {
  const nv = nhanVien.value.find(n => n.id === id)
  if (!nv) return

  const oldStatus = nv.trang_thai
  const newStatus = oldStatus === 1 ? 0 : 1

  // Optimistic UI
  nv.trang_thai = newStatus

  try {
    await nhanVienService.toggleStatus(id)
    showToast(newStatus === 1 ? 'Đã bật nhân viên!' : 'Đã tắt nhân viên!', 'success')
  } catch (err) {
    nv.trang_thai = oldStatus
    showToast('Không thể thay đổi trạng thái!', 'danger')
  }
}

// === API ===
async function loadNhanVien(page = 0) {
  loading.value = true
  try {
    const res = await nhanVienService.getAll(page, pageSize.value, search.value, {
      quyen: filterQuyen.value,
      trangThai: filterTrangThai.value,
      tinh: filterTinh.value,
    })
    const result = res.data
    nhanVien.value = Array.isArray(result.data) ? result.data : []
    totalItems.value = result.totalItems || 0
    totalPages.value = result.totalPages || 1
    currentPage.value = (result.currentPage ?? 0) + 1
  } catch (err) {
    console.error('Lỗi load nhân viên:', err)
    showToast('Không thể tải dữ liệu!', 'danger')
    nhanVien.value = []
    totalItems.value = 0
    totalPages.value = 1
    currentPage.value = 1
  } finally {
    loading.value = false
  }
}

async function loadProvinces() {
  try {
    const { default: axios } = await import('axios')
    const res = await axios.get('https://provinces.open-api.vn/api/p/')
    provinces.value = Array.isArray(res.data) ? res.data : []
  } catch (err) {
    console.error('Lỗi tải tỉnh:', err)
  }
}

const exportExcel = async () => {
  try {
    const res = await nhanVienService.exportExcel()
    const url = window.URL.createObjectURL(new Blob([res.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `nhan_vien_${new Date().toISOString().slice(0, 10)}.xlsx`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    showToast('Xuất Excel thành công!', 'success')
  } catch {
    showToast('Lỗi xuất file!', 'danger')
  }
}

// === PAGINATION & FILTER ===
const debouncedFetch = debounce(() => {
  currentPage.value = 1
  loadNhanVien(0)
}, 400)

watch([search, filterQuyen, filterTrangThai, filterTinh], debouncedFetch, { deep: true })
watch(currentPage, () => loadNhanVien(currentPage.value - 1))
watch(pageSize, () => {
  currentPage.value = 1
  loadNhanVien(0)
})

const changePage = (p) => {
  if (p >= 1 && p <= totalPages.value && p !== currentPage.value) {
    currentPage.value = p
  }
}
const changePageSize = () => {
  currentPage.value = 1
  loadNhanVien(0)
}
const resetFilters = () => {
  search.value = ''
  filterQuyen.value = ''
  filterTrangThai.value = ''
  filterTinh.value = ''
  currentPage.value = 1
  pageSize.value = 5
  loadNhanVien(0)
}

// === COMPUTED ===
const displayedNhanVien = computed(() => Array.isArray(nhanVien.value) ? nhanVien.value : [])

const visiblePages = computed(() => {
  const pages = []
  const max = Math.min(totalPages.value, 5)
  let start = Math.max(1, currentPage.value - 2)
  let end = Math.min(totalPages.value, start + max - 1)
  if (end - start + 1 < max) start = Math.max(1, end - max + 1)
  for (let i = start; i <= end; i++) pages.push(i)
  return pages
})

// === MOUNTED ===
onMounted(() => {
  loadNhanVien()
  loadProvinces()
})
</script>

<style scoped>
/* === TABLE === */
.table-header th {
  background-color: #6c757d !important;
  color: white !important;
  font-weight: 600;
  text-align: center;
  padding: 12px !important;
  font-size: 0.9rem;
  white-space: nowrap;
  border-bottom: 2px solid #dee2e6;
}
.table-sm td {
  vertical-align: middle;
  padding: 10px 12px !important;
  font-size: 0.9rem;
  color: #333 !important;
  line-height: 1.5;
}
.table-body-custom {
  background-color: #f9f9f9 !important;
}
.table-body-custom tr {
  background-color: #ffffff !important;
  transition: background-color 0.2s ease;
}
.table-body-custom tr:hover {
  background-color: #f1f3f5 !important;
}
.address-col {
  line-height: 1.45;
  max-width: 260px;
  overflow: hidden;
  word-break: break-word;
  white-space: normal;
}
.address-col > div {
  display: block;
  margin-bottom: 4px;
}
.address-col .text-truncate {
  max-width: 100%;
  display: block;
}
.table-sm td:nth-child(4) {
  font-weight: 600;
  color: #222;
}
.table-sm td:last-child {
  padding: 8px 10px !important;
}

/* === BADGES === */
.badge {
  font-size: 0.75rem;
  padding: 5px 10px;
  font-weight: 500;
}
.badge-info { background: #17a2b8; color: white; }
.badge-warning { background: #ffc107; color: #333; }
.bg-primary { background: #007bff !important; }

/* === TRẠNG THÁI MÀU MỚI === */
.status-badge {
  font-weight: 600;
  border-radius: 6px;
  padding: 6px 12px;
  min-width: 130px;
}
.status-active {
  background-color: #6c757d !important;
  color: white !important;
}
.status-inactive {
  background-color: #ffc107 !important;
  color: #212529 !important;
}

/* === ACTION BUTTONS === */
.btn-icon {
  width: 34px; height: 34px; padding: 0;
  display: inline-flex; align-items: center; justify-content: center;
  border-radius: 6px; border: none; font-size: 1rem;
  transition: all 0.2s; cursor: pointer;
}

/* NÚT SỬA - MÀU VÀNG */
.btn-edit-yellow {
  background: #ffc107; color: #212529;
}
.btn-edit-yellow:hover {
  background: #e0a800; color: #212529;
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(255, 193, 7, 0.4);
}

/* === SWITCH TOGGLE === */
.switch {
  position: relative;
  display: inline-block;
  width: 52px;
  height: 28px;
  margin: 0;
}
.switch input {
  opacity: 0; width: 0; height: 0;
}
.slider {
  position: absolute;
  cursor: pointer;
  top: 0; left: 0; right: 0; bottom: 0;
  background-color: #ffc107;
  transition: .3s;
  border-radius: 34px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.2);
}
.slider:before {
  position: absolute;
  content: "";
  height: 22px; width: 22px;
  left: 3px; bottom: 3px;
  background-color: white;
  transition: .3s;
  border-radius: 50%;
  box-shadow: 0 1px 3px rgba(0,0,0,0.3);
}
input:checked + .slider {
  background-color: #6c757d;
}
input:checked + .slider:before {
  transform: translateX(24px);
}
.slider.round { border-radius: 34px; }
.slider.round:before { border-radius: 50%; }
.switch:hover .slider {
  box-shadow: 0 2px 6px rgba(0,0,0,0.25);
}

/* === PAGINATION === */
.custom-pagination .page-item .page-link {
  border: 1px solid #ced4da; color: #6c757d; background-color: #fff;
  padding: 0.375rem 0.75rem; margin: 0 2px; border-radius: 6px !important;
  font-weight: 500; min-width: 38px; text-align: center; transition: all 0.2s ease;
}
.custom-pagination .page-item .page-link:hover {
  background-color: #e9ecef; border-color: #6c757d; color: #495057;
}
.custom-pagination .page-item.active .page-link {
  background-color: #6c757d !important; border-color: #6c757d !important;
  color: white !important; font-weight: 600;
  box-shadow: 0 2px 6px rgba(108, 117, 125, 0.3);
}
.custom-pagination .page-item.disabled .page-link {
  color: #adb5bd; background-color: #f8f9fa; border-color: #dee2e6;
  cursor: not-allowed; opacity: 0.65;
}
</style>