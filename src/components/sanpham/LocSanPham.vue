<template>
  <div class="card shadow-sm border-0 mb-4">
    <div class="card-header bg-secondary text-white fw-semibold">
      <i class="bi bi-search"></i> Bộ lọc tìm kiếm
    </div>

    <div class="card-body">
      <div class="row g-3">
        <!-- Tìm theo tên -->
        <div class="col-md-3">
          <label class="form-label fw-semibold">Tìm Sản Phẩm</label>
          <input
            v-model="localFilter.keyword"
            type="text"
            class="form-control"
            placeholder="Nhập bất kỳ ký tự nào..."
            @input="emitFilter"
          />
        </div>

        <!-- Nhà sản xuất -->
        <div class="col-md-3">
          <label class="form-label fw-semibold">Nhà Sản Xuất</label>
          <select v-model="localFilter.nhaSanXuat" class="form-select" @change="emitFilter">
            <option value="">Tất cả</option>
            <option>Nike</option>
            <option>Adidas</option>
            <option>Uniqlo</option>
            <option>Zara</option>
          </select>
        </div>

        <!-- Danh mục -->
        <div class="col-md-3">
          <label class="form-label fw-semibold">Danh Mục</label>
          <select v-model="localFilter.danhMuc" class="form-select" @change="emitFilter">
            <option value="">Tất cả</option>
            <option>Áo phông nam</option>
            <option>Áo phông nữ</option>
          </select>
        </div>

        <!-- Trạng thái - Vô hiệu hóa cho nhân viên -->
        <div class="col-md-3">
          <label class="form-label fw-semibold">Trạng thái</label>
          <select 
            v-model="localFilter.trangThai" 
            class="form-select" 
            @change="emitFilter"
          
          >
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
        
        <!-- Ẩn nút thêm sản phẩm cho nhân viên -->
        <button 
          v-if="!authStore.isNhanVien"
          class="btn btn-secondary me-2" 
          @click="$emit('add')"
        >
          <i class="bi bi-plus-circle"></i> Thêm sản phẩm
        </button>
        
        <button class="btn btn-secondary me-2" @click="resetFilter">
          <i class="bi bi-arrow-counterclockwise"></i> Đặt lại bộ lọc
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

const props = defineProps({
  modelValue: Object,
  filteredProducts: { type: Array, default: () => [] },
})
const emit = defineEmits(['update:modelValue', 'add', 'reset'])

const localFilter = ref({
  keyword: '',
  nhaSanXuat: '',
  danhMuc: '',
  trangThai: '',
  ...props.modelValue,
})

// Cập nhật khi prop modelValue thay đổi
watch(
  () => props.modelValue,
  (newVal) => {
    localFilter.value = { ...newVal }
  },
  { deep: true },
)

const emitFilter = () => emit('update:modelValue', localFilter.value)

const resetFilter = () => {
  localFilter.value = { keyword: '', nhaSanXuat: '', danhMuc: '', trangThai: '' }
  emit('update:modelValue', localFilter.value)
  emit('reset')
}

// Xuất Excel từ dữ liệu đã lọc
const exportExcel = () => {
  if (!props.filteredProducts.length) return alert('Không có dữ liệu để xuất Excel!')

  const data = props.filteredProducts.map((p, index) => ({
    STT: index + 1,
    'Tên sản phẩm': p.ten_san_pham,
    'Mã sản phẩm': p.ma_san_pham,
    'Nhà sản xuất': p.nha_san_xuat,
    'Danh mục': p.danh_muc,
    'Số lượng': p.so_luong,
    'Giá bán': p.gia_ban?.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' }) || '',
    'Trạng thái': p.trang_thai,
  }))

  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Sản phẩm')
  const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  saveAs(new Blob([wbout], { type: 'application/octet-stream' }), 'Danh_sach_san_pham.xlsx')
}
</script>

<style scoped>
/* Style cho dropdown bị disabled */
.form-select:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  background-color: #e9ecef;
}
</style>