<template>
  <div class="bt-page p-3">
    <!-- Bộ lọc -->
    <LocBienThe
      v-model="filters"
      @search="applyFilters"
      @reset="resetFilter"
      :chatLieuOptions="chatLieuOptions"
      :mauSacOptions="mauSacOptions"
      :kichCoOptions="kichCoOptions"
    />

    <!-- Bảng danh sách -->
    <TableBienThe
      :items="filteredData"
      :current-page="currentPage"
      :total-pages="totalPages"
      :tenSanPham="tenSanPham"
      @page-change="currentPage = $event"
      @detail="viewDetail"
      @bulk-delete="bulkDelete"
      @bulk-edit="bulkEdit"
      @edit="openEdit"
    />

    <!-- Form sửa biến thể -->
    <SuaBienThe
      v-if="isEditing"
      :variantData="selectedVariant"
      @close="isEditing = false"
      @updated="() => fetchData(idSanPham)"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'

import LocBienThe from '@/components/chitietbienthe/LocBienThe.vue'
import TableBienThe from '@/components/chitietbienthe/TableBienThe.vue'
import SuaBienThe from '@/components/chitietbienthe/SuaBienThe.vue'

const route = useRoute()
const router = useRouter()
const idSanPham = ref(route.params.id || null)
const tenSanPham = ref('Tất cả sản phẩm')

// Bộ lọc
const filters = ref({
  keyword: '',
  chatLieu: '',
  mauSac: '',
  kichCo: '',
  trangThai: '',
})

// Dữ liệu
const allData = ref([])
const currentPage = ref(1)
const perPage = 8
const totalPages = computed(() => Math.ceil(filteredData.value.length / perPage))

// Options combo box
const chatLieuOptions = ref([])
const mauSacOptions = ref([])
const kichCoOptions = ref([])

// Lọc dữ liệu
const filteredData = computed(() => {
  let data = allData.value

  // Tìm kiếm keyword trên tất cả các trường string
  if (filters.value.keyword) {
    const kw = filters.value.keyword.toLowerCase()
    data = data.filter((item) =>
      Object.values(item).some(
        (val) => val && typeof val === 'string' && val.toLowerCase().includes(kw),
      ),
    )
  }

  // Lọc theo combo box
  if (filters.value.chatLieu) data = data.filter((i) => i.ten_chat_lieu === filters.value.chatLieu)
  if (filters.value.mauSac) data = data.filter((i) => i.ten_mau_sac === filters.value.mauSac)
  if (filters.value.kichCo) data = data.filter((i) => i.ten_kich_co === filters.value.kichCo)
  if (filters.value.trangThai) {
    const status = filters.value.trangThai
    data = data.filter((i) => i.trang_thai === status)
  }

  return data
})

// Fetch dữ liệu từ server
async function fetchData(productId = null) {
  try {
    let url = ''
    if (productId) {
      url = `http://localhost:5000/api/bien-the/byProduct/${productId}`
      console.log('🚀 Fetch by product:', url)
    } else {
      url = `http://localhost:5000/api/bien-the`
      console.log('🚀 Fetch all variants:', url)
    }

    const res = await axios.get(url)

    // Chuẩn hóa trạng thái
    allData.value = res.data.map((i) => ({
      ...i,
      trang_thai: i.trang_thai === 1 ? 'Còn hàng' : 'Hết hàng',
    }))

    // Lấy options combo box
    chatLieuOptions.value = [...new Set(allData.value.map((i) => i.ten_chat_lieu).filter(Boolean))]
    mauSacOptions.value = [...new Set(allData.value.map((i) => i.ten_mau_sac).filter(Boolean))]
    kichCoOptions.value = [...new Set(allData.value.map((i) => i.ten_kich_co).filter(Boolean))]

    // Set tên sản phẩm hiển thị
    tenSanPham.value = productId ? allData.value[0]?.ten_san_pham || '' : 'Tất cả sản phẩm'

    // Reset trang hiện tại
    currentPage.value = 1
  } catch (err) {
    console.error('❌ Lỗi fetchData:', err)
  }
}

// ------------------------------
// Reset filter
// ------------------------------
async function resetFilter() {
  // Reset filter về mặc định
  filters.value = {
    keyword: '',
    chatLieu: '',
    mauSac: '',
    kichCo: '',
    trangThai: '',
  }

  // Xóa id sản phẩm hiện tại để hiển thị tất cả biến thể
  idSanPham.value = null
  tenSanPham.value = 'Tất cả sản phẩm'

  // Reset trang hiện tại
  currentPage.value = 1

  // Lấy lại tất cả dữ liệu
  await fetchData()
}

// Áp dụng filter
function applyFilters() {
  currentPage.value = 1
}

// Table actions
function viewDetail(id) {
  router.push(`/bienthe/${id}`)
}
function bulkDelete(ids) {
  alert('Bulk delete: ' + ids.join(','))
}
function bulkEdit(payload) {
  alert('Bulk edit: ' + JSON.stringify(payload))
}

// Sửa biến thể
const selectedVariant = ref(null)
const isEditing = ref(false)
const openEdit = (item) => {
  selectedVariant.value = { ...item }
  isEditing.value = true
}

// Watch param id
watch(
  () => route.params.id,
  (val) => {
    idSanPham.value = val || null
    fetchData(idSanPham.value)
  },
  { immediate: true },
)

onMounted(() => {
  fetchData(idSanPham.value)
})
</script>

<style scoped>
.bt-page {
  background-color: #f8f9fa;
  min-height: 100vh;
}
</style>
