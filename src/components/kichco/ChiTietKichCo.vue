<template>
  <div class="modal fade show d-block" tabindex="-1" style="background: rgba(0, 0, 0, 0.5)">
    <div class="modal-dialog modal-md">
      <div class="modal-content border-0 shadow">
        <div class="modal-header bg-secondary text-white">
          <h5 class="modal-title">📏 Chi tiết kích cỡ</h5>
          <button class="btn-close" @click="$emit('close')"></button>
        </div>

        <div class="modal-body" v-if="size">
          <p><strong>ID:</strong> {{ size.id }}</p>
          <p><strong>Mã kích cỡ: </strong> {{ size.ma_kich_co }}</p>
          <p><strong>Tên kích cỡ: </strong> {{ size.ten_kich_co }}</p>
          <p>
            <strong>Trạng thái: </strong>
            <span :class="size.trang_thai == 1 ? 'text-success' : 'text-danger'">
              {{ size.trang_thai == 1 ? 'Đang sử dụng' : 'Ngừng sử dụng' }}
            </span>
          </p>
        </div>

        <div class="modal-body text-center text-muted" v-else>Đang tải chi tiết...</div>

        <div class="modal-footer">
          <button class="btn btn-secondary" @click="$emit('close')">Đóng</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  size: Object,
})
</script>
