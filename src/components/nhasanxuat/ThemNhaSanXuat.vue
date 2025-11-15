<template>
  <div class="modal fade show d-block" tabindex="-1" style="background: rgba(0, 0, 0, 0.5)">
    <div class="modal-dialog modal-lg">
      <div class="modal-content border-0 shadow-lg">
        <!-- Header -->
        <div class="modal-header bg-secondary text-white">
          <h5 class="modal-title">
            {{ producer?.id ? '✏️ Chỉnh sửa nhà sản xuất' : '➕ Thêm nhà sản xuất mới' }}
          </h5>
          <button type="button" class="btn-close btn-close-white" @click="$emit('close')"></button>
        </div>

        <!-- Body -->
        <div class="modal-body">
          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label fw-semibold">Tên Nhà Sản Xuất</label>
              <input
                v-model="form.ten_nha_san_xuat"
                type="text"
                class="form-control"
                placeholder="Nhập tên nhà sản xuất..."
              />
            </div>
            <div class="col-md-6">
              <label class="form-label fw-semibold">Mã Nhà Sản Xuất</label>
              <input
                v-model="form.ma_nha_san_xuat"
                type="text"
                class="form-control"
                placeholder="Nhập mã nhà sản xuất..."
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
  producer: Object, // nhận từ component cha
})
const emit = defineEmits(['save', 'close'])

const form = ref({
  id: null,
  ten_nha_san_xuat: '',
  ma_nha_san_xuat: '',
  trang_thai: 'Đang sử dụng',
})

// Watch để cập nhật form khi props.category thay đổi
watch(
  () => props.producer,
  (val) => {
    if (val) {
      form.value = {
        ...val,
        trang_thai: val.trang_thai === 1 ? 'Đang sử dụng' : 'Ngừng sử dụng',
      }
    } else {
      form.value = {
        id: null,
        ten_nha_san_xuat: '',
        ma_nha_san_xuat: '',
        trang_thai: 'Đang sử dụng',
      }
    }
  },
  { immediate: true },
)

// Save và emit payload về component cha
const save = () => {
  if (!form.value.ten_nha_san_xuat?.trim() || !form.value.ma_nha_san_xuat?.trim()) {
    alert('❌ Vui lòng nhập đầy đủ Mã và Tên nhà sản xuất!')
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
