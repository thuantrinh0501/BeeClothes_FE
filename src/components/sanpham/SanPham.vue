<template>
  <div>
    <!-- Bảng sản phẩm -->
    <table class="table table-bordered align-middle text-center">
      <thead class="table-light">
        <tr>
          <th>
            <input
              type="checkbox"
              :checked="isAllSelected"
              :indeterminate="isIndeterminate"
              @change="toggleSelectAll"
              title="Chọn tất cả sản phẩm"
            />
          </th>
          <th>STT</th>
          <th>Tên sản phẩm</th>
          <th>Nhà sản xuất</th>
          <th>Danh mục</th>
          <th>Số lượng</th>
          <th>Giá bán</th>
          <th>Trạng thái</th>
          <th>Thao tác</th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="(p, index) in paginatedProducts" :key="p.id">
          <td>
            <input
              type="checkbox"
              :checked="selectedProducts.includes(p.id)"
              @change="toggleProductSelection(p.id)"
            />
          </td>
          <td>{{ (currentPage - 1) * itemsPerPage + index + 1 }}</td>
          <td>{{ p.tenSanPham }}</td>
          <td>{{ p.nhaSanXuat }}</td>
          <td>{{ p.danhMuc }}</td>
          <td>{{ p.tongSoLuong }}</td>
          <td>{{ formatPrice(p.giaBan) }}</td>
          <td>
            <span
              :class="[
                'badge px-3 py-2',
                p.trangThai?.toLowerCase() === 'còn hàng' ? 'bg-secondary' : 'bg-warning',
              ]"
            >
              {{ p.trangThai }}
            </span>
          </td>
          <td>
            <div class="d-flex justify-content-center align-items-center">
              <button class="btn btn-warning btn-sm me-2" @click="viewVariants(p.id)">
                <i class="bi bi-eye-fill"></i>
              </button>
              <!-- Chỉ hiện toggle khi KHÔNG phải NHAN_VIEN -->
              <div
                v-if="role !== 'NHAN_VIEN'"
                class="btn-toggle"
                :class="{ active: p.trangThai?.toLowerCase() === 'còn hàng' }"
                :title="p.trangThai"
                @click="toggleStatus(p)"
              ></div>
            </div>
          </td>
        </tr>

        <tr v-if="paginatedProducts.length === 0">
          <td colspan="11" class="text-muted">Không có sản phẩm nào</td>
        </tr>
      </tbody>
    </table>

    <!-- Phân trang -->
    <nav class="d-flex justify-content-between align-items-center">
      <span class="text-muted ms-2">
        Hiển thị {{ startIndex + 1 }}–{{ endIndex }} / {{ displayedProducts.length }} sản phẩm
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
    </nav>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import Swal from 'sweetalert2'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '@/stores/auth' // Import authStore

const router = useRouter()
const authStore = useAuthStore() // Khởi tạo authStore
const toast = useToast()

// --- State ---
const selectedProducts = ref([])
const productList = ref([])
const newProduct = ref(null)
const currentPage = ref(1)
const itemsPerPage = ref(5)

// --- Lấy token và role từ authStore ---
const token = authStore.token || localStorage.getItem('token')
const role = computed(() => authStore.getRole) // Lấy role từ authStore

if (!token) {
  alert('❌ Phiên đăng nhập hết hạn! Vui lòng đăng nhập lại.')
}

// --- Lấy dữ liệu từ backend ---
const fetchProducts = async () => {
  try {
    const { data } = await axios.get('http://localhost:5000/api/products', {
      headers: { Authorization: `Bearer ${token}` },
    })
    // Map key snake_case → camelCase
    productList.value = data.map((p) => ({
      id: p.id,
      maSanPham: p.ma_san_pham,
      tenSanPham: p.ten_san_pham,
      danhMuc: p.danh_muc,
      nhaSanXuat: p.nha_san_xuat,
      tongSoLuong: p.tong_so_luong,
      giaBan: p.gia_ban,
      trangThai: p.trang_thai,
    }))
  } catch (err) {
    console.error('❌ Lỗi fetch sản phẩm:', err)
  }
}

onMounted(() => {
  fetchProducts()
})

// --- Thêm sản phẩm mới lên đầu ---
const addProduct = (product) => {
  newProduct.value = product
  productList.value = [product, ...productList.value.filter((p) => p.id !== product.id)]
  currentPage.value = 1
}

