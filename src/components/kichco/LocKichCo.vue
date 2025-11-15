<template>
  <div class="card shadow-sm border-0 mb-4">
    <div class="card-header bg-secondary text-white fw-semibold">🧾 Bộ lọc tìm kiếm</div>
    <div class="card-body">
      <div class="row g-3">
        <div class="col-md-4">
          <label class="form-label fw-semibold">Tên Kích Cỡ</label>
          <input
            v-model="localFilter.tenKichCo"
            type="text"
            class="form-control"
            placeholder="Nhập tên kích cỡ..."
            @input="emitFilter"
          />
        </div>
        <div class="col-md-4">
          <label class="form-label fw-semibold">Mã Kích Cỡ</label>
          <input
            v-model="localFilter.maKichCo"
            type="text"
            class="form-control"
            placeholder="Nhập mã kích cỡ..."
            @input="emitFilter"
          />
        </div>
        <div class="col-md-4">
          <label class="form-label fw-semibold">Trạng Thái</label>
          <select v-model="localFilter.trangThai" class="form-select" @change="emitFilter">
            <option value="">Tất cả</option>
            <option value="Đang sử dụng">Đang sử dụng</option>
            <option value="Ngừng sử dụng">Ngừng sử dụng</option>
          </select>
        </div>
      </div>

      <div class="mt-4 text-end">
        <button class="btn btn-secondary me-2" @click="$emit('add')">
          <i class="bi bi-plus-circle"></i> Thêm kích cỡ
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
  maKichCo: '',
  tenKichCo: '',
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
  localFilter.value = { maKichCo: '', tenKichCo: '', trangThai: '' }
  emit('update:modelValue', localFilter.value)
  emit('reset')
}
</script>
