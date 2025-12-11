<template>
  <div class="card shadow-sm mb-3">
    <!-- Header -->
    <div class="card-header bg-warning text-dark d-flex justify-content-between align-items-center">
      <span><i class="fas fa-box me-2"></i>Sản Phẩm</span>
      <input
        v-model="search"
        class="form-control form-control-sm w-50"
        placeholder="Tìm tên, màu hoặc kích cỡ..."
      />
    </div>

    <!-- Table danh sách biến thể -->
    <div class="card-body p-0">
      <table class="table table-striped table-hover mb-0">
        <thead class="table-light">
          <tr>
            <th scope="col">Ảnh</th>
            <th scope="col">Tên sản phẩm</th>
            <th scope="col">Giá</th>
            <th scope="col">Size</th>
            <th scope="col">Màu sắc</th>
            <th scope="col" style="width: 70px; text-align: center">Số lượng</th>
            <th scope="col" style="width: 60px; text-align: center">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="bt in pagedVariants" :key="bt.id">
            <td>
              <img
                :src="bt.duong_dan_anh || placeholderImg"
                class="img-fluid rounded"
                alt="Ảnh biến thể"
                style="height: 60px; width: 60px; object-fit: cover"
              />
            </td>
            <td>{{ bt.ten_san_pham }}</td>
            <td>{{ formatPrice(bt.gia_ban) }}đ</td>
            <td>{{ bt.ten_kich_co }}</td>
            <td>
              <span class="color-badge" :style="getColorStyle(bt)">{{ bt.ten_mau_sac }}</span>
            </td>

            <!-- Cột số lượng - chỉ hiển thị, không cho sửa -->
<td class="text-center align-middle fw-600">
  {{ bt.so_luong_display }}
</td>

            <!-- Cột thêm vào giỏ -->
            <td class="text-center">
              <button
                class="btn btn-sm btn-warning p-1"
                :disabled="bt.so_luong_display < 1"
                @click="addToCart(bt)"
                title="Thêm vào giỏ"
              >
                <i class="fas fa-cart-plus"></i>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div class="d-flex justify-content-between align-items-center mt-3 px-3">
      <span class="small text-muted">Trang {{ currentPage }} / {{ totalPages }}</span>
      <ul class="pagination mb-0">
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
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import api from '@/config/axios'                 // ĐÃ CÓ TOKEN + REFRESH TỰ ĐỘNG
import { useToast } from 'vue-toastification'

const toast = useToast()

const props = defineProps({ productId: String, cart: Array })
const emit = defineEmits(['add-to-cart', 'update-quantity', 'remove-from-cart'])

const variants = ref([])
const search = ref('')
const currentPage = ref(1)
const itemsPerPage = 6
const placeholderImg = 'https://via.placeholder.com/200x200?text=No+Image'

let pollingInterval = null

// Map màu
const colorMap = {
  Đen: '#000', Trắng: '#fff', Đỏ: '#f00', 'Xanh lá': '#008000',
  'Xanh navy': '#001f3f', Hồng: '#ff69b4', Xám: '#808080',
  Be: '#f5f5dc', Nâu: '#8b4513', Vàng: '#ffff00',
}

// LOAD BIẾN THỂ (có token) + TỰ ĐỘNG RELOAD
const loadVariants = async (showToast = false) => {
  try {
    const res = await api.get('/bien-the')
    const newData = res.data.map(v => ({
      ...v,
      id_san_pham: v.id_san_pham || v.id,
      ten_san_pham: v.ten_san_pham || 'Tên SP chưa có',
      ten_kich_co: v.ten_kich_co || '-',
      ten_mau_sac: v.ten_mau_sac || '-',
      gia_ban: v.gia_ban || 0,
      so_luong: v.so_luong ?? 0,
      so_luong_display: v.so_luong ?? 0,
    })).filter(v => !props.productId || v.id_san_pham === props.productId)

    // Kiểm tra có thay đổi không → tránh toast liên tục
    const hasChanged = JSON.stringify(variants.value) !== JSON.stringify(newData)

    variants.value = newData

    if (hasChanged && showToast) {
      toast.info('Danh sách sản phẩm đã được cập nhật!', { timeout: 3000 })
    }

    // Reset về trang 1 nếu cần
    if (currentPage.value > totalPages.value) currentPage.value = 1
  } catch (err) {
    console.error('Lỗi tải biến thể:', err)
    // Không spam toast khi polling
  }
}

