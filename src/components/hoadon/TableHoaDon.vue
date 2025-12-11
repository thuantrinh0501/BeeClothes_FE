<template>
  <div class="table-container">
    <!-- Tabs -->
    <div class="mb-4 d-flex flex-wrap gap-2">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        class="btn btn-secondary btn-tab"
        :class="{ 'btn-tab-active': currentTab === tab.key }"
        @click="switchTab(tab.key)"
      >
        {{ tab.label }} ({{ tabCounts[tab.key] }})
      </button>
    </div>

    <!-- Bảng -->
    <div class="table-responsive shadow-sm rounded">
      <table class="table table-hover align-middle mb-0">
        <thead class="table-light">
          <tr>
            <th class="p-2">STT</th>
            <th class="p-2">Mã Hóa Đơn</th>
            <th class="p-2">Khách Hàng</th>
            <th class="p-2">Nhân Viên</th>
            <th class="p-2">Loại</th>
            <th class="p-2">Ngày Tạo</th>
            <th class="p-2">Tổng Tiền</th>
            <th class="p-2">Trạng Thái</th>
            <th class="p-2">Chi Tiết</th>
            <th class="p-2">Hành Động</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(hd, i) in displayHoaDons" :key="hd.id + '-' + hd.chi_tiet_active">
            <td class="p-2">{{ (props.currentPage - 1) * props.pageSize + i + 1 }}</td>
            <td class="p-2">{{ hd.ma_hoa_don || 'N/A' }}</td>
            <td class="p-2">
              <div>{{ hd.ten_khach_hang || 'N/A' }}</div>
              <small class="text-muted">{{ hd.so_dien_thoai_khach_hang || 'N/A' }}</small>
            </td>
            <td class="p-2">{{ hd.ten_nhan_vien || 'N/A' }}</td>
            <td class="p-2">{{ hd.loai_hoa_don || 'N/A' }}</td>
            <td class="p-2">
              {{
                hd.ngay_tao_hoa_don
                  ? new Date(hd.ngay_tao_hoa_don).toLocaleDateString('vi-VN')
                  : 'N/A'
              }}
            </td>
            <td class="p-2 text-secondary fw-bold">
              {{
                hd.tong_tien_sau_giam
                  ? hd.tong_tien_sau_giam.toLocaleString('vi-VN') + ' VND'
                  : 'N/A'
              }}
            </td>

            <!-- Badge Trạng Thái -->
            <td class="p-2">
              <span
                class="badge px-3 py-2 text-light fw-semibold"
                :class="hd.trang_thai ? 'bg-secondary' : 'bg-warning'"
                :style="
                  hd.trang_thai
                    ? 'cursor: not-allowed; opacity: 0.7;'
                    : 'cursor: pointer; user-select: none;'
                "
                @click="hd.trang_thai ? null : openConfirmPaymentModal(hd)"
              >
                {{ hd.trang_thai ? 'Đã thanh toán' : 'Chưa thanh toán' }}
              </span>
            </td>

            <td class="p-2">
              <div
                class="btn-toggle"
                :class="{ active: hd.chi_tiet_active }"
                @click="openConfirmToggleModal(hd)"
                :title="hd.chi_tiet_active ? 'Hoạt động' : 'Ngừng hoạt động'"
              ></div>
            </td>

            <!-- Hành động -->
            <td class="p-2">
              <div class="d-flex gap-1 justify-content-center">
                <button class="btn btn-warning btn-sm" @click="handleDetail(hd)" title="Chi tiết">
                  <i class="bi bi-eye-fill"></i>
                </button>
                <button
                  class="btn btn-warning btn-sm"
                  @click="generateAndShowQR(hd)"
                  title="QR Hóa Đơn"
                >
                  <i class="bi bi-qr-code"></i>
                </button>
              </div>
            </td>
          </tr>
          <tr v-if="!displayHoaDons.length">
            <td colspan="10" class="text-center text-muted py-4">Không có dữ liệu</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Phân trang -->
    <nav class="d-flex justify-content-between align-items-center mt-3">
      <span class="text-muted ms-2">
        Hiển thị {{ startIndex + 1 }}–{{ endIndex }} / {{ filteredTotalElements }} hóa đơn (tổng:
        {{ props.totalElements }})
      </span>
      <ul class="pagination m-0 pagination-secondary">
        <li class="page-item" :class="{ disabled: props.currentPage === 1 }">
          <button class="page-link" @click="goToPage(props.currentPage - 1)">Trước</button>
        </li>
        <li
          v-for="p in props.totalPages"
          :key="p"
          class="page-item"
          :class="{ active: p === props.currentPage }"
        >
          <button class="page-link" @click="goToPage(p)">{{ p }}</button>
        </li>
        <li class="page-item" :class="{ disabled: props.currentPage === props.totalPages }">
          <button class="page-link" @click="goToPage(props.currentPage + 1)">Sau</button>
        </li>
      </ul>
    </nav>

    <!-- QR Modal -->
    <div
      v-if="showQRModal"
      class="modal fade show d-block"
      style="background: rgba(0, 0, 0, 0.6)"
      tabindex="-1"
    >
      <div class="modal-dialog modal-dialog-centered modal-sm">
        <div class="modal-content border-0 shadow-lg">
          <div class="modal-header bg-warning text-dark p-3 rounded-top">
            <h5 class="modal-title fs-6 fw-bold">QR Hóa Đơn {{ selectedHoaDon?.ma_hoa_don }}</h5>
            <button class="btn-close" @click="closeQRModal"></button>
          </div>
          <div class="modal-body p-4 text-center bg-light">
            <div
              v-if="qrBase64"
              class="d-flex justify-content-center p-3 bg-white rounded shadow-sm"
            >
              <img
                :src="'data:image/png;base64,' + qrBase64"
                style="width: 200px; height: 200px"
                class="border"
              />
            </div>
            <div v-else class="text-muted">Đang tạo QR...</div>
            <p class="text-sm text-muted mt-3">Quét để xem chi tiết hóa đơn</p>
          </div>
          <div class="modal-footer bg-secondary text-white p-2 justify-content-center gap-2">
            <button class="btn btn-sm btn-outline-light" @click="openQRUrl">Xem Hóa Đơn</button>
            <button class="btn btn-sm btn-light text-dark" @click="closeQRModal">Đóng</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Toggle -->
    <div
      v-if="showToggleConfirmModal"
      class="modal fade show d-block"
      style="background: rgba(0, 0, 0, 0.6)"
      tabindex="-1"
    >
      <div class="modal-dialog modal-dialog-centered modal-sm">
        <div class="modal-content border-0 shadow-lg">
          <div class="modal-header bg-warning text-dark p-3 rounded-top">
            <h5 class="modal-title fs-6 fw-bold">Xác nhận hành động</h5>
            <button class="btn-close" @click="closeToggleConfirmModal"></button>
          </div>
          <div class="modal-body p-4 text-center bg-light">
            <p class="mb-0 fw-medium">{{ toggleConfirmMessage }}</p>
          </div>
          <div class="modal-footer bg-secondary text-white p-2 justify-content-center gap-2">
            <button class="btn btn-sm btn-light text-dark" @click="closeToggleConfirmModal">
              Hủy
            </button>
            <button class="btn btn-sm btn-outline-light" @click="confirmToggle">OK</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Thanh toán -->
    <div
      v-if="showPaymentConfirmModal"
      class="modal fade show d-block"
      style="background: rgba(0, 0, 0, 0.6)"
      tabindex="-1"
    >
      <div class="modal-dialog modal-dialog-centered modal-sm">
        <div class="modal-content border-0 shadow-lg">
          <div class="modal-header bg-warning text-dark p-3 rounded-top">
            <h5 class="modal-title fs-6 fw-bold">Cập nhật trạng thái</h5>
            <button class="btn-close" @click="closePaymentConfirmModal"></button>
          </div>
          <div class="modal-body p-4 text-center bg-light">
            <p class="mb-0 fw-medium">{{ paymentConfirmMessage }}</p>
          </div>
          <div class="modal-footer bg-secondary text-white p-2 justify-content-center gap-2">
            <button class="btn btn-sm btn-light text-dark" @click="closePaymentConfirmModal">
              Hủy
            </button>
            <button class="btn btn-sm btn-outline-light" @click="confirmPaymentToggle">OK</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/config/axios'           // ĐÃ CÓ TOKEN + REFRESH TỰ ĐỘNG
