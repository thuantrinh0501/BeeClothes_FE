<template>
  <div class="modal fade show d-block" tabindex="-1" style="background: rgba(0, 0, 0, 0.5)">
    <div class="modal-dialog modal-lg">
      <div class="modal-content border-0 shadow-lg">
        <div class="modal-header bg-secondary text-white">
          <h5 class="modal-title">
            {{ mauSac?.id ? '✏️ Chỉnh sửa Màu Sắc' : '➕ Thêm Màu Sắc mới' }}
          </h5>
          <button type="button" class="btn-close btn-close-white" @click="$emit('close')"></button>
        </div>

        <div class="modal-body">
          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label fw-semibold">Tên Màu Sắc</label>
              <input
                v-model="form.ten_mau_sac"
                type="text"
                class="form-control"
                placeholder="Nhập tên Màu Sắc..."
              />
            </div>
            <div class="col-md-6">
              <label class="form-label fw-semibold">Mã Màu Sắc</label>
              <input
                v-model="form.ma_mau_sac"
                type="text"
                class="form-control"
                placeholder="Nhập mã Màu Sắc..."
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

const props = defineProps({ mauSac: Object })
const emit = defineEmits(['save', 'close'])

const form = ref({ id: null, ten_mau_sac: '', ma_mau_sac: '', trang_thai: 'Đang sử dụng' })

watch(
  () => props.mauSac,
  (val) => {
    if (val) form.value = { ...val }
    else form.value = { id: null, ten_mau_sac: '', ma_mau_sac: '', trang_thai: 'Đang sử dụng' }
  },
  { immediate: true },
)

const save = () => {
  if (!form.value.ten_mau_sac?.trim() || !form.value.ma_mau_sac?.trim()) {
    alert('❌ Vui lòng nhập đầy đủ Mã và Tên Màu Sắc!')
    return
  }
  emit('save', form.value)
}
</script>
