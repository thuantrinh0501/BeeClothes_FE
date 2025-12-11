<template>
  <div class="modal fade show d-block" tabindex="-1" style="background: rgba(0, 0, 0, 0.5)">
    <div class="modal-dialog modal-md">
      <div class="modal-content border-0 shadow">
        <div class="modal-header bg-secondary text-white">
          <h5 class="modal-title">📏 Chi tiết nhà sản xuất</h5>
          <button class="btn-close" @click="$emit('close')"></button>
        </div>

        <div class="modal-body" v-if="producer">
          <p><strong>ID:</strong> {{ producer.id }}</p>
          <p><strong>Mã nhà sản xuất: </strong> {{ producer.ma_nha_san_xuat }}</p>
          <p><strong>Tên nhà sản xuất: </strong> {{ producer.ten_nha_san_xuat }}</p>
          <p>
            <strong>Trạng thái: </strong>
            <span
              :class="[
                'fw-semibold',
                producer.trang_thai === 'Đang sử dụng' ? 'text-success' : 'text-danger',
              ]"
            >
              {{ producer.trang_thai }}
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
  producer: Object,
})
</script>
