<template>
  <div class="modal fade show d-block" tabindex="-1" style="background: rgba(0, 0, 0, 0.5)">
    <div class="modal-dialog modal-lg">
      <div class="modal-content border-0 shadow-lg">
        <!-- Header -->
        <div class="modal-header bg-secondary text-white">
          <h5 class="modal-title">
            {{ size?.id ? '✏️ Chỉnh sửa kích cỡ' : '➕ Thêm kích cỡ mới' }}
          </h5>
          <button type="button" class="btn-close btn-close-white" @click="$emit('close')"></button>
        </div>

        <!-- Body -->
        <div class="modal-body">
          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label fw-semibold">Tên Kích Cỡ</label>
              <input
                v-model="form.ten_kich_co"
                type="text"
                class="form-control"
                placeholder="Nhập tên kích cỡ..."
              />
            </div>
            <div class="col-md-6">
              <label class="form-label fw-semibold">Mã Kích Cỡ</label>
              <input
                v-model="form.ma_kich_co"
                type="text"
                class="form-control"
                placeholder="Nhập mã kích Cỡ..."
              />
            </div>
            <div class="col-md-6">
              <label class="form-label fw-semibold">Trạng thái</label>
              <select v-model="form.trang_thai" class="form-select">
                <option value="Đang sử dụng">Đang sử dụng</option>
                <option value="Ngừng sử dụng">Ngừng sử dụng</option>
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
  size: Object, // nhận từ component cha
})
const emit = defineEmits(['save', 'close'])

const form = ref({
  id: null,
  ten_kich_co: '',
  ma_kich_co: '',
  trang_thai: 'Đang sử dụng',
})

// Watch để cập nhật form khi props.category thay đổi
watch(
  () => props.size,
  (val) => {
    if (val) {
      form.value = {
        ...val,
        trang_thai: val.trang_thai === 1 ? 'Đang sử dụng' : 'Ngừng sử dụng',
      }
    } else {
      form.value = { id: null, ten_kich_co: '', ma_kich_co: '', trang_thai: 'Đang sử dụng' }
    }
  },
  { immediate: true },
)

// Save và emit payload về component cha
const save = () => {
  if (!form.value.ten_kich_co?.trim() || !form.value.ma_kich_co?.trim()) {
    alert('❌ Vui lòng nhập đầy đủ Mã và Tên kích cỡ!')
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
