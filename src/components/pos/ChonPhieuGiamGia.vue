<template>
  <div class="mb-3">
    <label class="form-label fw-bold">Phiếu giảm giá</label>

    <div class="voucher-search-wrapper position-relative">
      <!-- Ô input tìm kiếm -->
      <input
        type="text"
        class="form-control"
        v-model="searchQuery"
        @focus="showDropdown = true"
        @blur="handleBlur"
        placeholder="Tìm mã giảm giá..."
        autocomplete="off"
      />

      <!-- Nút xóa tìm kiếm -->
      <button
        v-if="searchQuery"
        type="button"
        class="btn-clear"
        @mousedown.prevent="clearSearch"
      >
        ×
      </button>

      <!-- Dropdown gợi ý -->
      <div
        v-if="showDropdown && filteredVouchers.length > 0"
        class="voucher-dropdown"
      >
        <div
          v-for="v in filteredVouchers"
          :key="v.id"
          class="voucher-item"
          :class="{ selected: selectedVoucherId === v.id }"
          @mousedown.prevent="selectVoucher(v)"
        >
          <div class="voucher-code">{{ v.ma_phieu_giam_gia }}</div>
          <div class="voucher-name">{{ v.ten_phieu_giam_gia }}</div>
          <div class="voucher-value">-{{ formatDiscount(v) }}</div>
        </div>
      </div>

      <!-- Không tìm thấy -->
      <div
        v-if="showDropdown && searchQuery && filteredVouchers.length === 0"
        class="voucher-dropdown"
      >
        <div class="voucher-item no-result">Không tìm thấy voucher</div>
      </div>
    </div>

    <!-- Voucher đã chọn -->
    <div v-if="model" class="mt-2 alert alert-success py-2 px-3 d-flex justify-content-between align-items-center">
      <div>
        <strong>{{ model.ma_phieu_giam_gia }}</strong> - {{ model.ten_phieu_giam_gia }}
        <span class="ms-3 text-success fw-bold">-{{ formatDiscount(model) }}</span>
        <span v-if="isManuallySelected" class="badge bg-primary ms-2" style="font-size: 0.7rem;">
          Đã chọn
        </span>
      </div>
      <button
        type="button"
        class="btn-close btn-sm"
        @click="clearVoucher"
        aria-label="Xóa voucher"
      ></button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import api from '@/config/axios'
import { useToast } from 'vue-toastification'

const toast = useToast()

const props = defineProps({
  totalAmount: { type: Number, required: true, default: 0 }
})

const emit = defineEmits(['update:modelValue'])
const model = defineModel({ type: Object, default: null })

const vouchers = ref([])
const selectedVoucherId = ref(null)
const searchQuery = ref('')
const showDropdown = ref(false)
const isManuallySelected = ref(false) // ✅ THÊM: Cờ đánh dấu voucher được chọn thủ công
let pollingInterval = null

// Hàm format giảm giá – loai_giam: 1 = %, 0 = tiền mặt
const formatDiscount = (v) => {
  if (!v) return ''
  const value = Number(v.gia_tri_giam) || 0
  const type = Number(v.loai_giam)

  return type === 1 ? `${value}%` : `${value.toLocaleString('vi-VN')}đ`
}

// Lọc voucher theo từ khóa
const filteredVouchers = computed(() => {
  if (!searchQuery.value.trim()) return vouchers.value

  const q = searchQuery.value.toLowerCase().trim()
  return vouchers.value.filter(v =>
    v.ma_phieu_giam_gia.toLowerCase().includes(q) ||
    v.ten_phieu_giam_gia.toLowerCase().includes(q)
  )
})

// Tải danh sách voucher (chỉ lấy đang diễn ra)
const loadVouchers = async (showToastMsg = false) => {
  try {
    const res = await api.get('/phieu-giam-gia')
    const raw = res.data?.data || res.data || []

    const newVouchers = raw
      .map(v => ({
        id: v.id,
        ma_phieu_giam_gia: (v.ma_phieu_giam_gia || '').trim(),
        ten_phieu_giam_gia: v.ten_phieu_giam_gia || 'Không tên',
        loai_giam: Number(v.loai_giam),
        gia_tri_giam: Number(v.gia_tri_giam) || 0,
        dieu_kien_toi_thieu: Number(v.dieu_kien_toi_thieu || 0),
        dieu_kien_toi_da: Number(v.dieu_kien_toi_da || 0),
        ngay_bat_dau: v.ngay_bat_dau,
        ngay_ket_thuc: v.ngay_ket_thuc,
        trang_thai: Number(v.trang_thai),
        so_luong_dung: Number(v.so_luong_dung || 0)
      }))
      .filter(v => v.trang_thai === 1)

    const hasChanged = JSON.stringify(vouchers.value) !== JSON.stringify(newVouchers)
    vouchers.value = newVouchers

    if (hasChanged && showToastMsg) {
      toast.info('Danh sách voucher đã được cập nhật!', { timeout: 3000 })
    }

    await nextTick()
    
    // ✅ CHỈ TỰ ĐỘNG CHỌN NẾU CHƯA CÓ VOUCHER THỦ CÔNG
    if (!isManuallySelected.value) {
      autoSelectBestVoucher()
    }
  } catch (err) {
    console.error('Lỗi tải voucher:', err)
  }
}

