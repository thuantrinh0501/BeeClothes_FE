<template>
  <div class="hoa-don-page p-3">
    <!-- Bộ lọc -->
    <LocHoaDon
      :filters="filters"
      @update:filters="handleFiltersUpdate"
      @filter="debouncedFetchHoaDon"
      @export="exportExcel"
      @add="openAddModal"
      @open-import="openImportModal"
    />

    <!-- Bảng hóa đơn -->
    <TableHoaDon
      :hoa-dons="hoaDons"
      :total-pages="totalPages"
      :total-elements="totalElements"
      :current-page="currentPage"
      :page-size="pageSize"
      @update:current-page="currentPage = $event"
      @update:page-size="pageSize = $event"
      @update:tab="handleTabChange"
      @toggle-chi-tiet="handleToggleChiTiet"
      @update-items="handleUpdateItems"
    />

    <!-- Modal thêm -->
    <ThemHoaDon
      v-if="showAddModal"
      :key="showAddModal ? `add-${Date.now()}` : ''"
      :hoa-don="currentHoaDon"
      @close="closeAddModal"
      @save="onSaveHoaDon"
    />

    <!-- Import Excel -->
    <ImportExcelModal v-if="showImportModal" @close="closeImportModal" @import="importExcel" />
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue'
import axios from 'axios'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import LocHoaDon from '@/components/hoadon/LocHoaDon.vue'
import TableHoaDon from '@/components/hoadon/TableHoaDon.vue'
import ThemHoaDon from '@/components/hoadon/ThemHoaDon.vue'
import ImportExcelModal from '@/components/hoadon/ImportExcelModal.vue'

const route = useRoute()
const router = useRouter()
const toast = useToast()

// ================== TOKEN ==================
const token = localStorage.getItem('token')

// ================== STATE ==================
const totalPages = ref(1)
const totalElements = ref(0)
const hoaDons = ref([])
const showAddModal = ref(false)
const showImportModal = ref(false)
const currentHoaDon = ref(null)
const filters = ref({
  keyword: '',
  loaiHoaDon: '',
  ngayTao: '',
  trangThai: '',
})
const currentPage = ref(1)
const pageSize = ref(10)
const currentTab = ref('all')
const isMounted = ref(true)

// ================== TAB CHANGE ==================
const handleTabChange = (tab) => {
  currentTab.value = tab
  currentPage.value = 1
  fetchHoaDon()
}

// ================== FETCH HÓA ĐƠN ==================
const fetchHoaDon = async () => {
  if (!isMounted.value) return
  try {
    const params = {
      ...filters.value,
      page: currentPage.value - 1,
      size: pageSize.value,
      tab: currentTab.value,
    }
    if (!params.trangThai) delete params.trangThai
    else params.trangThai = params.trangThai === 'true' ? 1 : 0

    const res = await axios.get('http://localhost:5000/api/hoa-don', {
      params,
      headers: { Authorization: `Bearer ${token}` },
    })
    if (isMounted.value) {
      hoaDons.value = res.data.content.map((hd) => ({
        ...hd,
        chi_tiet_active: hd.chi_tiet_active ?? false,
      }))
      totalPages.value = res.data.totalPages
      totalElements.value = res.data.totalElements
    }
  } catch (err) {
    console.error('Lỗi:', err)
    hoaDons.value = []
    toast.error('Không thể tải danh sách hóa đơn!')
  }
}

// ================== WATCH ==================
watch(
  [currentPage, pageSize, currentTab, filters],
  () => {
    if (route.name === 'Quản Lý Hóa Đơn') fetchHoaDon()
  },
  { deep: true },
)

// ================== FETCH THEO ID ==================
const fetchHoaDonById = async (id) => {
  if (!isMounted.value) return
  try {
    const res = await axios.get(`http://localhost:5000/api/hoa-don/chi-tiet/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (isMounted.value) {
      currentHoaDon.value = res.data.hoaDon || null
      currentHoaDon.value.hoaDonChiTietList = res.data.hoaDonChiTietList || []
    }
  } catch (err) {
    currentHoaDon.value = null
    toast.error('Không thể tải hóa đơn!')
  }
}

// ================== TOGGLE CHI TIẾT ==================
const handleToggleChiTiet = async (hoaDon) => {
  try {
    await axios.post(
      `http://localhost:5000/api/hoa-don/chi-tiet/toggle/${hoaDon.id}`,
      {},
      { headers: { Authorization: `Bearer ${token}` } },
    )
    hoaDon.chi_tiet_active = !hoaDon.chi_tiet_active
    toast.success('Cập nhật trạng thái chi tiết thành công!')
  } catch (err) {
    toast.error('Lỗi cập nhật!')
  }
}

