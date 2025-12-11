<template>
  <div class="bt-page p-3">
    <!-- Bộ lọc -->
    <LocBienThe
      v-model="filters"
      @reset="resetFilter"
      :chatLieuOptions="chatLieuOptions"
      :mauSacOptions="mauSacOptions"
      :kichCoOptions="kichCoOptions"
    />

    <!-- Bảng danh sách -->
    <TableBienThe
      :items="pagedData"
      :current-page="currentPage"
      :total-pages="totalPages"
      :tenSanPham="tenSanPham"
      @page-change="currentPage = $event"
      @edit="openEdit"
      @update-items="handleUpdateItems"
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

// Options combo box
const chatLieuOptions = ref([])
const mauSacOptions = ref([])
const kichCoOptions = ref([])

// ------------------------------
// Computed filtered data
// ------------------------------
const filteredData = computed(() => {
  let data = [...allData.value]

  if (filters.value.keyword) {
    const kw = filters.value.keyword.toLowerCase()
    data = data.filter((item) =>
      Object.values(item).some((val) => val && String(val).toLowerCase().includes(kw)),
    )
  }
  if (filters.value.chatLieu) data = data.filter((i) => i.ten_chat_lieu === filters.value.chatLieu)
  if (filters.value.mauSac) data = data.filter((i) => i.ten_mau_sac === filters.value.mauSac)
  if (filters.value.kichCo) data = data.filter((i) => i.ten_kich_co === filters.value.kichCo)
  if (filters.value.trangThai) data = data.filter((i) => i.trang_thai === filters.value.trangThai)

  return data
})

// Paginated data
const pagedData = computed(() =>
  filteredData.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage),
)

const totalPages = computed(() => Math.ceil(filteredData.value.length / perPage))

// ------------------------------
// Fetch dữ liệu từ server
// ------------------------------
async function fetchData(productId = null) {
  try {
    const token = localStorage.getItem("token")

    const url = productId
      ? `http://localhost:5000/api/bien-the/byProduct/${productId}`
      : `http://localhost:5000/api/bien-the`

    const res = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    allData.value = res.data.map((i) => ({
      ...i,
      trang_thai: i.trang_thai === 1 || i.trang_thai === 'Còn hàng' ? 'Còn hàng' : 'Hết hàng',
    }))

    // Options
    chatLieuOptions.value = [...new Set(allData.value.map((i) => i.ten_chat_lieu).filter(Boolean))]
    mauSacOptions.value = [...new Set(allData.value.map((i) => i.ten_mau_sac).filter(Boolean))]
    kichCoOptions.value = [...new Set(allData.value.map((i) => i.ten_kich_co).filter(Boolean))]

    // Tên sản phẩm
    tenSanPham.value = productId ? allData.value[0]?.ten_san_pham || '' : 'Tất cả sản phẩm'

    currentPage.value = 1
  } catch (err) {
    console.error('❌ Lỗi fetchData:', err)
  }
}

// ------------------------------
// Reset filter
// ------------------------------
async function resetFilter() {
  filters.value = { keyword: '', chatLieu: '', mauSac: '', kichCo: '', trangThai: '' }
  idSanPham.value = null
  tenSanPham.value = 'Tất cả sản phẩm'
  currentPage.value = 1
  await fetchData()
}

// ------------------------------
// Edit variant
// ------------------------------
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

onMounted(() => fetchData(idSanPham.value))

function handleUpdateItems(payload) {
  const idx = allData.value.findIndex((i) => i.id === payload.id)
  if (idx !== -1) {
    allData.value[idx].trang_thai = payload.trang_thai
  }
}
</script>


<style scoped>
.bt-page {
  background-color: #f8f9fa;
  min-height: 100vh;
}
</style>
