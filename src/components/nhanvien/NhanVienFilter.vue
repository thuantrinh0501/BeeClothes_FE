<template>
  <div class="card shadow-sm border-0 mb-4">
    <!-- Header -->
    <div class="card-header bg-secondary text-white fw-semibold d-flex align-items-center gap-2">
      <i class="bi bi-search"></i>
      Bộ lọc tìm kiếm
    </div>

    <!-- Body -->
    <div class="card-body">
      <div class="row g-3">
        <!-- Tên Nhân Viên -->
        <div class="col-md-3">
          <label class="form-label fw-semibold">Tên Nhân Viên</label>
          <input
            v-model="localFilter.searchText"
            type="text"
            class="form-control"
            placeholder="Nhập bất kỳ ký tự nào..."
            @input="debouncedEmit"
          />
        </div>

        <!-- Quyền -->
        <div class="col-md-3">
          <label class="form-label fw-semibold">Quyền</label>
          <select v-model="localFilter.filterQuyen" class="form-select" @change="emitFilter">
            <option value="">Tất cả</option>
            <option value="NHAN_VIEN">Nhân viên</option>
            <option value="QUAN_LY">Quản lý</option>
          </select>
        </div>

        <!-- Tỉnh/Thành phố -->
        <div class="col-md-3">
          <label class="form-label fw-semibold">Tỉnh/Thành phố</label>
          <select v-model="localFilter.filterTinh" class="form-select" @change="emitFilter">
            <option value="">Tất cả</option>
            <option v-for="p in provinces" :key="p.code" :value="p.name">
              {{ p.name }}
            </option>
          </select>
        </div>

        <!-- Trạng thái -->
        <div class="col-md-3">
          <label class="form-label fw-semibold">Trạng thái</label>
          <select v-model="localFilter.filterTrangThai" class="form-select" @change="emitFilter">
            <option value="">Tất cả</option>
            <option value="1">Đang hoạt động</option>
            <option value="0">Ngừng hoạt động</option>
          </select>
        </div>
      </div>

      <!-- Nút hành động -->
      <div class="mt-4 text-end">
        <button class="btn btn-outline-secondary me-2" @click="exportExcel">
          <i class="bi bi-file-earmark-spreadsheet"></i> Xuất Excel
        </button>
        <router-link to="/nhan-vien/add" class="btn btn-secondary me-2">
          <i class="bi bi-plus-circle"></i> Thêm nhân viên
        </router-link>
        <button class="btn btn-outline-secondary" @click="resetFilter">
          <i class="bi bi-arrow-counterclockwise"></i> Đặt lại bộ lọc
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { debounce } from 'lodash-es'
import { useRouter } from 'vue-router'

const router = useRouter()
const emit = defineEmits(['update:searchText', 'update:filterQuyen', 'update:filterTrangThai', 'update:filterTinh', 'export', 'reset'])

const props = defineProps({
  searchText: String,
  filterQuyen: String,
  filterTrangThai: String,
  filterTinh: String,
  provinces: Array,
})

const localFilter = ref({
  searchText: props.searchText || '',
  filterQuyen: props.filterQuyen || '',
  filterTrangThai: props.filterTrangThai || '',
  filterTinh: props.filterTinh || '',
})

// Debounce cho ô tìm kiếm
const debouncedEmit = debounce(() => {
  emitFilter()
}, 400)

// Emit thay đổi
const emitFilter = () => {
  emit('update:searchText', localFilter.value.searchText)
  emit('update:filterQuyen', localFilter.value.filterQuyen)
  emit('update:filterTrangThai', localFilter.value.filterTrangThai)
  emit('update:filterTinh', localFilter.value.filterTinh)
}

// Reset
const resetFilter = () => {
  localFilter.value = {
    searchText: '',
    filterQuyen: '',
    filterTrangThai: '',
    filterTinh: '',
  }
  emitFilter()
  emit('reset')
}

// Xuất Excel
const exportExcel = () => {
  emit('export')
}

// Đồng bộ khi props thay đổi
watch(
  () => [props.searchText, props.filterQuyen, props.filterTrangThai, props.filterTinh],
  ([s, q, t, tinh]) => {
    localFilter.value = { searchText: s || '', filterQuyen: q || '', filterTrangThai: t || '', filterTinh: tinh || '' }
  }
)
</script>

<style scoped>
.card-header {
  font-size: 1rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.form-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: #495057;
  margin-bottom: 0.5rem;
}

.form-control,
.form-select {
  font-size: 0.875rem;
  padding: 0.5rem 0.75rem;
  border-radius: 6px;
}

.btn {
  font-size: 0.875rem;
  padding: 0.4rem 0.9rem;
  border-radius: 6px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}

.btn i {
  font-size: 1rem;
}

/* Nút Xuất Excel & Đặt lại */
.btn-outline-secondary {
  color: #6c757d;
  border-color: #6c757d;
}

.btn-outline-secondary:hover {
  background-color: #6c757d;
  color: white;
}

/* Nút Thêm */
.btn-secondary {
  background-color: #6c757d;
  border-color: #6c757d;
}

.btn-secondary:hover {
  background-color: #5a6268;
  border-color: #5a6268;
}
</style>