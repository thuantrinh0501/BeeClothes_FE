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
          <h5 class="modal-title">📂 Chi tiết Kiểu Dáng</h5>
          <button type="button" class="btn-close" @click="$emit('close')"></button>
        </div>

        <!-- Body -->
        <div class="modal-body" v-if="kieuDang">
          <p><strong>ID:</strong> {{ kieuDang.id }}</p>
          <p><strong>Mã Kiểu Dáng:</strong> {{ kieuDang.ma_kieu_dang }}</p>
          <p><strong>Tên Kiểu Dáng:</strong> {{ kieuDang.ten_kieu_dang }}</p>
          <p>
            <strong>Trạng thái:</strong>
            <span
              :class="['fw-semibold', kieuDang.trang_thai == 1 ? 'text-success' : 'text-danger']"
            >
              {{ kieuDang.trang_thai == 1 ? 'Đang sử dụng' : 'Ngừng sử dụng' }}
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
  kieuDang: {
    type: Object,
    default: null,
  },
})
</script>
