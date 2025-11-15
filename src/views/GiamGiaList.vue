<template>
  <div class="container-fluid p-4">

    <!-- Bộ lọc -->
    <div class="card shadow-sm border-0 mb-4">
      <div class="card-header bg-secondary text-white fw-semibold">
        <i class="bi bi-search"></i> Bộ lọc tìm kiếm
      </div>
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-4">
            <label class="form-label fw-semibold">Tìm Phiếu Giảm Giá</label>
            <input
              v-model="filters.search"
              @input="debouncedFetch"
              class="form-control form-control-sm"
              placeholder="Nhập bất kỳ ký tự nào..."
            />
          </div>

          <div class="col-md-3">
            <label class="form-label fw-semibold">Trạng thái</label>
            <select
              v-model="filters.trangThai"
              @change="debouncedFetch"
              class="form-select form-select-sm"
            >
              <option value="">Tất cả</option>
              <option value="dang-dien-ra">Đang diễn ra</option>
              <option value="da-ket-thuc">Đã kết thúc</option>
              <option value="sap-dien-ra">Sắp diễn ra</option>
            </select>
          </div>

          <div class="col-md-3">
            <label class="form-label fw-semibold">Từ ngày</label>
            <input
              type="date"
              v-model="filters.ngayBatDau"
              @change="debouncedFetch"
              class="form-control form-control-sm"
            />
          </div>

          <div class="col-md-3">
            <label class="form-label fw-semibold">Đến ngày</label>
            <input
              type="date"
              v-model="filters.ngayKetThuc"
              @change="debouncedFetch"
              class="form-control form-control-sm"
            />
          </div>
        </div>

        <div class="mt-4 text-end">
          <button @click="resetFilters" class="btn btn-outline-secondary btn-sm me-2">
            <i class="bi bi-arrow-counterclockwise"></i> Đặt lại
          </button>
          <router-link to="/phieu-giam-gia/add" class="btn btn-secondary btn-sm me-2">
            <i class="bi bi-plus-circle"></i> Thêm Phiếu
          </router-link>
          <button class="btn btn-secondary btn-sm me-2" @click="exportExcel">
            <i class="bi bi-file-earmark-excel"></i> Xuất Excel
          </button>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-secondary" role="status" style="width: 3rem; height: 3rem;">
        <span class="visually-hidden">Đang tải...</span>
      </div>
    </div>

    <!-- Bảng -->
    <div v-else class="table-responsive" v-if="displayedPhieuGiamGia.length > 0">
      <table class="table table-hover table-sm align-middle mb-0">
        <thead class="table-header">
          <tr>
            <th class="text-center p-2" style="width: 3%">STT</th>
            <th class="p-2" style="width: 8%">Mã phiếu</th>
            <th class="p-2" style="width: 15%">Tên phiếu</th>
            <th class="text-center p-2" style="width: 7%">Loại Giảm</th>
            <th class="text-center p-2" style="width: 9%">Loại phiếu</th>
            <th class="text-center p-2" style="width: 9%">Giá trị</th>
            <th class="text-center p-2" style="width: 10%">Điều kiện</th>
            <th class="text-center p-2" style="width: 5%">SL</th>
            <th class="text-center p-2" style="width: 8%">Bắt đầu</th>
            <th class="text-center p-2" style="width: 8%">Kết thúc</th>
            <th class="text-center p-2" style="width: 8%">Trạng thái</th>
            <th class="text-center p-2" style="width: 19%">Hành động</th>
          </tr>
        </thead>
        <tbody class="table-body-custom">
          <tr v-for="(item, index) in displayedPhieuGiamGia" :key="item.id">
            <td class="text-center small text-dark">
              {{ index + 1 + (currentPage - 1) * pageSize }}
            </td>
            <td class="fw-medium text-dark">{{ item.maPhieuGiamGia }}</td>
            <td class="text-start fw-semibold text-dark">{{ item.tenPhieuGiamGia }}</td>
            <td class="text-center">
              <span :class="item.loaiGiam === 1 ? 'badge badge-info' : 'badge badge-warning'">
                {{ formatLoai(item.loaiGiam) }}
              </span>
            </td>
            <td class="text-center">
              <span :class="item.loaiPhieuGiamGia === 0 ? 'badge bg-success' : 'badge bg-danger'">
                {{ formatLoaiPhieuGiamGia(item.loaiPhieuGiamGia) }}
              </span>
            </td>
            <td class="text-warning text-center fw-bold">
              {{ formatGiaTriGiam(item.giaTriGiam, item.loaiGiam) }}
            </td>
            <td class="text-center small text-muted" style="line-height: 1.3; font-size: 0.8rem">
              <div v-if="item.dieuKienToiThieu">
                ≥ {{ formatGiaTriGiam(item.dieuKienToiThieu, 0) }}
              </div>
              <div v-if="item.dieuKienToiDa">
                ≤ {{ formatGiaTriGiam(item.dieuKienToiDa, 0) }}
              </div>
            </td>
            <td class="text-center">{{ item.soLuongDung || '∞' }}</td>
            <td class="text-center small text-dark">{{ formatDate(item.ngayBatDau) }}</td>
            <td class="text-center small text-dark">{{ formatDate(item.ngayKetThuc) }}</td>
            <td class="text-center">
              <span :class="formatTrangThai(item).badge" class="badge status-badge">
                <i :class="formatTrangThai(item).icon" class="me-1"></i>
                {{ formatTrangThai(item).text }}
              </span>
            </td>

            <!-- HÀNH ĐỘNG -->
            <td class="text-center">
              <div class="d-flex gap-2 justify-content-center align-items-center">
                <!-- Sửa -->
                <router-link
                  :to="{ name: 'SuaGiamGia', params: { id: item.id } }"
                  class="btn btn-icon btn-edit-yellow"
                  title="Sửa"
                >
                  <i class="bi bi-pencil-square"></i>
                </router-link>

                <!-- Toggle -->
                <label
                  class="switch"
                  :title="toggleTitle(item)"
                  :class="{ 'opacity-50': formatTrangThai(item).text !== 'Đang diễn ra' }"
                >
                  <input
                    type="checkbox"
                    :checked="item.trangThai && formatTrangThai(item).text === 'Đang diễn ra'"
                    @change="toggleStatus(item)"
                    :disabled="formatTrangThai(item).text !== 'Đang diễn ra'"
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
    <div v-if="!loading && displayedPhieuGiamGia.length === 0" class="text-center py-5">
      <i class="bi bi-emoji-frown display-4 text-muted"></i>
      <p class="mt-3 text-muted">Không tìm thấy phiếu giảm giá nào</p>
    </div>

    <!-- Phân trang -->
    <div v-if="!loading && totalPages > 1" class="d-flex justify-content-between align-items-center mt-4 mb-3">
      <div class="text-muted small">
        <span class="fw-semibold text-secondary">{{ displayedPhieuGiamGia.length }}</span> /
        <span class="fw-semibold">{{ totalElements }}</span> phiếu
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
import { ref, computed, onMounted, watch, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { debounce } from 'lodash-es'
import phieuGiamGiaService from '../service/phieuGiamGiaService.js'

const router = useRouter()

// === STATE ===
const phieuGiamGia = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const totalPages = ref(1)
const totalElements = ref(0)
const loading = ref(false)

const filters = ref({
  search: '',
  trangThai: '',
  giaMax: 10000000,
  ngayBatDau: '',
  ngayKetThuc: '',
})

const toasts = ref([])

// === FORMAT ===
const formatGiaTriGiam = (giaTri, loai) => {
  if (giaTri === null || giaTri === undefined || giaTri === '') return '-'
  if (loai === 1) {
    const percent = Number(giaTri)
    if (isNaN(percent)) return '-'
    return `${percent}%`
  }
  const amount = Number(giaTri)
  if (isNaN(amount)) return '-'
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(amount)
}
const formatLoai = (l) => (l === 1 ? 'Giảm theo %' : 'Giảm tiền mặt')
const formatLoaiPhieuGiamGia = (l) => (l === 0 ? 'Công khai' : 'Cá nhân')
const formatDate = (d) => (d ? new Date(d).toLocaleDateString('vi-VN') : '-')

const formatTrangThai = (item) => {
  if (!item.ngayBatDau || !item.ngayKetThuc)
    return { text: 'Chưa đặt ngày', badge: 'status-inactive', icon: 'bi bi-calendar-x' }
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  const start = new Date(item.ngayBatDau)
  start.setHours(0, 0, 0, 0)
  const end = new Date(item.ngayKetThuc)
  end.setHours(0, 0, 0, 0)
  if (now < start)
    return { text: 'Sắp diễn ra', badge: 'status-inactive', icon: 'bi bi-clock-history' }
  if (now <= end)
    return { text: 'Đang diễn ra', badge: 'status-active', icon: 'bi bi-check-circle-fill' }
  return { text: 'Đã kết thúc', badge: 'status-inactive', icon: 'bi bi-x-circle-fill' }
}

const toggleTitle = (item) => {
  const status = formatTrangThai(item).text
  if (status !== 'Đang diễn ra') return status
  return item.trangThai ? 'Tắt phiếu' : 'Bật phiếu'
}

// === TOAST ===
const showToast = (msg, type = 'success') => {
  const id = Date.now()
  toasts.value.push({ id, message: msg, type })
  setTimeout(() => removeToast(id), type === 'danger' ? 6000 : 4000)
}
const removeToast = (id) => {
  toasts.value = toasts.value.filter((t) => t.id !== id)
}

// === API CALL ===
const fetchPhieuGiamGia = async () => {
  loading.value = true
  try {
    const res = await phieuGiamGiaService.getAll(
      currentPage.value - 1,
      pageSize.value,
      filters.value,
    )

    let data = res.data.data || []

    // ĐẢM BẢO PHIẾU MỚI NHẤT LUÔN Ở ĐẦU - SORT THEO ID GIẢM DẦN
    data.sort((a, b) => (b.id || 0) - (a.id || 0))

    phieuGiamGia.value = data.map((p) => ({
      id: p.id,
      maPhieuGiamGia: p.ma_phieu_giam_gia,
      tenPhieuGiamGia: p.ten_phieu_giam_gia,
      loaiGiam: p.loai_giam,
      loaiPhieuGiamGia: p.loai_phieu_giam_gia,
      dieuKienToiThieu: p.dieu_kien_toi_thieu,
      dieuKienToiDa: p.dieu_kien_toi_da,
      giaTriGiam: p.gia_tri_giam,
      soLuongDung: p.so_luong_dung,
      ngayBatDau: p.ngay_bat_dau,
      ngayKetThuc: p.ngay_ket_thuc,
      trangThai: p.trang_thai,
    }))

    currentPage.value = (res.data.currentPage || 0) + 1
    totalPages.value = res.data.totalPages || 1
    totalElements.value = res.data.totalItems || 0
  } catch (err) {
    console.error(err)
    showToast('Không thể tải dữ liệu!', 'danger')
  } finally {
    loading.value = false
  }
}

const toggleStatus = async (item) => {
  if (formatTrangThai(item).text !== 'Đang diễn ra') return
  const oldStatus = item.trangThai
  item.trangThai = !oldStatus
  try {
    await phieuGiamGiaService.toggleStatus(item.id)
    showToast(item.trangThai ? 'Đã bật phiếu!' : 'Đã tắt phiếu!', 'success')
  } catch (err) {
    item.trangThai = oldStatus
    showToast('Không thể thay đổi trạng thái!', 'danger')
  }
}

const exportExcel = async () => {
  try {
    const res = await phieuGiamGiaService.exportExcel()
    const url = window.URL.createObjectURL(new Blob([res.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `phieu_giam_gia_${new Date().toISOString().slice(0, 10)}.xlsx`)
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
  fetchPhieuGiamGia()
}, 400)

watch(filters, debouncedFetch, { deep: true })
watch(currentPage, fetchPhieuGiamGia)
watch(pageSize, () => {
  currentPage.value = 1
  fetchPhieuGiamGia()
})

const changePage = (p) => {
  if (p >= 1 && p <= totalPages.value && p !== currentPage.value) {
    currentPage.value = p
  }
}
const changePageSize = () => {
  currentPage.value = 1
  fetchPhieuGiamGia()
}
const resetFilters = () => {
  filters.value = { search: '', trangThai: '', giaMax: 10000000, ngayBatDau: '', ngayKetThuc: '' }
  currentPage.value = 1
  pageSize.value = 10
  fetchPhieuGiamGia()
}

// === COMPUTED ===
const displayedPhieuGiamGia = computed(() => phieuGiamGia.value)
const visiblePages = computed(() => {
  const pages = []
  const max = Math.min(totalPages.value, 5)
  let start = Math.max(1, currentPage.value - 2)
  let end = Math.min(totalPages.value, start + max - 1)
  if (end - start + 1 < max) start = Math.max(1, end - max + 1)
  for (let i = start; i <= end; i++) pages.push(i)
  return pages
})

// === MOUNTED + LẮNG NGHE SỰ KIỆN THÊM PHIẾU ===
// === MOUNTED + LẮNG NGHE SỰ KIỆN THÊM PHIẾU ===
let phieuAddedListener = null

onMounted(() => {
  fetchPhieuGiamGia()

  // KHI THÊM MỚI → TỰ ĐỘNG VỀ TRANG 1 + HIỆN Ở ĐẦU
  phieuAddedListener = (e) => {
    const shouldReloadPage1 = e.detail?.reloadToPage1 === true
    console.log('Nhận sự kiện phieu-added →', shouldReloadPage1 ? 'Tải lại trang 1' : 'Tải lại trang hiện tại')
    
    if (shouldReloadPage1) {
      currentPage.value = 1
    }
    fetchPhieuGiamGia()
    
    if (shouldReloadPage1) {
      showToast('Đã thêm phiếu mới – hiển thị ở đầu trang 1!', 'success')
    }
  }
  document.addEventListener('phieu-added', phieuAddedListener)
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

/* === BADGES === */
.badge {
  font-size: 0.75rem;
  padding: 5px 10px;
  font-weight: 500;
}
.badge-info { background: #17a2b8; color: white; }
.badge-warning { background: #ffc107; color: #333; }
.bg-success { background: #28a745 !important; color: white; }
.bg-danger { background: #dc3545 !important; color: white; }

/* === TRẠNG THÁI */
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
.switch.opacity-50 {
  opacity: 0.5;
  pointer-events: none;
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