// BẮT ĐẦU POLLING 10 GIÂY/LẦN
const startPolling = () => {
  pollingInterval = setInterval(() => loadVariants(true), 10000)
}
const stopPolling = () => clearInterval(pollingInterval)

// TỰ ĐỘNG LOAD KHI QUA TAB KHÁC RỒI QUAY LẠI
const handleVisibilityChange = () => {
  if (!document.hidden) loadVariants(true)
}

// ==================== LIFECYCLE ====================
onMounted(async () => {
  await loadVariants(false)     // lần đầu không toast
  startPolling()
  document.addEventListener('visibilitychange', handleVisibilityChange)
})

onUnmounted(() => {
  stopPolling()
  document.removeEventListener('visibilitychange', handleVisibilityChange)
})

// Filter + phân trang
const filteredVariants = computed(() =>
  variants.value.filter(v => {
    const term = search.value.toLowerCase()
    return (
      v.ten_san_pham.toLowerCase().includes(term) ||
      v.ten_mau_sac.toLowerCase().includes(term) ||
      v.ten_kich_co.toLowerCase().includes(term)
    )
  })
)

watch(search, () => (currentPage.value = 1))

const totalPages = computed(() => Math.ceil(filteredVariants.value.length / itemsPerPage))
const pagedVariants = computed(() =>
  filteredVariants.value.slice(
    (currentPage.value - 1) * itemsPerPage,
    currentPage.value * itemsPerPage
  )
)

const goToPage = (page) => (currentPage.value = page)
const prevPage = () => { if (currentPage.value > 1) currentPage.value-- }
const nextPage = () => { if (currentPage.value < totalPages.value) currentPage.value++ }

// Style màu
const getColorStyle = (bt) => bt.ten_mau_sac === 'Trắng'
  ? { backgroundColor: '#fff', color: '#000', border: '1px solid #ccc', padding: '4px 10px', borderRadius: '12px', display: 'inline-block', minWidth: '60px', fontWeight: 600, textAlign: 'center' }
  : { backgroundColor: colorMap[bt.ten_mau_sac] || '#ccc', color: '#fff', padding: '4px 10px', borderRadius: '12px', display: 'inline-block', minWidth: '60px', fontWeight: 600, textAlign: 'center' }

// Format giá
const formatPrice = (num) => (num ?? 0).toLocaleString()

// Thêm vào giỏ
const addToCart = (bt) => {
  if (bt.so_luong_display < 1) return
  const cartItem = { ...bt, so_luong: 1 }
  bt.so_luong_display -= 1
  emit('add-to-cart', cartItem)
}

// Khi user chỉnh số lượng trên bảng
const onQtyChange = (bt) => {
  const cartItem = props.cart?.find(i => i.id === bt.id)
  if (!cartItem) return
  const delta = cartItem.so_luong - bt.so_luong_display
  bt.so_luong_display += delta
  emit('update-quantity', cartItem.id, cartItem.so_luong)
}

// Đồng bộ số lượng khi giỏ hàng thay đổi
watch(() => props.cart, (newCart) => {
  variants.value.forEach(v => {
    const inCart = newCart.find(c => c.id === v.id)
    v.so_luong_display = v.so_luong - (inCart?.so_luong || 0)
  })
}, { deep: true })
</script>

<style scoped>
.card img {
  transition: transform 0.2s;
  height: 150px;
  object-fit: cover;
}
.color-badge {
  padding: 2px 6px;
  font-size: 0.75rem;
  min-width: 50px;
}
table.table tbody td,
table.table thead th {
  vertical-align: middle;
  text-align: center;
}
table.table tbody td input[type='number'] {
  margin: 0 auto;
  display: block;
}
table.table tbody td button {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  margin: 0 auto;
}
table.table tbody td img {
  display: block;
  margin: 0 auto;
  height: 60px;
  width: 60px;
  object-fit: cover;
  border-radius: 4px;
}
.pagination .page-item.active .page-link {
  background-color: #6c757d;
  border-color: #6c757d;
  color: #fff;
  font-weight: 600;
  padding: 2px 6px;
  font-size: 0.75rem;
  border-radius: 6px;
}
.pagination .page-link {
  color: #6c757d;
  border-radius: 6px;
  margin: 0 2px;
  border-color: #dee2e6;
  transition: all 0.25s;
  padding: 2px 6px;
  font-size: 0.75rem;
}
</style>
