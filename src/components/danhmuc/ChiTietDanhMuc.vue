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
          <h5 class="modal-title">📂 Chi tiết danh mục</h5>
          <button type="button" class="btn-close" @click="$emit('close')"></button>
        </div>

        <!-- Body -->
        <div class="modal-body" v-if="category">
          <p><strong>ID:</strong> {{ category.id }}</p>
          <p><strong>Mã danh mục:</strong> {{ category.ma_danh_muc }}</p>
          <p><strong>Tên danh mục:</strong> {{ category.ten_danh_muc }}</p>
          <p>
            <strong>Trạng thái:</strong>
            <span
              :class="[
                'fw-semibold',
                category.trang_thai === 'Đang sử dụng' ? 'text-success' : 'text-danger',
              ]"
            >
              {{ category.trang_thai }}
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
  category: {
    type: Object,
    default: null,
  },
})
</script>
