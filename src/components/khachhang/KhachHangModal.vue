<template>
  <div class="modal fade show d-block" tabindex="-1">
    <div class="modal-backdrop fade show" @click="$emit('close')"></div>
    <div class="modal-dialog modal-lg modal-dialog-centered">
      <div class="modal-content border-0 shadow-lg">
        <div class="modal-header bg-warning text-dark">
          <h5 class="modal-title fw-bold">
            <i class="fas fa-user-edit me-2"></i>
            {{ khachHang?.id ? 'Sửa Khách Hàng' : 'Thêm Khách Hàng Mới' }}
          </h5>
          <button
            type="button"
            @click="$emit('close')"
            class="btn-close"
            aria-label="Close"
          ></button>
        </div>

        <div class="modal-body p-0">
          <KhachHangForm :khachHang="khachHang" @saved="handleSave" @cancel="$emit('close')" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from 'vue'
import KhachHangForm from './KhachHangForm.vue'

const props = defineProps<{
  khachHang?: any
}>()

const emit = defineEmits<{
  close: []
  saved: []
}>()

const handleSave = () => {
  console.log('KhachHangModal: Nhận được sự kiện saved từ Form → emit saved + close')
  emit('saved')
  emit('close')
}
</script>

<style scoped>
.modal {
  background-color: rgba(0, 0, 0, 0.5);
}

.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1040;
}

.modal-dialog {
  position: relative;
  z-index: 1050;
  margin: auto;
  max-width: 800px;
}

.modal-content {
  border-radius: 12px;
  overflow: hidden;
}

.modal-header {
  background: linear-gradient(135deg, #ffc107 0%, #ffb300 100%);
  border-bottom: none;
  padding: 1.25rem 1.5rem;
}

.modal-title {
  font-size: 1.25rem;
  color: #212529;
}

.btn-close {
  filter: invert(1);
  opacity: 0.8;
}

.btn-close:hover {
  opacity: 1;
}

@media (max-width: 768px) {
  .modal-dialog {
    max-width: 95%;
    margin: 1rem auto;
  }
}
</style>