import { useToast } from 'vue-toastification'
import QRCode from 'qrcode'

const router = useRouter()
const toast = useToast()

const props = defineProps({
  hoaDons: { type: Array, required: true, default: () => [] },
  totalPages: { type: Number, default: 1 },
  totalElements: { type: Number, default: 0 },
  currentPage: { type: Number, default: 1 },
  pageSize: { type: Number, default: 10 },
})

const emit = defineEmits(['update:current-page', 'update:tab', 'reload-data'])

const currentTab = ref('all')
const showQRModal = ref(false)
const showToggleConfirmModal = ref(false)
const showPaymentConfirmModal = ref(false)
const selectedHoaDon = ref(null)
const qrBase64 = ref(null)
const toggleConfirmMessage = ref('')
const pendingToggleHoaDon = ref(null)
const paymentConfirmMessage = ref('')
const pendingPaymentHoaDon = ref(null)

const tabs = [
  { key: 'all', label: 'Tất cả' },
  { key: 'paid', label: 'Đã thanh toán' },
  { key: 'pending', label: 'Chưa thanh toán' },
  { key: 'inactive', label: 'Ngừng hoạt động' },
]

const tabCounts = ref({ all: 0, paid: 0, pending: 0, inactive: 0 })

// LẤY SỐ LƯỢNG THEO TAB (có token)
const fetchTabCounts = async () => {
  try {
    const res = await api.get('/hoa-don/tab-counts')
    tabCounts.value = res.data
  } catch (err) {
    // Fallback: tính từ danh sách hiện có (khi backend không hỗ trợ)
    const list = props.hoaDons
    const active = list.filter((hd) => hd.chi_tiet_active === true).length
    tabCounts.value = {
      all: active,
      paid: list.filter((hd) => hd.trang_thai && hd.chi_tiet_active).length,
      pending: list.filter((hd) => !hd.trang_thai && hd.chi_tiet_active).length,
      inactive: list.length - active,
    }
  }
}

