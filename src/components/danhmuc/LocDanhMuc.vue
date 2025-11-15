<template>
  <div class="card shadow-sm border-0 mb-4">
    <div class="card-header bg-secondary text-white fw-semibold">🧾 Bộ lọc tìm kiếm</div>
    <div class="card-body">
      <div class="row g-3">
        <div class="col-md-4">
          <label class="form-label fw-semibold">Tên Danh Mục</label>
          <input
            v-model="localFilter.tenDanhMuc"
            type="text"
            class="form-control"
            placeholder="Nhập tên danh mục..."
            @input="emitFilter"
          />
        </div>
        <div class="col-md-4">
          <label class="form-label fw-semibold">Mã danh mục</label>
          <input
            v-model="localFilter.maDanhMuc"
            type="text"
            class="form-control"
            placeholder="Nhập mã danh mục..."
            @input="emitFilter"
          />
        </div>
        <div class="col-md-4">
          <label class="form-label fw-semibold">Trạng thái</label>
          <select v-model="localFilter.trangThai" class="form-select" @change="emitFilter">
            <option value="">Tất cả</option>
            <option value="Đang sử dụng">Đang sử dụng</option>
            <option value="Ngừng sử dụng">Ngừng sử dụng</option>
          </select>
        </div>
      </div>

      <div class="mt-4 text-end">
        <button class="btn btn-secondary me-2" @click="$emit('add')">
          <i class="bi bi-plus-circle"></i> Thêm danh mục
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

const props = defineProps({ modelValue: Object })
const emit = defineEmits(['update:modelValue', 'add', 'reset'])

const localFilter = ref({
  maDanhMuc: '',
  tenDanhMuc: '',
  trangThai: '',
})

watch(
  () => props.modelValue,
  (newVal) => {
    localFilter.value = { ...(newVal || {}) }
  },
)

// debounce để tránh emit quá nhiều khi gõ
let timeout
const emitFilter = () => {
  clearTimeout(timeout)
  timeout = setTimeout(() => {
    emit('update:modelValue', localFilter.value)
  }, 200)
}

const resetFilter = () => {
  localFilter.value = { maDanhMuc: '', tenDanhMuc: '', trangThai: '' }
  emit('update:modelValue', localFilter.value)
  emit('reset')
}
</script>
