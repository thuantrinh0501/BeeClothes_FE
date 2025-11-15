<template>
  <div class="card shadow-sm mb-3">
    <div class="card-header bg-warning text-dark">
      <i class="fas fa-shopping-cart me-2"></i> Giỏ hàng
    </div>

    <div class="card-body p-0">
      <table class="table table-bordered table-hover mb-0">
        <thead class="table-light">
          <tr>
            <th>Tên sản phẩm</th>
            <th class="text-end">Giá</th>
            <th class="text-center" style="width: 120px">Số lượng</th>
            <th class="text-end">Tổng</th>
            <th></th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(item, index) in items" :key="item.id">
            <td>{{ item.ten_san_pham }}</td>
            <td class="text-end">{{ (item.gia_ban ?? 0).toLocaleString() }}đ</td>
            <td class="text-center">
              <input
                type="number"
                class="form-control form-control-sm text-center"
                min="1"
                :value="item.so_luong ?? 1"
                @input="onQuantityInput($event, index)"
              />
            </td>
            <td class="text-end">
              {{ ((item.gia_ban ?? 0) * (item.so_luong ?? 1)).toLocaleString() }}đ
            </td>
            <td class="text-center">
              <button class="btn btn-sm btn-danger" @click="$emit('remove-item', index)">
                <i class="fas fa-trash-alt"></i>
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="items.length === 0" class="text-center text-muted py-3">Giỏ hàng trống</div>
    </div>

    <div class="card-footer text-end fw-bold">Tổng tiền: {{ totalAmount.toLocaleString() }}đ</div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  items: {
    type: Array,
    default: () => [],
  },
})

const emit = defineEmits(['update-quantity', 'remove-item'])

// ✅ Computed tổng tiền
const totalAmount = computed(() =>
  props.items.reduce((sum, item) => sum + (item.gia_ban ?? 0) * Math.max(item.so_luong ?? 1, 1), 0),
)

const onQuantityInput = (event, index) => {
  let value = Number(event.target.value)
  if (isNaN(value) || value < 1) value = 1
  emit('update-quantity', index, value)
}
</script>
