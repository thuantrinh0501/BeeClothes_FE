<template>
  <div
    class="modal fade show d-block"
    tabindex="-1"
    style="background: rgba(0, 0, 0, 0.5)"
    @click.self="$emit('close')"
  >
    <div class="modal-dialog modal-lg">
      <div class="modal-content border-0 shadow-lg rounded-3">
        <!-- Header -->
        <div class="modal-header bg-secondary text-white">
          <h5 class="modal-title">📂 Chi tiết sản phẩm</h5>
          <button type="button" class="btn-close" @click="$emit('close')"></button>
        </div>

        <!-- Body -->
        <div class="modal-body" v-if="product">
          <!-- Thông tin sản phẩm -->
          <div class="mb-3">
            <p><strong>Tên sản phẩm:</strong> {{ product.product.ten_san_pham }}</p>
            <p><strong>Nhà sản xuất:</strong> {{ product.product.nha_san_xuat || '---' }}</p>
            <p><strong>Danh mục:</strong> {{ product.product.danh_muc || '---' }}</p>
            <p>
              <strong>Trạng thái:</strong>
              <span
                :class="
                  Number(product.product.trang_thai) === 1
                    ? 'text-success fw-semibold'
                    : 'text-warning fw-semibold'
                "
              >
                {{ Number(product.product.trang_thai) === 1 ? 'Còn hàng' : 'Hết hàng' }}
              </span>
            </p>
            <p><strong>Ngày tạo:</strong> {{ formatDate(product.product.ngay_tao_san_pham) }}</p>
          </div>

          <hr />

          <!-- Table biến thể gộp -->
          <h6>📌 Biến thể (Gộp)</h6>
          <div v-if="product.variants && product.variants.length" class="table-responsive">
            <table class="table table-bordered table-hover table-striped">
              <thead class="table-light">
                <tr>
                  <th>Màu sắc</th>
                  <th>Kích cỡ</th>
                  <th>Số lượng</th>
                  <th>Giá bán</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{{ uniqueColors.join(' - ') }}</td>
                  <td>{{ uniqueSizes.join(' - ') }}</td>
                  <td>{{ totalQuantity }}</td>
                  <td>{{ formatCurrency(totalPrice) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-else class="text-muted">Không có biến thể</p>
        </div>

        <!-- Loading / Không có dữ liệu -->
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
import { computed } from 'vue'
import { format } from 'date-fns'

// Props chuẩn
const props = defineProps({
  product: {
    type: Object,
    default: null, // { product, variants }
  },
})

// Format tiền VND
const formatCurrency = (value) => {
  if (value == null) return '---'
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)
}

// Format ngày
const formatDate = (dateStr) => {
  if (!dateStr) return '---'
  return format(new Date(dateStr), 'dd/MM/yyyy HH:mm')
}

// ----- Computed gộp biến thể -----
const uniqueColors = computed(() => {
  if (!props.product?.variants) return []
  return [...new Set(props.product.variants.map((v) => v.ten_mau_sac))].filter(Boolean)
})

const uniqueSizes = computed(() => {
  if (!props.product?.variants) return []
  return [...new Set(props.product.variants.map((v) => v.ten_kich_co))].filter(Boolean)
})

const totalQuantity = computed(() => {
  if (!props.product?.variants) return 0
  return props.product.variants.reduce((sum, v) => sum + (v.so_luong || 0), 0)
})

const totalPrice = computed(() => {
  if (!props.product?.variants || props.product.variants.length === 0) return 0
  return props.product.variants[0].gia_ban || 0
})
</script>

<style scoped>
.modal-body {
  max-height: 70vh;
  overflow-y: auto;
}
</style>