// --- Hiển thị danh sách ---
const displayedProducts = computed(() => {
  const list = !newProduct.value
    ? productList.value
    : [newProduct.value, ...productList.value.filter((p) => p.id !== newProduct.value.id)]
  return list.filter(
    (p) =>
      p.tenSanPham &&
      p.danhMuc &&
      p.nhaSanXuat &&
      p.tongSoLuong !== null &&
      p.tongSoLuong !== undefined &&
      p.giaBan !== null &&
      p.giaBan !== undefined &&
      p.trangThai,
  )
})

// --- Checkbox ---
const toggleProductSelection = (id) => {
  const index = selectedProducts.value.indexOf(id)
  if (index > -1) selectedProducts.value.splice(index, 1)
  else selectedProducts.value.push(id)
}

const isAllSelected = computed(
  () =>
    displayedProducts.value.length > 0 &&
    selectedProducts.value.length === displayedProducts.value.length,
)
const isIndeterminate = computed(
  () =>
    selectedProducts.value.length > 0 &&
    selectedProducts.value.length < displayedProducts.value.length,
)
const toggleSelectAll = (e) => {
  if (e.target.checked) selectedProducts.value = displayedProducts.value.map((p) => p.id)
  else selectedProducts.value = []
}

// --- Toggle trạng thái ---
const toggleStatus = async (p) => {
  const oldStatus = p.trangThai
  const newStatus = oldStatus?.toLowerCase() === 'còn hàng' ? 'Hết hàng' : 'Còn hàng'

  const result = await Swal.fire({
    title: 'Xác nhận thay đổi trạng thái?',
    text: `Bạn có chắc muốn chuyển sang "${newStatus}" cho "${p.tenSanPham}"?`,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Đồng ý',
    cancelButtonText: 'Hủy',
    reverseButtons: true,
    confirmButtonColor: '#f59e0b',
  })

  if (result.isConfirmed) {
    // Cập nhật tạm thời trên frontend
    p.trangThai = newStatus

    try {
      await axios.put(
        `http://localhost:5000/api/products/${p.id}/trang-thai`,
        { trangThai: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      )

      toast.warning(`✅ Đã chuyển sang "${newStatus}"!`)
    } catch (err) {
      // Hoàn tác nếu lỗi
      p.trangThai = oldStatus
      toast.error('❌ Lỗi khi cập nhật trạng thái!')
      console.error(err)
    }
  } else {
    // Người dùng bấm Hủy
    p.trangThai = oldStatus
  }
}

// --- Phân trang ---
const totalPages = computed(() => Math.ceil(displayedProducts.value.length / itemsPerPage.value))
const startIndex = computed(() => (currentPage.value - 1) * itemsPerPage.value)
const endIndex = computed(() =>
  Math.min(startIndex.value + itemsPerPage.value, displayedProducts.value.length),
)
const paginatedProducts = computed(() =>
  displayedProducts.value.slice(startIndex.value, endIndex.value),
)

const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value) currentPage.value = page
}
const prevPage = () => {
  if (currentPage.value > 1) currentPage.value--
}
const nextPage = () => {
  if (currentPage.value < totalPages.value) currentPage.value++
}

// --- Format giá ---
const formatPrice = (num) =>
  num?.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' }) || ''

// --- Xem biến thể ---
const viewVariants = async (id) => {
  try {
    const { data } = await axios.get(`http://localhost:5000/api/products/chi-tiet-mau/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    localStorage.setItem('bientheData', JSON.stringify(data))
    router.push({ name: 'Biến thể sản phẩm theo sản phẩm', params: { id } })
  } catch (err) {
    console.error('❌ Lỗi lấy biến thể:', err.response?.data || err.message)
  }
}

// Expose addProduct để component cha có thể gọi
defineExpose({
  addProduct
})
</script>


<style scoped>
.btn-toggle {
  display: inline-block;
  width: 35px;
  height: 20px;
  background-color: #ccc;
  border-radius: 15px;
  position: relative;
  cursor: pointer;
  transition: background-color 0.3s;
}
.btn-toggle::before {
  content: '';
  position: absolute;
  width: 16px;
  height: 16px;
  background: #fff;
  border-radius: 50%;
  top: 2px;
  left: 2px;
  transition: transform 0.3s;
}
.btn-toggle.active {
  background-color: #8d8d7b;
}
.btn-toggle.active::before {
  transform: translateX(15px);
}

/* Pagination */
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
</style>