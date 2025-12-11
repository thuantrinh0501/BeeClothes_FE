<template>
  <div class="card shadow-sm border-0 p-3">
    <div class="d-flex align-items-center mb-3">
      <h5 class="fw-bold mb-0">📦 Biến Thể</h5>
      <h5 class="fw-bold mb-0 ms-2">- {{ tenSanPham }}</h5>
    </div>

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

          <td>
            <span
              :class="[
                'badge px-3 py-2',
                bt.trang_thai === 'Còn hàng' ? 'bg-warning' : 'bg-secondary'
              ]"
            >
              {{ bt.trang_thai }}
            </span>
          </td>

          <!-- CỘT HÀNH ĐỘNG – CHỈ ẨN TOGGLE, GIỮ NGUYÊN NÚT SỬA -->
<td>
  <div class="d-flex justify-content-center gap-1">
    <!-- Nút Sửa – vẫn giữ nguyên cho cả Quản lý và Nhân viên -->
    <button class="btn btn-warning btn-sm" @click="$emit('edit', bt)">
      <i class="bi bi-pencil-square"></i>
    </button>

    <!-- NÚT TOGGLE – CHỈ HIỆN KHI LÀ QUẢN LÝ -->
    <div
      v-if="auth.isQuanLy"
      class="btn-toggle"
      :class="{ active: bt.trang_thai === 'Còn hàng' }"
      :title="bt.trang_thai"
      @click="toggleStatus(bt)"
    ></div>

    <!-- Nhân viên: không thấy gì thêm (toggle bị ẩn hoàn toàn) -->
  </div>
</td>
        </tr>

        <tr v-if="pagedItems.length === 0">
          <td colspan="12" class="text-muted">Không có biến thể nào</td>
        </tr>
      </tbody>
    </table>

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
import { computed } from 'vue'
import axios from 'axios'
import Swal from 'sweetalert2'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '@/stores/auth'    // 🔥 Thêm dòng này

const auth = useAuthStore()                    // 🔥 Gọi auth store
const toast = useToast()

const props = defineProps({
  items: Array,
  currentPage: Number,
  totalPages: Number,
  tenSanPham: String,
})

const emit = defineEmits(['edit', 'page-change', 'update-items'])

const itemsPerPage = 8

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

const formatPrice = (n) =>
  n?.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' }) || ''

const pagedItems = computed(() =>
  props.items.slice((props.currentPage - 1) * itemsPerPage, props.currentPage * itemsPerPage),
)

const startIndex = computed(() => (props.currentPage - 1) * itemsPerPage)
const endIndex = computed(() => Math.min(startIndex.value + itemsPerPage, props.items.length))

const goToPage = (page) => emit('page-change', page)
const prevPage = () => goToPage(Math.max(1, props.currentPage - 1))
const nextPage = () => goToPage(Math.min(props.totalPages, props.currentPage + 1))

// 🔥🔥🔥 TẤT CẢ NHỮNG GÌ ĐƯỢC SỬA → CHỈ NẰM TRONG HÀM NÀY
const toggleStatus = async (bt) => {
  const oldStatus = bt.trang_thai
  const newStatus = oldStatus === 'Còn hàng' ? 'Hết hàng' : 'Còn hàng'

  const result = await Swal.fire({
    title: 'Xác nhận thay đổi trạng thái?',
    text: `Bạn có chắc muốn chuyển biến thể "${bt.ma_chi_tiet_san_pham}" sang "${newStatus}"?`,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Đồng ý',
    cancelButtonText: 'Hủy',
    reverseButtons: true,
    confirmButtonColor: '#f59e0b',
  })

  if (!result.isConfirmed) return

  try {
    // 🔥 LẤY TOKEN ĐẦY ĐỦ + AN TOÀN
    const token = auth?.token || localStorage.getItem('token')

    await axios.put(
      `http://localhost:5000/api/bien-the/${bt.id}/trang-thai`,
      { trangThai: newStatus === 'Còn hàng' },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    )

    emit('update-items', { id: bt.id, trang_thai: newStatus })

    toast.success(`✅ Biến thể "${bt.ma_chi_tiet_san_pham}" đã chuyển sang "${newStatus}"!`)
  } catch (err) {
    toast.error('❌ Lỗi khi cập nhật trạng thái!')
    console.error(err)
  }
}
</script>

<style scoped>
.color-badge {
  display: inline-block;
  min-width: 60px;
  padding: 6px 12px;
  border-radius: 12px;
  color: #fff;
  font-weight: 600;
  text-align: center;
  white-space: nowrap;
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
