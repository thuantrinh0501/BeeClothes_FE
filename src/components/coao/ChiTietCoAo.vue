<template>
  <div
    class="modal fade show d-block"
    tabindex="-1"
    style="background: rgba(0, 0, 0, 0.5)"
    @click.self="$emit('close')"
  >
    <div class="modal-dialog modal-md">
      <div class="modal-content border-0 shadow-lg rounded-3">
        <!-- Header -->
        <div class="modal-header bg-secondary text-white">
          <h5 class="modal-title">📂 Chi tiết Cổ Áo</h5>
          <button type="button" class="btn-close" @click="$emit('close')"></button>
        </div>

        <!-- Body -->
        <div class="modal-body" v-if="coAo">
          <p><strong>ID:</strong> {{ coAo.id }}</p>
          <p><strong>Mã Cổ Áo:</strong> {{ coAo.ma_co_ao }}</p>
          <p><strong>Tên Cổ Áo:</strong> {{ coAo.ten_co_ao }}</p>
          <p>
            <strong>Trạng thái:</strong>
            <span :class="['fw-semibold', coAo.trang_thai == 1 ? 'text-success' : 'text-danger']">
              {{ coAo.trang_thai == 1 ? 'Đang sử dụng' : 'Ngừng sử dụng' }}
            </span>
          </p>
        </div>

        <!-- Loading -->
        <div v-else class="modal-body text-center text-muted">
          <div class="spinner-border spinner-border-sm text-secondary me-2"></div>
          Đang tải chi tiết...
        </div>

        <!-- Footer -->
        <div class="modal-footer">
          <button class="btn btn-secondary px-4" @click="$emit('close')">Đóng</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  coAo: {
    type: Object,
    default: null,
  },
})
</script>
