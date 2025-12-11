<template>
  <div class="card shadow-sm border-0 mb-4">
    <div class="card-header bg-secondary text-white fw-semibold">Bộ lọc tìm kiếm</div>

    <div class="card-body">
      <div class="row g-3 align-items-end">
        <!-- Tìm kiếm -->
        <div class="col-md-3">
          <label class="form-label fw-semibold">Tìm kiếm</label>
          <input
            type="text"
            class="form-control"
            :value="localFilters.keyword"
            placeholder="Tên Khách hàng hoặc mã Hóa đơn"
            @input="onKeywordInput"
          />
        </div>

        <!-- Loại hóa đơn -->
        <div class="col-md-2">
          <label class="form-label fw-semibold">Loại hóa đơn</label>
          <select class="form-select" v-model="localFilters.loaiHoaDon" @change="emit('filter')">
            <option v-for="option in loaiHoaDonOptions" :key="option.value" :value="option.value">
              {{ option.label }}
            </option>
          </select>
        </div>

        <!-- Ngày tạo -->
        <div class="col-md-2">
          <label class="form-label fw-semibold">Ngày tạo</label>
          <input
            type="date"
            class="form-control"
            v-model="localFilters.ngayTao"
            @input="debouncedFilter"
          />
        </div>

        <!-- Trạng thái -->
        <div class="col-md-2">
          <label class="form-label fw-semibold">Trạng thái</label>
          <select class="form-select" v-model="localFilters.trangThai" @change="debouncedFilter">
            <option v-for="option in trangThaiOptions" :key="option.value" :value="option.value">
              {{ option.label }}
            </option>
          </select>
        </div>

        <div class="col-md-2">
          <label class="form-label fw-semibold">Ngày thanh toán</label>
          <input
            type="date"
            class="form-control"
            v-model="localFilters.ngayThanhToanHoaDon"
            @change="debouncedFilter"
          />
        </div>
        <!-- Chi tiết -->
        <!-- <div class="col-md-2">
          <label class="form-label fw-semibold">Chi tiết</label>
          <select
            class="form-select"
            v-model="localFilters.chiTietInactive"
            @change="debouncedFilter"
          >
            <option
              v-for="option in chiTietInactiveOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </option>
          </select>
        </div> -->

        <!-- Nút chức năng -->
        <div class="col-md-1 d-flex gap-1">
          <button class="btn btn-warning flex-fill" @click="emit('export')" title="Xuất Excel">
            <i class="bi bi-file-earmark-excel"></i>
          </button>
          <button class="btn btn-warning flex-fill" @click="emit('open-import')" title="Nhập Excel">
            <i class="bi bi-upload"></i>
          </button>
        </div>
      </div>

      <!-- Reset -->
      <div class="mt-3 text-end">
        <button class="btn btn-secondary" @click="resetFilter">
          <i class="bi bi-arrow-counterclockwise"></i> Đặt lại
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

function debounce(func, delay) {
  let timeoutId
  return function (...args) {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => func.apply(this, args), delay)
  }
}
function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj))
}

const props = defineProps({
  filters: {
    type: Object,
    required: true,
    default: () => ({
      keyword: '',
      loaiHoaDon: '',
      ngayTao: '',
      trangThai: '',
      chiTietInactive: '',
      ngayThanhToaHoaDon: '',
    }),
  },
})
const emit = defineEmits(['update:filters', 'filter', 'export', 'open-import'])

const localFilters = ref(deepClone(props.filters))

watch(
  () => props.filters,
  (newFilters) => {
    localFilters.value = deepClone(newFilters)
  },
  { deep: true },
)

watch(
  localFilters,
  (newFilters) => {
    emit('update:filters', deepClone(newFilters))
  },
  { deep: true },
)

const debouncedFilter = debounce(() => emit('filter'), 300)

function onKeywordInput(e) {
  localFilters.value.keyword = e.target.value
  emit('update:filters', deepClone(localFilters.value))
  debouncedFilter()
}

const loaiHoaDonOptions = [
  { value: '', label: 'Tất cả' },
  { value: 'ONLINE', label: 'Online' },
  { value: 'Tại quầy', label: 'Tại quầy' },
]
const trangThaiOptions = [
  { value: '', label: 'Tất cả' },
  { value: 'true', label: 'Đã thanh toán' },
  { value: 'false', label: 'Chưa thanh toán' },
]
const chiTietInactiveOptions = [
  { value: '', label: 'Tất cả' },
  { value: 'true', label: 'Ngừng hoạt động' },
  { value: 'false', label: 'Hoạt động' },
]

const resetFilter = () => {
  localFilters.value = {
    keyword: '',
    loaiHoaDon: '',
    ngayTao: '',
    trangThai: '',
    chiTietInactive: '',
    ngayThanhToanHoaDon: '',
  }
  emit('update:filters', deepClone(localFilters.value))
  emit('filter')
}
</script>

<style scoped>
.card-header {
  font-size: 1rem;
}
.form-label {
  font-size: 0.9rem;
  font-weight: 600;
  color: #495057;
}
.btn-warning {
  background-color: #ffc107;
  border-color: #ffc107;
  color: #212529;
  padding: 0.375rem;
  font-size: 0.9rem;
}
.btn-warning:hover {
  background-color: #e0a800;
  border-color: #d39e00;
}
</style>
