<template>
  <div class="card shadow-sm border-0 p-3">
    <div class="d-flex align-items-center mb-3">
      <h5 class="fw-bold mb-0">📦 Biến Thể</h5>
      <h5 class="fw-bold mb-0 ms-2">- {{ tenSanPham }}</h5>
    </div>

    <!-- Table -->
    <table class="table table-bordered align-middle text-center">
      <thead class="table-light">
        <tr>
          <th>STT</th>
          <th>Mã Biến Thể</th>
          <th>Tên sản phẩm</th>
          <th>Danh mục</th>
          <th>Chất liệu</th>
          <th>Nhà SX</th>
          <th>Màu sắc</th>
          <th>Kích cỡ</th>
          <th>Số lượng</th>
          <th>Giá</th>
          <th>Trạng thái</th>
          <th>Hành động</th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="(bt, idx) in pagedItems" :key="bt.id">
          <td>{{ (currentPage - 1) * itemsPerPage + idx + 1 }}</td>
          <td>{{ bt.ma_chi_tiet_san_pham }}</td>
          <td>{{ bt.ten_san_pham }}</td>
          <td>{{ bt.ten_danh_muc }}</td>
          <td>{{ bt.ten_chat_lieu }}</td>
          <td>{{ bt.ten_nha_san_xuat }}</td>
          <td>
            <span
              class="color-badge"
              :style="{ backgroundColor: colorMap[bt.ten_mau_sac] || '#ccc' }"
            >
              {{ bt.ten_mau_sac }}
            </span>
          </td>
          <td>{{ bt.ten_kich_co }}</td>
          <td>{{ bt.so_luong }}</td>
          <td>{{ formatPrice(bt.gia_ban) }}</td>

          <!-- 🟢 Trạng thái tự động theo số lượng -->
          <td>
            <span
              :class="[
                'badge px-3 py-2',
                bt.trang_thai?.toLowerCase() === 'Còn hàng' ? 'bg-warning' : 'bg-secondary',
              ]"
            >
              {{ bt.trang_thai?.toLowerCase() === 'Còn hàng' ? 'Hết hàng' : 'Còn hàng' }}
            </span>
          </td>

          <!-- 🛠 Hành động -->
          <td>
            <div class="d-flex justify-content-center gap-1">
              <button class="btn btn-warning btn-sm" @click="$emit('edit', bt)">
                <i class="bi bi-pencil-square"></i>
              </button>
              <div
                class="btn-toggle"
                :class="{ active: bt.trang_thai?.toLowerCase() === 'hết hàng' }"
                :title="bt.trang_thai"
                @click="toggleStatus(bt)"
              ></div>
            </div>
          </td>
        </tr>

        <tr v-if="pagedItems.length === 0">
          <td colspan="12" class="text-muted">Không có biến thể nào</td>
        </tr>
      </tbody>
    </table>

    <!-- Pagination -->
    <div class="d-flex justify-content-between align-items-center p-2 border-top">
      <span class="text-muted small">
        Hiển thị {{ startIndex + 1 }}–{{ endIndex }} / {{ items.length }} sản phẩm
      </span>
      <ul class="pagination m-0">
        <li class="page-item" :class="{ disabled: currentPage === 1 }">
          <button class="page-link" @click="prevPage">Trước</button>
        </li>
        <li
          v-for="page in totalPages"
          :key="page"
          class="page-item"
          :class="{ active: page === currentPage }"
        >
          <button class="page-link" @click="goToPage(page)">{{ page }}</button>
        </li>
        <li class="page-item" :class="{ disabled: currentPage === totalPages }">
          <button class="page-link" @click="nextPage">Sau</button>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import axios from 'axios'

const props = defineProps({
  items: Array,
  currentPage: Number,
  totalPages: Number,
  tenSanPham: String,
})
const emit = defineEmits(['edit', 'detail', 'page-change'])

const itemsPerPage = 8

// 🎨 Màu sắc
const colorMap = {
  Đen: '#000',
  Trắng: '#ccc',
  Đỏ: '#f00',
  'Xanh lá': '#008000',
  'Xanh navy': '#001f3f',
  Hồng: '#ff69b4',
  Xám: '#808080',
  Be: '#f5f5dc',
  Nâu: '#8b4513',
  Vàng: '#ffff00',
}

// 💰 Định dạng giá
const formatPrice = (n) => n?.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' }) || ''

// 📄 Biến thể vừa quét
const variant = ref(null)
const scannedVariantOnly = ref(false)

// 📄 Table hiển thị
const pagedItems = computed(() => {
  if (scannedVariantOnly.value && variant.value) return [variant.value]
  return props.items.slice((props.currentPage - 1) * itemsPerPage, props.currentPage * itemsPerPage)
})

const startIndex = computed(() => (props.currentPage - 1) * itemsPerPage)
const endIndex = computed(() => Math.min(startIndex.value + itemsPerPage, props.items.length))

const goToPage = (page) => emit('page-change', page)
const prevPage = () => goToPage(Math.max(1, props.currentPage - 1))
const nextPage = () => goToPage(Math.min(props.totalPages, props.currentPage + 1))

// 🟡 Toggle trạng thái
const toggleStatus = (bt) => {
  bt.trang_thai = bt.trang_thai?.toLowerCase() === 'còn hàng' ? 'Hết hàng' : 'Còn hàng'
  axios
    .put(`http://localhost:5000/api/chitietsanpham/${bt.id}/trang-thai`, {
      trangThai: bt.trang_thai,
    })
    .then(() => console.log('✅ Cập nhật trạng thái thành công:', bt.trang_thai))
    .catch((err) => console.error('❌ Lỗi khi cập nhật trạng thái:', err))
}

// 🌟 Reset để hiển thị tất cả
const resetScanned = () => {
  scannedVariantOnly.value = false
  variant.value = null
}
</script>

<style scoped>
.color-badge {
  display: inline-block;
  min-width: 60px; /* tăng chiều rộng tối thiểu */
  padding: 6px 12px; /* tăng padding */
  border-radius: 12px; /* bo tròn */
  color: #fff;
  font-weight: 600;
  text-align: center;
  white-space: nowrap;
}
.pagination .page-item.active .page-link {
  background-color: #6c757d;
  border-color: #6c757d;
  color: #fff;
  font-weight: 600;
}
.pagination .page-link {
  color: #6c757d;
  border-radius: 8px;
  margin: 0 3px;
  border-color: #dee2e6;
  transition: all 0.25s;
}
.pagination .page-link:hover {
  background-color: #f1f1f1;
  border-color: #bdbdbd;
  color: #000;
}
.pagination .page-item.disabled .page-link {
  color: #b3b3b3;
  background-color: #f8f9fa;
  border-color: #dee2e6;
  cursor: not-allowed;
  opacity: 0.7;
}
.btn-toggle {
  width: 40px;
  height: 20px;
  background-color: #ccc;
  border-radius: 10px;
  cursor: pointer;
  position: relative;
  transition: background-color 0.3s;
}
.btn-toggle::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  background-color: white;
  border-radius: 50%;
  transition: left 0.3s;
}
.btn-toggle.active {
  background-color: #28a745;
}
.btn-toggle.active::after {
  left: 22px;
}
</style>
