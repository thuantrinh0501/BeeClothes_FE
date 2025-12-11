<template>
  <div class="mb-3">
    <!-- Tiêu đề + nút thêm -->
    <div class="d-flex justify-content-between align-items-center mb-2">
      <label class="form-label fw-bold mb-0">
        <i class="fas fa-user me-2"></i>Khách hàng
      </label>
      <button class="btn btn-sm btn-outline-warning" @click="showModal = true">
        <i class="fas fa-plus me-1"></i>Khách hàng mới
      </button>
    </div>

    <!-- Ô tìm kiếm khách hàng -->
    <div class="customer-search-wrapper position-relative">
      <input
        type="text"
        class="form-control"
        v-model="searchQuery"
        @focus="showDropdown = true"
        @blur="handleBlur"
        placeholder="🔍 Tìm theo tên, SĐT, email, mã KH..."
      />

      <!-- Icon xóa -->
      <button
        v-if="searchQuery"
        type="button"
        class="btn-clear"
        @mousedown.prevent="clearSearch"
      >
        ✕
      </button>

      <!-- Dropdown gợi ý -->
      <div
        v-if="showDropdown && (filteredCustomers.length > 0 || searchQuery === '')"
        class="customer-dropdown"
      >
        <!-- Option: Khách lẻ -->
        <div
          class="customer-item"
          :class="{ selected: selected === null }"
          @mousedown.prevent="selectCustomer(null)"
        >
          <div class="customer-name">👤 Khách lẻ</div>
        </div>

        <!-- Danh sách khách hàng -->
        <div
          v-for="k in filteredCustomers"
          :key="k.id"
          class="customer-item"
          :class="{ selected: selected?.id === k.id }"
          @mousedown.prevent="selectCustomer(k)"
        >
          <div class="customer-code">{{ k.ma_khach_hang }}</div>
          <div class="customer-name">{{ k.ten_khach_hang }}</div>
          <div class="customer-info">
            📞 {{ k.so_dien_thoai || '-' }} | 📧 {{ k.email || '-' }}
          </div>
        </div>
      </div>

      <!-- Không có kết quả -->
      <div
        v-if="showDropdown && searchQuery && filteredCustomers.length === 0"
        class="customer-dropdown"
      >
        <div class="customer-item no-result">Không tìm thấy khách hàng</div>
      </div>
    </div>

    <!-- Hiển thị khách hàng đã chọn -->
    <div v-if="selected" class="mt-2 alert alert-info py-2 px-3">
      <strong>{{ selected.ma_khach_hang }}</strong> - {{ selected.ten_khach_hang }}
      <br />
      <small>📞 {{ selected.so_dien_thoai || '-' }} | 📧 {{ selected.email || '-' }}</small>
      <button
        type="button"
        class="btn-close btn-sm float-end"
        @click="clearCustomer"
        style="font-size: 0.7rem; padding: 0.2rem;"
      ></button>
    </div>

    <!-- Hiển thị "Khách lẻ" khi chưa chọn -->
    <div v-else-if="selected === null && !searchQuery" class="mt-2 alert alert-secondary py-2 px-3">
      👤 <strong>Khách lẻ</strong>
    </div>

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
import { ref, onMounted, watch, computed } from 'vue'
import api from '@/config/axios'
import Swal from 'sweetalert2'

const props = defineProps({
  modelValue: Object,
})
const emit = defineEmits(['update:modelValue'])

const customers = ref([])
const selected = ref(props.modelValue || null)
const showModal = ref(false)

// ===== TÌM KIẾM =====
const searchQuery = ref('')
const showDropdown = ref(false)

const newCustomer = ref({
  ten_khach_hang: '',
  so_dien_thoai: '',
  gioi_tinh: null,
})

// LỌC KHÁCH HÀNG THEO TỪ KHÓA
const filteredCustomers = computed(() => {
  if (!searchQuery.value) {
    return customers.value
  }

  const query = searchQuery.value.toLowerCase().trim()
  return customers.value.filter(k =>
    k.ma_khach_hang?.toLowerCase().includes(query) ||
    k.ten_khach_hang?.toLowerCase().includes(query) ||
    k.so_dien_thoai?.toLowerCase().includes(query) ||
    k.email?.toLowerCase().includes(query)
  )
})

