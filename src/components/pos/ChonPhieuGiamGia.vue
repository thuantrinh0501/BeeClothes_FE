<template>
  <div class="mb-3">
    <label class="form-label fw-bold">
      <i class="fas fa-ticket-alt me-2"></i> Phiếu giảm giá
    </label>
    <select class="form-select" v-model="selectedVoucherId" @change="onChangeVoucher">
      <option value="">-- Không áp dụng --</option>
      <option v-for="v in vouchers" :key="v.id" :value="v.id">
        {{ v.ma_phieu_giam_gia }} - {{ v.ten_phieu_giam_gia }} -
        {{ v.gia_tri_giam.toLocaleString() }}đ
      </option>
    </select>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import axios from 'axios'

const vouchers = ref([])

// v-model trả về id của voucher
const selectedVoucherId = ref('')
// Emit object voucher đầy đủ ra ngoài
const model = defineModel()

const onChangeVoucher = () => {
  const voucher = vouchers.value.find((v) => v.id === selectedVoucherId.value) || null
  model.value = voucher
}

onMounted(async () => {
  try {
    const res = await axios.get('http://localhost:8080/api/phieu-giam-gia')
    vouchers.value = res.data.data
    console.log('Danh sách phiếu giảm giá:', vouchers.value)
  } catch (err) {
    console.error('Lấy phiếu giảm giá thất bại:', err)
  }
})

// Nếu bên ngoài set model, update selectedVoucherId
watch(model, (newVal) => {
  selectedVoucherId.value = newVal?.id || ''
})
</script>