onMounted(fetchTabCounts)
watch(currentTab, fetchTabCounts)

const displayHoaDons = computed(() => {
  let list = props.hoaDons.map((hd) => ({
    ...hd,
    ten_nhan_vien: hd.ten_nhan_vien || 'Chưa có',
    chi_tiet_active: hd.chi_tiet_active ?? false,
  }))

  if (currentTab.value === 'all') return list.filter((hd) => hd.chi_tiet_active)
  if (currentTab.value === 'inactive') return list.filter((hd) => !hd.chi_tiet_active)
  if (currentTab.value === 'paid') return list.filter((hd) => hd.trang_thai && hd.chi_tiet_active)
  if (currentTab.value === 'pending') return list.filter((hd) => !hd.trang_thai && hd.chi_tiet_active)
  return list
})

const filteredTotalElements = computed(() => displayHoaDons.value.length)
const startIndex = computed(() => (props.currentPage - 1) * props.pageSize)
const endIndex = computed(() =>
  Math.min(startIndex.value + props.pageSize, filteredTotalElements.value)
)

const switchTab = async (tab) => {
  currentTab.value = tab
  emit('update:tab', tab)
  emit('update:current-page', 1)
  await fetchTabCounts()
}

const goToPage = (page) => {
  if (page < 1 || page > props.totalPages) return
  emit('update:current-page', page)
}

// TOGGLE CHI TIẾT HOÁ ĐƠN (có token)
const openConfirmToggleModal = (hd) => {
  toggleConfirmMessage.value = hd.chi_tiet_active
    ? 'Bạn có chắc muốn NGỪNG HOẠT ĐỘNG chi tiết hóa đơn này?'
    : 'Bạn có chắc muốn KÍCH HOẠT chi tiết hóa đơn này?'
  pendingToggleHoaDon.value = hd
  showToggleConfirmModal.value = true
}

const confirmToggle = async () => {
  if (!pendingToggleHoaDon.value) return
  const hd = pendingToggleHoaDon.value
  const wasActive = hd.chi_tiet_active

  try {
    await api.put(`/hoa-don/chi-tiet/toggle-all/${hd.id}`)
    await emit('reload-data')
    await fetchTabCounts()
    await nextTick()

    toast.success(wasActive ? 'Đã ngừng hoạt động!' : 'Đã kích hoạt!')

    if (displayHoaDons.value.length === 0 && currentTab.value === 'inactive') {
      switchTab('all')
    }
  } catch (err) {
    toast.error('Lỗi: ' + (err.response?.data?.message || err.message))
  } finally {
    closeToggleConfirmModal()
  }
}

