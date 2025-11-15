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
          <h5 class="modal-title">📂 Chi tiết chất liệu</h5>
          <button type="button" class="btn-close" @click="$emit('close')"></button>
        </div>

        <!-- Body -->
        <div class="modal-body" v-if="chatLieu">
          <p><strong>ID:</strong> {{ chatLieu.id }}</p>
          <p><strong>Mã chất liệu:</strong> {{ chatLieu.ma_chat_lieu }}</p>
          <p><strong>Tên chất liệu:</strong> {{ chatLieu.ten_chat_lieu }}</p>
          <p>
            <strong>Trạng thái:</strong>
            <span
              :class="['fw-semibold', chatLieu.trang_thai == 1 ? 'text-success' : 'text-danger']"
            >
              {{ chatLieu.trang_thai == 1 ? 'Đang sử dụng' : 'Ngừng sử dụng' }}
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
  chatLieu: {
    type: Object,
    default: null,
  },
})
</script>