// ================== MODAL ==================
const openAddModal = () => {
  currentHoaDon.value = null
  showAddModal.value = true
  router.push({ name: 'Thêm Hóa Đơn' })
}
const closeAddModal = () => {
  showAddModal.value = false
  currentHoaDon.value = null
  router.push({ name: 'Quản Lý Hóa Đơn' })
}
const openEditModal = (hoaDon) => {
  router.push({
    name: 'Chỉnh Sửa Hóa Đơn',
    params: { id: hoaDon.id },
  })
}

// ================== SAVE ==================
const onSaveHoaDon = async (hoaDon) => {
  try {
    const payload = {
      ...hoaDon,
      id_khach_hang: hoaDon.id_khach_hang || 1,
      id_nhan_vien: 1,
      tong_tien: 100000,
      nguoi_tao_hoa_don: 'Admin',
    }
    const res = await axios.post('http://localhost:5000/api/hoa-don', payload, {
      headers: { Authorization: `Bearer ${token}` },
    })
    hoaDons.value.unshift(res.data)
    toast.success('Thêm hóa đơn thành công!')
    closeAddModal()
  } catch (err) {
    toast.error('Không thể thêm hóa đơn!')
  }
}

// ================== IMPORT / EXPORT ==================
const openImportModal = () => (showImportModal.value = true)
const closeImportModal = () => (showImportModal.value = false)
const importExcel = async (file) => {
  try {
    const formData = new FormData()
    formData.append('file', file)
    await axios.post('http://localhost:5000/api/hoa-don/import-excel', formData, {
      headers: { Authorization: `Bearer ${token}` },
    })
    toast.success('Nhập Excel thành công!')
    closeImportModal()
    fetchHoaDon()
  } catch (err) {
    toast.error('Không thể nhập Excel!')
  }
}
const exportExcel = async () => {
  try {
    const res = await axios.get('http://localhost:5000/api/hoa-don/export-excel', {
      responseType: 'blob',
      headers: { Authorization: `Bearer ${token}` },
    })
    const url = window.URL.createObjectURL(new Blob([res.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'hoa_don_export.xlsx')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    toast.success('Xuất Excel thành công!')
  } catch (err) {
    toast.error('Không thể xuất Excel!')
  }
}

// ================== FILTER & DEBOUNCE ==================
const handleFiltersUpdate = (newFilters) => {
  Object.assign(filters.value, newFilters)
  currentPage.value = 1
}
const debounce = (func, delay) => {
  let t
  return (...args) => {
    clearTimeout(t)
    t = setTimeout(() => func.apply(this, args), delay)
  }
}
const debouncedFetchHoaDon = debounce(fetchHoaDon, 300)

// ================== ROUTE WATCH ==================
watch(
  () => route.name,
  async (name) => {
    if (!isMounted.value) return
    showAddModal.value = name === 'Thêm Hóa Đơn'
    if (name === 'Chỉnh Sửa Hóa Đơn' && route.params.id) {
      await fetchHoaDonById(route.params.id)
    }
  },
  { immediate: true },
)

// ================== MOUNT ==================
onMounted(() => {
  if (route.name === 'Quản Lý Hóa Đơn') {
    fetchHoaDon()
  }

  const handleFocus = () => {
    if (route.query.refresh) {
      fetchHoaDon()
      router.replace({ query: {} })
    }
  }
  window.addEventListener('focus', handleFocus)
  onUnmounted(() => window.removeEventListener('focus', handleFocus))
})

onUnmounted(() => {
  isMounted.value = false
})

function handleUpdateItems(payload) {
  // payload = { id, trang_thai }
  const idx = allData.value.findIndex((i) => i.id === payload.id)
  if (idx !== -1) {
    allData.value[idx].trang_thai = payload.trang_thai
  }
}
</script>


<style scoped>
.hoa-don-page {
  background-color: #f8f9fa;
  min-height: 100vh;
}
</style>