// CHỌN KHÁCH HÀNG
function selectCustomer(customer) {
  selected.value = customer
  emit('update:modelValue', customer)

  if (customer === null) {
    searchQuery.value = 'Khách lẻ'
  } else {
    searchQuery.value = `${customer.ma_khach_hang} - ${customer.ten_khach_hang}`
  }

  showDropdown.value = false
}

// XÓA KHÁCH HÀNG ĐÃ CHỌN
function clearCustomer() {
  selected.value = null
  searchQuery.value = ''
  emit('update:modelValue', null)
}

// XÓA NỘI DUNG TÌM KIẾM
function clearSearch() {
  searchQuery.value = ''
  clearCustomer()
}

// ẨN DROPDOWN KHI BLUR
function handleBlur() {
  setTimeout(() => {
    showDropdown.value = false
  }, 200)
}

// Đóng modal
function closeModal() {
  showModal.value = false
  newCustomer.value = { ten_khach_hang: '', so_dien_thoai: '', gioi_tinh: null }
}

// Thêm khách hàng mới
async function confirmNewCustomer() {
  if (!newCustomer.value.ten_khach_hang || !newCustomer.value.so_dien_thoai) {
    Swal.fire('Vui lòng nhập tên và số điện thoại!', '', 'warning')
    return
  }

  try {
    const res = await api.post('/khach-hang/quick-add', {
      ten_khach_hang: newCustomer.value.ten_khach_hang,
      so_dien_thoai: newCustomer.value.so_dien_thoai,
      gioi_tinh: newCustomer.value.gioi_tinh,
    })

    const savedCustomer = res.data
    customers.value.unshift(savedCustomer)
    selected.value = savedCustomer
    emit('update:modelValue', savedCustomer)

    // Cập nhật ô tìm kiếm
    searchQuery.value = `${savedCustomer.ma_khach_hang} - ${savedCustomer.ten_khach_hang}`

    Swal.fire('Thêm khách hàng thành công!', '', 'success')
    closeModal()
  } catch (err) {
    console.error('Thêm khách hàng thất bại:', err)
    Swal.fire(
      'Thêm khách hàng thất bại!',
      err.response?.data?.message || 'Lỗi hệ thống',
      'error'
    )
  }
}

// Cập nhật khi props thay đổi
watch(
  () => props.modelValue,
  (val) => {
    selected.value = val
    if (val === null) {
      searchQuery.value = 'Khách lẻ'
    } else if (val) {
      searchQuery.value = `${val.ma_khach_hang} - ${val.ten_khach_hang}`
    }
  }
)

// Lấy danh sách khách hàng
onMounted(async () => {
  try {
    const res = await api.get('/khach-hang')
    customers.value = res.data

    // Khởi tạo giá trị ban đầu
    if (selected.value === null) {
      searchQuery.value = 'Khách lẻ'
    } else if (selected.value) {
      searchQuery.value = `${selected.value.ma_khach_hang} - ${selected.value.ten_khach_hang}`
    }
  } catch (err) {
    console.error('Lấy danh sách khách hàng thất bại:', err)
  }
})
</script>

<style scoped>
.customer-search-wrapper {
  position: relative;
}

.form-control {
  padding-right: 2.5rem;
}

/* Nút xóa (X) */
.btn-clear {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  font-size: 1.2rem;
  color: #999;
  cursor: pointer;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s;
}

.btn-clear:hover {
  color: #333;
}

/* Dropdown */
.customer-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  max-height: 350px;
  overflow-y: auto;
  z-index: 1000;
  margin-top: 4px;
}

/* Item trong dropdown */
.customer-item {
  padding: 12px 16px;
  cursor: pointer;
  border-bottom: 1px solid #f0f0f0;
  transition: background 0.2s;
}

.customer-item:last-child {
  border-bottom: none;
}

.customer-item:hover {
  background: #f8f9fa;
}

.customer-item.selected {
  background: #e7f3ff;
  border-left: 4px solid #0d6efd;
}

.customer-item.no-result {
  text-align: center;
  color: #999;
  cursor: default;
}

.customer-item.no-result:hover {
  background: white;
}

/* Thông tin khách hàng trong dropdown */
.customer-code {
  font-weight: bold;
  color: #0d6efd;
  font-size: 0.9rem;
}

.customer-name {
  font-size: 0.95rem;
  color: #333;
  margin-top: 2px;
  font-weight: 500;
}

.customer-info {
  font-size: 0.8rem;
  color: #666;
  margin-top: 4px;
}

/* Alert khách hàng đã chọn */
.alert {
  border-radius: 8px;
}

/* Modal backdrop */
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