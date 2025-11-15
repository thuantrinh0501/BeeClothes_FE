<template>
  <div class="card shadow-sm border-0 mb-4">
    <div class="card-header bg-secondary text-white fw-semibold">🧾 Bộ lọc tìm kiếm</div>

    <div class="card-body">
      <div class="row g-3">
        <!-- Tìm theo tên -->
        <div class="col-md-4">
          <label class="form-label fw-semibold">Tên Chất Liệu</label>
          <input
            v-model="localFilter.tenChatLieu"
            type="text"
            class="form-control"
            placeholder="Nhập tên chất liệu..."
            @input="emitFilter"
          />
        </div>
        <div class="col-md-4">
          <label class="form-label fw-semibold">Mã Chất Liệu</label>
          <input
            v-model="localFilter.maChatLieu"
            type="text"
            class="form-control"
            placeholder="Nhập mã chất liệu..."
            @input="emitFilter"
          />
        </div>

        <!-- Trạng thái -->
        <div class="col-md-2">
          <label class="form-label fw-semibold">Trạng thái</label>
          <select v-model="localFilter.trangThai" class="form-select" @change="emitFilter">
            <option value="">Tất cả</option>
            <option value="Đang sử dụng">Đang sử dụng</option>
            <option value="Ngừng Sử dụng">Ngừng sử dụng</option>
          </select>
        </div>
      </div>

      <!-- Các nút chức năng -->
      <div class="mt-4 text-end">
        <button class="btn btn-secondary me-2" @click="$emit('add')">
          <i class="bi bi-plus-circle"></i> Thêm Chất Liệu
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
  modelValue: Object, // dùng v-model để đồng bộ với ProductList
})
const emit = defineEmits(['update:modelValue', 'add', 'reset'])

const localFilter = ref({ ...props.modelValue })

// Khi filter cha thay đổi (từ reset chẳng hạn)
watch(
  () => props.modelValue,
  (newVal) => {
    localFilter.value = { ...newVal }
  },
)

// Emit khi nhập/đổi giá trị
const emitFilter = () => {
  emit('update:modelValue', localFilter.value)
}

// Đặt lại bộ lọc
const resetFilter = () => {
  localFilter.value = {
    tenChatLieu: '',
    maChatLieu: '',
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
