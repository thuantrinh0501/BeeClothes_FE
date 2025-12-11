<!-- src/components/khachhang/KhachHangFilter.vue -->
<template>
  <div class="card border-0 shadow-sm mb-4">
    <div class="card-header bg-warning text-dark fw-bold">Bộ lọc tìm kiếm</div>
    <div class="card-body pt-4">
      <div class="row g-3 align-items-end">
        <div class="col-lg-5 col-md-6">
          <input
            v-model="local.searchText"
            @input="debouncedEmit"
            class="form-control"
            placeholder="Tên, SĐT, Email, Mã KH..."
            autocomplete="off"
          />
        </div>

        <div class="col-lg-2 col-md-3">
          <select v-model="local.filterGioiTinh" @change="emitUpdate" class="form-select">
            <option value="">Giới tính</option>
            <option value="Nam">Nam</option>
            <option value="Nữ">Nữ</option>
          </select>
        </div>

        <div class="col-lg-3 col-md-3">
          <select v-model="local.filterTrangThai" @change="emitUpdate" class="form-select">
            <option value="">Tất cả trạng thái</option>
            <option value="true">Hoạt động</option>
            <option value="false">Khóa</option>
          </select>
        </div>

        <!-- NÚT ĐẶT LẠI NHƯ CŨ 100% -->
        <div class="col-lg-2 text-end">
          <button @click="resetFilter" class="btn btn-secondary btn-sm">
            <i class="fas fa-rotate-left"></i> Đặt lại
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { debounce } from 'lodash'

const props = defineProps<{
  searchText?: string
  filterGioiTinh?: string
  filterTrangThai?: string
}>()

const emit = defineEmits<{
  (e: 'update:searchText', v: string): void
  (e: 'update:filterGioiTinh', v: string): void
  (e: 'update:filterTrangThai', v: string): void
  (e: 'reset'): void
}>()

const local = ref({
  searchText: props.searchText || '',
  filterGioiTinh: props.filterGioiTinh || '',
  filterTrangThai: props.filterTrangThai || '',
})

const debouncedEmit = debounce(() => emit('update:searchText', local.value.searchText), 300)

const emitUpdate = () => {
  emit('update:filterGioiTinh', local.value.filterGioiTinh)
  emit('update:filterTrangThai', local.value.filterTrangThai)
}

const resetFilter = () => {
  local.value = { searchText: '', filterGioiTinh: '', filterTrangThai: '' }
  emit('update:searchText', '')
  emit('update:filterGioiTinh', '')
  emit('update:filterTrangThai', '')
  emit('reset')
}

watch(
  () => [props.searchText, props.filterGioiTinh, props.filterTrangThai],
  ([s, g, t]) => {
    local.value = {
      searchText: s ?? '',
      filterGioiTinh: g ?? '',
      filterTrangThai: t ?? '',
    }
  },
)
</script>

<style scoped>
.card {
  border-radius: 12px;
  overflow: hidden;
}

.card-header {
  background: #ffc107 !important;
  color: #212529 !important;
  font-size: 1.1rem;
  padding: 0.85rem 1.25rem;
}

.form-control,
.form-select {
  border: 2px solid #ced4da;
  border-radius: 8px;
  padding: 0.6rem 0.75rem;
}

.form-control:focus,
.form-select:focus {
  border-color: #ffc107;
  box-shadow: 0 0 0 0.2rem rgba(255, 193, 7, 0.25);
}

.btn-secondary {
  background: #6c757d;
  border: none;
  border-radius: 8px;
  padding: 0.45rem 0.9rem;
  font-size: 0.875rem;
}

.btn-secondary:hover {
  background: #5a6268;
}
</style>