const closeToggleConfirmModal = () => {
  showToggleConfirmModal.value = false
  toggleConfirmMessage.value = ''
  pendingToggleHoaDon.value = null
}

// THANH TOÁN HOÁ ĐƠN (có token)
const openConfirmPaymentModal = (hd) => {
  if (hd.trang_thai) {
    toast.info('Hóa đơn đã thanh toán, không thể thay đổi!')
    return
  }
  paymentConfirmMessage.value = 'Bạn có chắc muốn đánh dấu hóa đơn này là ĐÃ THANH TOÁN?'
  pendingPaymentHoaDon.value = hd
  showPaymentConfirmModal.value = true
}

const confirmPaymentToggle = async () => {
  if (!pendingPaymentHoaDon.value) return
  const hd = pendingPaymentHoaDon.value

  try {
    await api.post(`/hoa-don/toggle-payment/${hd.id}`)
    await fetchTabCounts()
    await emit('reload-data')
    toast.success('Đã đánh dấu đã thanh toán!')
  } catch (err) {
    toast.error('Lỗi cập nhật: ' + (err.response?.data?.message || err.message))
  } finally {
    closePaymentConfirmModal()
  }
}

const closePaymentConfirmModal = () => {
  showPaymentConfirmModal.value = false
  paymentConfirmMessage.value = ''
  pendingPaymentHoaDon.value = null
}

// XEM CHI TIẾT
const handleDetail = (hd) => {
  router.push({ name: 'Chi Tiết Hóa Đơn', params: { id: hd.id } })
}

// QR CODE
const generateAndShowQR = async (hd) => {
  selectedHoaDon.value = hd
  qrBase64.value = null
  showQRModal.value = true

  const publicUrl = `http://localhost:5173/hoa-don/chi-tiet/${hd.id}?public=true`
  try {
    const base64 = await QRCode.toDataURL(publicUrl, { width: 300, margin: 2 })
    qrBase64.value = base64.split(',')[1]
  } catch (err) {
    toast.error('Không thể tạo mã QR')
    closeQRModal()
  }
}

const closeQRModal = () => {
  showQRModal.value = false
  qrBase64.value = null
  selectedHoaDon.value = null
}

const openQRUrl = () => {
  if (!selectedHoaDon.value?.id) return
  const url = `http://localhost:5173/hoa-don/chi-tiet/${selectedHoaDon.value.id}?public=true`
  window.open(url, '_blank')
}
</script>

<style scoped>
.table-container {
  margin: 0 auto;
  padding: 16px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
.btn-tab {
  font-size: 13px;
  padding: 6px 12px;
  border-radius: 20px;
  background: #e9ecef;
  color: #333;
  border: none;
}
.btn-tab:hover {
  background: #d1d4d7;
}
.btn-tab-active {
  background: #6c757d;
  color: #fff;
  font-weight: 600;
}
.btn-toggle {
  width: 35px;
  height: 20px;
  background: #ccc;
  border-radius: 15px;
  position: relative;
  cursor: pointer;
  transition: 0.3s;
}
.btn-toggle::before {
  content: '';
  position: absolute;
  width: 16px;
  height: 16px;
  background: #fff;
  border-radius: 50%;
  top: 2px;
  left: 2px;
  transition: 0.3s;
}
.btn-toggle.active {
  background: #6c757d;
}
.btn-toggle.active::before {
  transform: translateX(15px);
}
.pagination-secondary .page-link {
  color: #6c757d;
  border-color: #dee2e6;
}
.pagination-secondary .page-link:hover {
  color: #5a6268;
  background-color: #e9ecef;
}
.pagination-secondary .page-item.active .page-link {
  background-color: #6c757d;
  border-color: #6c757d;
  color: #fff;
}
.pagination-secondary .page-item.disabled .page-link {
  color: #6c757d;
  background-color: #fff;
}
.modal {
  backdrop-filter: blur(8px);
}
.modal-content {
  border-radius: 12px;
  overflow: hidden;
}
.modal-header {
  border-bottom: none;
}
.modal-body {
  background-color: #f8f9fa;
}
.modal-footer {
  border-top: none;
}
</style>