// TỰ ĐỘNG CHỌN VOUCHER GIẢM NHIỀU NHẤT (chỉ khi chưa chọn thủ công)
const autoSelectBestVoucher = () => {
  // ✅ KHÔNG TỰ ĐỘNG CHỌN NẾU ĐÃ CÓ VOUCHER THỦ CÔNG
  if (isManuallySelected.value) return
  
  if (!vouchers.value.length || props.totalAmount <= 0) {
    clearVoucher()
    return
  }

  const now = Date.now()

  const valid = vouchers.value
    .filter(v => {
      const start = new Date(v.ngay_bat_dau).getTime()
      const end = new Date(v.ngay_ket_thuc).getTime()
      return (
        v.trang_thai === 1 &&
        v.so_luong_dung > 0 &&
        start <= now &&
        end >= now &&
        props.totalAmount >= v.dieu_kien_toi_thieu
      )
    })
    .map(v => {
      const value = Number(v.gia_tri_giam)
      const type = Number(v.loai_giam)
      const maxCap = Number(v.dieu_kien_toi_da || 0)

      let realDiscount = type === 1
        ? (props.totalAmount * value) / 100
        : value

      if (type === 1 && maxCap > 0) {
        realDiscount = Math.min(realDiscount, maxCap)
      }

      return { ...v, realDiscount }
    })
    .sort((a, b) => b.realDiscount - a.realDiscount)

  const best = valid[0]

  if (best) {
    selectedVoucherId.value = best.id
    model.value = best
    searchQuery.value = best.ma_phieu_giam_gia
  } else {
    clearVoucher()
  }
}

// ✅ SỬA: Chọn voucher từ dropdown → đánh dấu là chọn thủ công
const selectVoucher = (v) => {
  selectedVoucherId.value = v.id
  model.value = v
  searchQuery.value = v.ma_phieu_giam_gia
  showDropdown.value = false
  isManuallySelected.value = true // ✅ ĐÁNH DẤU: Người dùng đã chọn thủ công
}

// ✅ SỬA: Xóa voucher → reset cờ thủ công
const clearVoucher = () => {
  selectedVoucherId.value = null
  model.value = null
  searchQuery.value = ''
  isManuallySelected.value = false // ✅ RESET: Cho phép tự động chọn lại
}

// ✅ SỬA: Xóa tìm kiếm KHÔNG XÓA VOUCHER ĐÃ CHỌN
const clearSearch = () => {
  searchQuery.value = ''
  showDropdown.value = false
  
  // ✅ NẾU CÓ VOUCHER ĐÃ CHỌN → KHÔI PHỤC LẠI TÊN VÀO Ô TÌM KIẾM
  if (model.value) {
    searchQuery.value = model.value.ma_phieu_giam_gia
  }
}

// Ẩn dropdown khi blur
const handleBlur = () => {
  setTimeout(() => {
    showDropdown.value = false
    
    // ✅ SAU KHI BLUR, NẾU CÓ VOUCHER THÌ HIỂN thị LẠI TÊN
    if (model.value && !searchQuery.value) {
      searchQuery.value = model.value.ma_phieu_giam_gia
    }
  }, 200)
}

// Polling + visibility change
const startPolling = () => {
  pollingInterval = setInterval(() => loadVouchers(true), 8000)
}

const stopPolling = () => {
  if (pollingInterval) clearInterval(pollingInterval)
}

const handleVisibilityChange = () => {
  if (!document.hidden) loadVouchers(true)
}

// Lifecycle
onMounted(async () => {
  await loadVouchers(false)
  startPolling()
  document.addEventListener('visibilitychange', handleVisibilityChange)
})

onUnmounted(() => {
  stopPolling()
  document.removeEventListener('visibilitychange', handleVisibilityChange)
})

// ✅ SỬA: Theo dõi thay đổi tổng tiền - CHỈ TỰ ĐỘNG CHỌN NẾU CHƯA CHỌN THỦ CÔNG
watch(() => props.totalAmount, () => {
  if (!isManuallySelected.value) {
    autoSelectBestVoucher()
  }
}, { immediate: true })

// ✅ SỬA: Đồng bộ khi cha truyền voucher vào (ví dụ: sửa đơn cũ)
watch(model, (newVal) => {
  selectedVoucherId.value = newVal?.id || null
  if (newVal) {
    searchQuery.value = newVal.ma_phieu_giam_gia
    // ✅ NẾU CHA TRUYỀN VOUCHER VÀO → CŨNG ĐÁNH DẤU LÀ THỦ CÔNG
    isManuallySelected.value = true
  } else {
    isManuallySelected.value = false
  }
}, { immediate: true })
</script>

<style scoped>
.voucher-search-wrapper {
  position: relative;
}

.form-control {
  padding-right: 2.8rem;
}

.btn-clear {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  font-size: 1.4rem;
  color: #999;
  cursor: pointer;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}

.btn-clear:hover {
  background: #f0f0f0;
  color: #333;
}

.voucher-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  box-shadow: 0 8px 20px rgba(0,0,0,0.12);
  max-height: 320px;
  overflow-y: auto;
  z-index: 1050;
  margin-top: 6px;
}

.voucher-item {
  padding: 12px 16px;
  cursor: pointer;
  border-bottom: 1px solid #f0f0f0;
}

.voucher-item:hover {
  background: #f8f9fa;
}

.voucher-item.selected {
  background: #e3f2fd;
  border-left: 4px solid #2196f3;
}

.voucher-item.no-result {
  text-align: center;
  color: #999;
  cursor: default;
}

.voucher-item.no-result:hover {
  background: white;
}

.voucher-code {
  font-weight: 600;
  color: #1976d2;
  font-size: 0.95rem;
}

.voucher-name {
  font-size: 0.85rem;
  color: #555;
  margin-top: 3px;
}

.voucher-value {
  font-weight: bold;
  color: #2e7d32;
  font-size: 0.95rem;
  margin-top: 5px;
}

.alert {
  border-radius: 8px;
  font-size: 0.95rem;
}
</style>