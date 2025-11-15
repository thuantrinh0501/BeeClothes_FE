<template>
  <div class="card shadow-sm border-0 mb-4">
    <div class="card-header bg-secondary text-white fw-semibold">
      <i class="bi bi-search"></i> Bộ lọc tìm kiếm
    </div>

    <div class="card-body">
      <div class="row g-3">
        <!-- Keyword -->
        <div class="col-md-4">
          <label class="form-label fw-semibold">Tìm biến thể</label>
          <input
            v-model="localFilter.keyword"
            type="text"
            class="form-control"
            placeholder="Nhập tên, mã, chất liệu, màu, kích cỡ..."
            @input="emitFilter"
          />
        </div>

        <!-- Chất liệu -->
        <div class="col-md-2">
          <label class="form-label fw-semibold">Chất liệu</label>
          <select v-model="localFilter.chatLieu" class="form-select" @change="emitFilter">
            <option value="">Tất cả</option>
            <option v-for="cl in chatLieuOptions" :key="cl" :value="cl">{{ cl }}</option>
          </select>
        </div>

        <!-- Màu sắc -->
        <div class="col-md-2">
          <label class="form-label fw-semibold">Màu sắc</label>
          <select v-model="localFilter.mauSac" class="form-select" @change="emitFilter">
            <option value="">Tất cả</option>
            <option v-for="ms in mauSacOptions" :key="ms" :value="ms">{{ ms }}</option>
          </select>
        </div>

        <!-- Kích cỡ -->
        <div class="col-md-2">
          <label class="form-label fw-semibold">Kích cỡ</label>
          <select v-model="localFilter.kichCo" class="form-select" @change="emitFilter">
            <option value="">Tất cả</option>
            <option v-for="kc in kichCoOptions" :key="kc" :value="kc">{{ kc }}</option>
          </select>
        </div>

        <!-- Trạng thái -->
        <div class="col-md-2">
          <label class="form-label fw-semibold">Trạng thái</label>
          <select v-model="localFilter.trangThai" class="form-select" @change="emitFilter">
            <option value="">Tất cả</option>
            <option value="Còn hàng">Còn hàng</option>
            <option value="Hết hàng">Hết hàng</option>
          </select>
        </div>
      </div>

      <!-- Nút chức năng -->
      <div class="mt-4 text-end">
        <button class="btn btn-secondary me-2" @click="exportExcel">
          <i class="bi bi-file-earmark-excel"></i> Xuất Excel
        </button>
        <button class="btn btn-secondary me-2" @click="resetFilter">
          <i class="bi bi-arrow-counterclockwise"></i> Đặt lại bộ lọc
        </button>
        <button class="btn btn-primary" @click="openQrScanner">
          <i class="bi bi-qr-code-scan"></i> Quét QR
        </button>
        <div v-if="scannerVisible" class="qr-scanner-overlay">
          <div id="qr-reader" class="qr-scanner-modal"></div>
          <button class="btn btn-secondary mt-2" @click="closeQrScanner">Đóng</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import { Html5Qrcode } from 'html5-qrcode'
import axios from 'axios'

const props = defineProps({
  modelValue: Object,
  chatLieuOptions: { type: Array, default: () => [] },
  mauSacOptions: { type: Array, default: () => [] },
  kichCoOptions: { type: Array, default: () => [] },
  variants: { type: Array, default: () => [] },
})
const emit = defineEmits(['update:modelValue', 'reset'])

const localFilter = ref({
  keyword: '',
  chatLieu: '',
  mauSac: '',
  kichCo: '',
  trangThai: '',
  ...props.modelValue,
})

watch(
  () => props.modelValue,
  (newVal) => {
    localFilter.value = { ...newVal }
  },
  { deep: true },
)

const emitFilter = () => emit('update:modelValue', localFilter.value)

const resetFilter = () => {
  localFilter.value = { keyword: '', chatLieu: '', mauSac: '', kichCo: '', trangThai: '' }
  emit('update:modelValue', localFilter.value)
  emit('reset')
}

const exportExcel = () => {
  const filtered = props.variants.filter((v) => {
    return (
      (!localFilter.value.keyword ||
        Object.values(v).some((val) =>
          String(val).toLowerCase().includes(localFilter.value.keyword.toLowerCase()),
        )) &&
      (!localFilter.value.chatLieu || v.chatLieu === localFilter.value.chatLieu) &&
      (!localFilter.value.mauSac || v.mauSac === localFilter.value.mauSac) &&
      (!localFilter.value.kichCo || v.kichCo === localFilter.value.kichCo) &&
      (!localFilter.value.trangThai || v.trangThai === localFilter.value.trangThai)
    )
  })
  if (!filtered.length) return alert('Không có dữ liệu để xuất Excel!')
  const ws = XLSX.utils.json_to_sheet(filtered)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Biến thể')
  const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  saveAs(new Blob([wbout], { type: 'application/octet-stream' }), 'Danh_sach_bien_the.xlsx')
}

// QR scanner
// QR scanner
const scannerVisible = ref(false)
const variant = ref(null)
let html5QrCode = null

const openQrScanner = async () => {
  scannerVisible.value = true
  await nextTick() // đảm bảo DOM đã render
  html5QrCode = new Html5Qrcode('qr-reader')
  html5QrCode.start(
    { facingMode: 'environment' },
    { fps: 10, qrbox: 250 },
    async (decodedText) => {
      console.log('QR:', decodedText)

      // Sửa regex để quét URL đầy đủ, lấy đúng mã CTSP
      const match = decodedText.match(/[?&]variant=(CTSP\d+)/)
      if (match) {
        const maCTSP = match[1]
        try {
          // gọi API backend lấy biến thể
          const res = await axios.get(
            `http://localhost:5000/api/bien-the/qr?maChiTietSanPham=${maCTSP}`,
          )
          if (res.data) {
            variant.value = res.data
            console.log('🟢 Biến thể lấy từ QR:', variant.value)
            // TODO: bạn có thể emit biến thể này lên parent hoặc lọc table luôn
          } else {
            alert('Không tìm thấy biến thể')
          }
        } catch (err) {
          console.error('❌ Lỗi lấy biến thể:', err)
          alert('Không tìm thấy biến thể')
        }
      } else {
        alert('QR code không hợp lệ')
      }

      closeQrScanner()
    },
    (errorMessage) => {
      // console.log(errorMessage) // có thể dùng để debug
    },
  )
}

const closeQrScanner = () => {
  scannerVisible.value = false
  if (html5QrCode) {
    html5QrCode.stop().then(() => {
      html5QrCode.clear()
      html5QrCode = null
    })
  }
}
</script>

<style scoped>
.card-header {
  font-size: 1rem;
}
.form-label {
  font-size: 0.9rem;
}
.qr-scanner-overlay {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%); /* luôn nằm giữa màn hình */
  z-index: 1000;
  background: rgba(255, 255, 255, 0.95);
  padding: 12px;
  border-radius: 8px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.3);
  display: flex;
  flex-direction: column;
  align-items: center;
}

.qr-scanner-modal {
  width: 250px; /* giảm chiều rộng camera */
  height: 250px; /* giảm chiều cao camera */
  margin-bottom: 8px;
}

.qr-scanner-overlay .btn {
  width: 80px;
  font-size: 0.8rem;
  padding: 0.25rem 0.5rem;
}
</style>
