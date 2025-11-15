<template>
  <div class="modal fade show d-block" tabindex="-1" style="background: rgba(0, 0, 0, 0.5)">
    <div class="modal-dialog modal-lg">
      <div class="modal-content border-0 shadow-lg">
        <!-- Header -->
        <div class="modal-header bg-secondary text-white">
          <h5 class="modal-title">
            {{ material?.id ? '✏️ Chỉnh sửa chất liệu' : '➕ Thêm chất liệu mới' }}
          </h5>
          <button type="button" class="btn-close btn-close-white" @click="$emit('close')"></button>
        </div>

        <!-- Body -->
        <div class="modal-body">
          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label fw-semibold">Tên chất liệu</label>
              <input
                v-model="form.ten_chat_lieu"
                type="text"
                class="form-control"
                placeholder="Nhập tên chất liệu..."
              />
            </div>
            <div class="col-md-6">
              <label class="form-label fw-semibold">Mã chất liệu</label>
              <input
                v-model="form.ma_chat_lieu"
                type="text"
                class="form-control"
                placeholder="Nhập mã chất liệu..."
              />
            </div>
            <div class="col-md-6">
              <label class="form-label fw-semibold">Trạng thái</label>
              <select v-model="form.trang_thai" class="form-select">
                <option value="Đang sử dụng">Đang sử dụng</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="$emit('close')">
            <i class="bi bi-x-circle"></i> Đóng
          </button>
          <button class="btn btn-warning" @click="save">
            <i class="bi bi-check-circle"></i> Lưu
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  material: Object,
})
const emit = defineEmits(['save', 'close'])

const form = ref({
  id: null,
  ten_chat_lieu: '',
  ma_chat_lieu: '',
  trang_thai: 'Đang sử dụng',
})

watch(
  () => props.material,
  (val) => {
    if (val) form.value = { ...val }
    else form.value = { id: null, ten_chat_lieu: '', ma_chat_lieu: '', trang_thai: 'Đang sử dụng' }
  },
  { immediate: true },
)

const save = () => {
  if (!form.value.ten_chat_lieu?.trim() || !form.value.ma_chat_lieu?.trim()) {
    alert('❌ Vui lòng nhập đầy đủ Mã và Tên chất liệu!')
    return
  }
  emit('save', form.value)
}
</script>

<style scoped>
.form-label {
  font-size: 0.9rem;
}
.modal-content {
  animation: fadeIn 0.2s ease-in-out;
}
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
