<template>
  <div class="product-page p-3">
    <!-- Bộ lọc -->
    <LocMauSac v-model="filters" @add="openAddModal" @reset="resetFilter" />

    <!-- Bảng Màu Sắc -->
    <TableMauSac
      :mauSacs="filteredMauSacs"
      @edit="openEditModal"
      @delete="deleteMauSac"
      @detail="openDetailModal"
    />

    <!-- Modal thêm / sửa -->
    <ThemMauSac v-if="showModal" :mauSac="currentMauSac" @close="closeModal" @save="saveMauSac" />
    <ChiTietMauSac v-if="showDetail" :mauSac="detailMauSac" @close="showDetail = false" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import LocMauSac from '@/components/mausac/LocMauSac.vue'
import TableMauSac from '@/components/mausac/TableMauSac.vue'
import ThemMauSac from '@/components/mausac/ThemMauSac.vue'
import ChiTietMauSac from '@/components/mausac/ChiTietMauSac.vue'

const mauSacs = ref([])
const showModal = ref(false)
const currentMauSac = ref(null)
const filters = ref({ tenMauSac: '', maMauSac: '', trangThai: '' })

// 🔑 Lấy token từ localStorage
const token = localStorage.getItem('token')
const axiosAuth = axios.create({
  headers: { Authorization: `Bearer ${token}` }
})

// Lấy danh sách Màu Sắc
const fetchMauSacs = async () => {
  try {
    const res = await axiosAuth.get('http://localhost:5000/api/mau-sac')
    mauSacs.value = res.data
  } catch (err) {
    console.error('❌ Lỗi lấy dữ liệu:', err)
  }
}
onMounted(fetchMauSacs)

// Lọc Màu Sắc
const filteredMauSacs = computed(() =>
  mauSacs.value.filter((m) => {
    const ten = m.ten_mau_sac?.toLowerCase() || ''
    const ma = m.ma_mau_sac?.toLowerCase() || ''
    const trangThai = m.trang_thai?.toString().toLowerCase() || ''
    const tenFilter = filters.value.tenMauSac?.toLowerCase() || ''
    const maFilter = filters.value.maMauSac?.toLowerCase() || ''
    const trangThaiFilter = filters.value.trangThai?.toLowerCase() || ''
    return (
      ten.includes(tenFilter) &&
      ma.includes(maFilter) &&
      (!trangThaiFilter || trangThai === trangThaiFilter)
    )
  }),
)

// Modal thêm / sửa
const openAddModal = () => {
  currentMauSac.value = null
  showModal.value = true
}
const openEditModal = (mauSac) => {
  currentMauSac.value = { ...mauSac }
  showModal.value = true
}
const closeModal = () => {
  showModal.value = false
}
const resetFilter = () => {
  filters.value = { tenMauSac: '', maMauSac: '', trangThai: '' }
}

// Lưu Màu Sắc
const saveMauSac = async (data) => {
  try {
    if (!data.ten_mau_sac?.trim() || !data.ma_mau_sac?.trim()) {
      alert('❌ Vui lòng nhập đầy đủ Mã và Tên Màu Sắc!')
      return
    }
    const payload = { ...data, trang_thai: data.trang_thai === 'Đang sử dụng' ? 1 : 0 }
    if (data.id) await axiosAuth.put(`http://localhost:5000/api/mau-sac/${data.id}`, payload)
    else await axiosAuth.post('http://localhost:5000/api/mau-sac', payload)
    alert('✅ Lưu Màu Sắc thành công!')
    closeModal()
    fetchMauSacs()
  } catch (err) {
    console.error('❌ Lỗi lưu Màu Sắc:', err)
  }
}

// Xóa Màu Sắc
const deleteMauSac = async (id) => {
  if (!confirm('Bạn có chắc muốn xóa Màu Sắc này không?')) return
  try {
    await axiosAuth.delete(`http://localhost:5000/api/mau-sac/${id}`)
    alert('🗑️ Đã xóa Màu Sắc!')
    fetchMauSacs()
  } catch (err) {
    console.error('❌ Lỗi xóa Màu Sắc:', err)
  }
}

// Chi tiết Màu Sắc
const showDetail = ref(false)
const detailMauSac = ref(null)
const openDetailModal = async (id) => {
  try {
    const res = await axiosAuth.get(`http://localhost:5000/api/mau-sac/${id}`)
    detailMauSac.value = res.data
    showDetail.value = true
  } catch (err) {
    console.error('❌ Lỗi lấy chi tiết màu sắc:', err)
  }
}
</script>


<style scoped>
.product-page {
  background-color: #f8f9fa;
  min-height: 100vh;
}
</style>
