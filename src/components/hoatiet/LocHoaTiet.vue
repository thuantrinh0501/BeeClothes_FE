<template>
  <div class="card shadow-sm border-0 mb-4">
    <div class="card-header bg-secondary text-white fw-semibold">🧾 Bộ lọc tìm kiếm</div>

    <div class="card-body">
      <div class="row g-3">
        <!-- Tìm theo tên -->
        <div class="col-md-4">
          <label class="form-label fw-semibold">Tên Họa Tiết</label>
          <input
            v-model="localFilter.tenHoaTiet"
            type="text"
            class="form-control"
            placeholder="Nhập tên họa tiết..."
            @input="emitFilter"
          />
        </div>

        <!-- Tìm theo mã -->
        <div class="col-md-4">
          <label class="form-label fw-semibold">Mã Họa Tiết</label>
          <input
            v-model="localFilter.maHoaTiet"
            type="text"
            class="form-control"
            placeholder="Nhập mã họa tiết..."
            @input="emitFilter"
          />
        </div>

        <!-- Trạng thái -->
        <div class="col-md-2">
          <label class="form-label fw-semibold">Trạng thái</label>
          <select v-model="localFilter.trangThai" class="form-select" @change="emitFilter">
            <option value="">Tất cả</option>
            <option value="Đang sử dụng">Đang sử dụng</option>
            <option value="Ngừng sử dụng">Ngừng sử dụng</option>
          </select>
        </div>
      </div>

      <!-- Các nút chức năng -->
      <div class="mt-4 text-end">
        <button class="btn btn-secondary me-2" @click="$emit('add')">
          <i class="bi bi-plus-circle"></i> Thêm Họa Tiết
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

const props = defineProps({
  modelValue: Object,
})
const emit = defineEmits(['update:modelValue', 'add', 'reset'])

const localFilter = ref({ ...props.modelValue })

watch(
  () => props.modelValue,
  (newVal) => {
    localFilter.value = { ...newVal }
  },
)

const emitFilter = () => {
  emit('update:modelValue', localFilter.value)
}

const resetFilter = () => {
  localFilter.value = {
    tenHoaTiet: '',
    maHoaTiet: '',
    trangThai: '',
  }
  emit('update:modelValue', localFilter.value)
  emit('reset')
}
</script>

<style scoped>
.card-header {
  font-size: 1rem;
}
.form-label {
  font-size: 0.9rem;
}
</style>
