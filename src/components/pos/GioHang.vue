<template>
  <div class="card shadow-sm mb-3">
    <div class="card-header bg-warning text-dark">
      <i class="fas fa-shopping-cart me-2"></i> Giỏ hàng
    </div>

    <div class="card-body p-2">
      <div v-if="itemsWithKey.length === 0" class="text-center text-muted py-3">Giỏ hàng trống</div>

      <div
        v-for="(item, index) in itemsWithKey"
        :key="item.key"
        class="cart-item d-flex mb-2 px-2 py-2"
      >
        <div class="cart-col cart-col-1 text-center fw-bold">{{ index + 1 }}</div>

        <div class="cart-col cart-col-2 d-flex align-items-center justify-content-center">
          <img
            :src="item.duong_dan_anh || placeholderImg"
            alt="Ảnh sản phẩm"
            class="cart-product-img"
          />
        </div>

        <div class="cart-col-3">
          <div class="fw-bold">{{ item.ten_san_pham }}</div>
          <div class="mb-1">
            <span class="badge bg-info text-dark me-1">Màu: {{ item.ten_mau_sac || '-' }}</span>
            <span class="badge bg-secondary">Size: {{ item.ten_kich_co || '-' }}</span>
          </div>
          <div class="d-flex align-items-center">
            <span class="me-1">Số lượng:</span>
            <input
              type="number"
              class="form-control form-control-sm quantity-input"
              min="1"
              :value="item.so_luong ?? 1"
              @input="onQuantityInput($event, index)"
            />
          </div>
        </div>

        <div class="cart-col-4 d-flex flex-column align-items-end justify-content-center">
          <div class="fw-bold">
            {{ ((item.gia_ban ?? 0) * (item.so_luong ?? 1)).toLocaleString() }}đ
          </div>
          <div class="small text-muted">Đơn giá: {{ (item.gia_ban ?? 0).toLocaleString() }}đ</div>
          <button class="btn btn-sm btn-danger mt-1" @click="removeItem(index)">
            <i class="fas fa-trash-alt"></i>
          </button>
        </div>
      </div>
    </div>

    <div class="card-footer text-end fw-bold">Tổng tiền: {{ totalAmount.toLocaleString() }}đ</div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  items: { type: Array, default: () => [] },
})
const emit = defineEmits(['update-quantity', 'remove-item', 'update-items'])

const placeholderImg = 'https://via.placeholder.com/60'

// đảm bảo mỗi item đều có key
const itemsWithKey = computed(() =>
  props.items.map((item) => ({
    ...item,
    key:
      item.key || `${item.id}_${item.gia_ban}_${item.ten_mau_sac ?? ''}_${item.ten_kich_co ?? ''}`,
  })),
)

// tổng tiền
const totalAmount = computed(() =>
  itemsWithKey.value.reduce(
    (sum, item) => sum + (item.gia_ban ?? 0) * Math.max(item.so_luong ?? 1, 1),
    0,
  ),
)

// cập nhật số lượng
const onQuantityInput = (event, index) => {
  let value = Number(event.target.value)
  if (isNaN(value) || value < 1) value = 1
  emit('update-quantity', index, value)
}

// xóa sản phẩm
const removeItem = (index) => {
  emit('remove-item', index)
}

// thêm sản phẩm vào giỏ, giá khác tạo bản ghi mới
function addToCart(product) {
  const updatedItems = [...props.items]

  const key = `${product.id}_${product.gia_ban}_${product.ten_mau_sac ?? ''}_${product.ten_kich_co ?? ''}`

  const existingItem = updatedItems.find((item) => item.key === key)
  if (existingItem) {
    existingItem.so_luong += 1
  } else {
    updatedItems.push({ ...product, so_luong: 1, key })
  }

  emit('update-items', updatedItems)
}
</script>
<style scoped>
.cart-item {
  border-radius: 6px;
  background-color: #f8f9fa;
  display: flex;
  width: 100%;
  height: 80px;
  align-items: center;
  padding: 4px;
}

.cart-col-1 {
  width: 50px;
  display: flex;
  justify-content: center;
}
.cart-col-2 {
  width: 80px;
  display: flex;
  justify-content: center;
  align-items: center;
}
.cart-col-3 {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-left: 10px;
}
.cart-col-4 {
  width: 120px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-end;
}

.cart-product-img {
  max-height: 70px;
  max-width: 100%;
  object-fit: contain;
  border-radius: 4px;
}

.quantity-input {
  width: 50px;
  padding: 2px 4px;
  font-size: 0.8rem;
  text-align: center;
}
</style>
