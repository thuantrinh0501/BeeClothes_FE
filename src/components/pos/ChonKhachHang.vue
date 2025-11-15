<template>
  <div class="mb-3">
    <!-- Tiêu đề + nút thêm -->
    <div class="d-flex justify-content-between align-items-center mb-2">
      <label class="form-label fw-bold mb-0"> <i class="fas fa-user me-2"></i>Khách hàng </label>
      <button class="btn btn-sm btn-outline-warning" @click="showModal = true">
        <i class="fas fa-plus me-1"></i>Khách hàng mới
      </button>
    </div>

    <!-- Danh sách khách hàng -->
    <select class="form-select" v-model="selected" @change="updateModel">
      <!-- Khách lẻ -->
      <option :value="null">Khách lẻ</option>

      <!-- Khách hàng từ DB -->
      <option v-for="k in customers" :key="k.id" :value="k">
        {{ k.ma_khach_hang }} - {{ k.ten_khach_hang }} - {{ k.so_dien_thoai || '-' }} -
        {{ k.email || '-' }}
      </option>
    </select>

    <!-- MODAL: thêm khách hàng mới -->
    <div v-if="showModal" class="modal-backdrop" @click.self="closeModal">
      <div class="modal-content">
        <h5 class="fw-bold mb-3"><i class="fas fa-user-plus me-2"></i>Thêm khách hàng mới</h5>

        <!-- Tên khách hàng -->
        <div class="mb-2">
          <label class="form-label">Tên khách hàng</label>
          <input type="text" class="form-control" v-model="newCustomer.ten_khach_hang" />
        </div>

        <!-- Số điện thoại -->
        <div class="mb-2">
          <label class="form-label">Số điện thoại</label>
          <input type="text" class="form-control" v-model="newCustomer.so_dien_thoai" />
        </div>

        <!-- Giới tính -->
        <div class="mb-2">
          <label class="form-label">Giới tính</label>
          <div>
            <div class="form-check form-check-inline">
              <input
                class="form-check-input"
                type="radio"
                id="nam"
                value="Nam"
                v-model="newCustomer.gioi_tinh"
              />
              <label class="form-check-label" for="nam">Nam</label>
            </div>
            <div class="form-check form-check-inline">
              <input
                class="form-check-input"
                type="radio"
                id="nu"
                value="Nữ"
                v-model="newCustomer.gioi_tinh"
              />
              <label class="form-check-label" for="nu">Nữ</label>
            </div>
          </div>
        </div>

        <!-- Nút Hủy / Xác nhận -->
        <div class="d-flex justify-content-end mt-3">
          <button class="btn btn-secondary me-2" @click="closeModal">Hủy</button>
          <button class="btn btn-success" @click="confirmNewCustomer">Xác nhận</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import axios from 'axios'
import Swal from 'sweetalert2'

const props = defineProps({
  modelValue: Object,
})
const emit = defineEmits(['update:modelValue'])

const customers = ref([])
const selected = ref(props.modelValue || null)
const showModal = ref(false)

const newCustomer = ref({
  ten_khach_hang: '',
  so_dien_thoai: '',
  gioi_tinh: null, // "Nam" hoặc "Nữ"
})

// Khi chọn khách hàng
function updateModel() {
  emit('update:modelValue', selected.value)
}

// Đóng modal
function closeModal() {
  showModal.value = false
  newCustomer.value = { ten_khach_hang: '', so_dien_thoai: '', gioi_tinh: null }
}

// Thêm khách hàng mới
async function confirmNewCustomer() {
  if (!newCustomer.value.ten_khach_hang || !newCustomer.value.so_dien_thoai) {
    Swal.fire('⚠️ Vui lòng nhập tên và số điện thoại!', '', 'warning')
    return
  }

  try {
    const res = await axios.post('http://localhost:8080/api/khach-hang/quick-add', {
      ten_khach_hang: newCustomer.value.ten_khach_hang,
      so_dien_thoai: newCustomer.value.so_dien_thoai,
      gioi_tinh: newCustomer.value.gioi_tinh,
    })

    const savedCustomer = res.data
    // Thêm vào combobox và chọn luôn
    customers.value.unshift(savedCustomer)
    selected.value = savedCustomer
    emit('update:modelValue', savedCustomer)

    Swal.fire('✅ Thêm khách hàng thành công!', '', 'success')
    closeModal()
  } catch (err) {
    console.error('❌ Thêm khách hàng thất bại:', err)
    Swal.fire('❌ Thêm khách hàng thất bại!', err.response?.data?.message || '', 'error')
  }
}

// Cập nhật khi props thay đổi
watch(
  () => props.modelValue,
  (val) => {
    selected.value = val
  },
)

// Lấy danh sách khách hàng từ backend
onMounted(async () => {
  try {
    const res = await axios.get('http://localhost:8080/api/khach-hang')
    customers.value = res.data
  } catch (err) {
    console.error('❌ Lấy danh sách khách hàng thất bại:', err)
  }
})
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1050;
}

.modal-content {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  width: 420px;
  max-width: 95%;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.25);
  animation: fadeIn 0.25s ease;
}
</style>
