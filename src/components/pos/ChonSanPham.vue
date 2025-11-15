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

    <!-- Danh sách biến thể -->
    <div class="card-body">
      <div class="row g-3">
        <div v-for="bt in pagedVariants" :key="bt.id" class="col-md-4">
          <div class="card h-100 text-center p-2">
            <img
              :src="bt.duong_dan_anh || placeholderImg"
              class="img-fluid rounded"
              alt="Ảnh biến thể"
              style="height: 200px; object-fit: cover"
            />
            <div class="mt-2 fw-bold">{{ bt.ten_san_pham || 'Tên SP chưa có' }}</div>
            <div class="text-muted">{{ formatPrice(bt.gia_ban) }}đ</div>
            <div class="text-muted mt-1">Size: {{ bt.ten_kich_co || '-' }}</div>
            <div class="color-badge mt-1" :style="getColorStyle(bt)">
              {{ bt.ten_mau_sac || '-' }}
            </div>
            <button
              class="btn btn-sm btn-warning mt-2 w-100"
              :disabled="bt.so_luong < 1"
              @click="addToCart(bt)"
            >
              <i class="fas fa-cart-plus"></i> Thêm vào giỏ
            </button>
          </div>
        </div>

        <div v-if="filteredVariants.length === 0" class="text-center text-muted mt-3">
          Không tìm thấy biến thể nào phù hợp
        </div>
      </div>

      <!-- Pagination -->
      <div class="d-flex justify-content-between align-items-center mt-3">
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
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import axios from 'axios'

const props = defineProps({ productId: String })
const emit = defineEmits(['add-to-cart'])

const variants = ref([])
const search = ref('')
const currentPage = ref(1)
const itemsPerPage = 6
const placeholderImg = 'https://via.placeholder.com/200x200?text=No+Image'

// Màu sắc
const colorMap = {
  Đen: '#000',
  Trắng: '#fff',
  Đỏ: '#f00',
  'Xanh lá': '#008000',
  'Xanh navy': '#001f3f',
  Hồng: '#ff69b4',
  Xám: '#808080',
  Be: '#f5f5dc',
  Nâu: '#8b4513',
  Vàng: '#ffff00',
}

// Load biến thể từ backend
onMounted(async () => {
  try {
    const res = await axios.get('http://localhost:8080/api/bien-the')
    // đảm bảo id_san_pham luôn có giá trị
    variants.value = res.data
      .filter((v) => v.so_luong > 0)
      .map((v) => ({
        ...v,
        id_san_pham: v.id_san_pham || v.id, // fallback nếu null
        ten_san_pham: v.ten_san_pham || 'Tên SP chưa có',
        ten_kich_co: v.ten_kich_co || '-',
        ten_mau_sac: v.ten_mau_sac || '-',
        gia_ban: v.gia_ban || 0,
      }))
      .filter((v) => !props.productId || v.id_san_pham === props.productId)
  } catch (error) {
    console.error('Lỗi tải danh sách biến thể:', error)
  }
})

// Lọc + phân trang
const filteredVariants = computed(() =>
  variants.value.filter((v) => {
    const term = search.value.toLowerCase()
    return (
      v.ten_san_pham.toLowerCase().includes(term) ||
      v.ten_mau_sac.toLowerCase().includes(term) ||
      v.ten_kich_co.toLowerCase().includes(term)
    )
  }),
)

watch(search, () => (currentPage.value = 1))

const totalPages = computed(() => Math.ceil(filteredVariants.value.length / itemsPerPage))
const pagedVariants = computed(() =>
  filteredVariants.value.slice(
    (currentPage.value - 1) * itemsPerPage,
    currentPage.value * itemsPerPage,
  ),
)

const goToPage = (page) => (currentPage.value = page)
const prevPage = () => {
  if (currentPage.value > 1) currentPage.value--
}
const nextPage = () => {
  if (currentPage.value < totalPages.value) currentPage.value++
}

// Style màu
const getColorStyle = (bt) =>
  bt.ten_mau_sac === 'Trắng'
    ? {
        backgroundColor: '#fff',
        color: '#000',
        border: '1px solid #ccc',
        padding: '4px 10px',
        borderRadius: '12px',
        display: 'inline-block',
        minWidth: '60px',
        fontWeight: 600,
        textAlign: 'center',
      }
    : {
        backgroundColor: colorMap[bt.ten_mau_sac] || '#ccc',
        color: '#fff',
        padding: '4px 10px',
        borderRadius: '12px',
        display: 'inline-block',
        minWidth: '60px',
        fontWeight: 600,
        textAlign: 'center',
      }

// Format giá
const formatPrice = (num) => (num ?? 0).toLocaleString()

// Thêm vào giỏ hàng
const addToCart = (bt) => {
  const cartItem = {
    id: bt.id,
    chi_tiet_san_pham_id: bt.id,
    id_san_pham: bt.id_san_pham,
    ma_san_pham: bt.ma_san_pham || 'SP_UNKNOWN',
    ten_san_pham: bt.ten_san_pham,
    gia_ban: bt.gia_ban,
    so_luong: 1,
    trang_thai: bt.so_luong > 0,
  }
  console.log('🚀 Thêm vào giỏ:', cartItem)
  emit('add-to-cart', cartItem)
}
</script>

<style scoped>
.card img {
  transition: transform 0.2s;
  height: 150px;
  object-fit: cover;
}
.card .fw-bold {
  font-size: 0.9rem;
}
.card .text-muted {
  font-size: 0.8rem;
}
.color-badge {
  padding: 2px 6px;
  font-size: 0.75rem;
  min-width: 50px;
}
.card .btn-sm {
  font-size: 0.75rem;
  padding: 2px 6px;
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
