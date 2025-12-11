<template>
  <div class="product-page p-3">
    <!-- Bộ lọc -->
    <LocTayAo v-model="filters" @add="openAddModal" @reset="resetFilter" />

    <!-- Bảng Tay Áo -->
    <TableTayAo
      :tayAos="filteredTayAos"
      @edit="openEditModal"
      @delete="deleteTayAo"
      @detail="openDetailModal"
    />

    <!-- Modal thêm / sửa -->
    <ThemTayAo v-if="showModal" :tayAo="currentTayAo" @close="closeModal" @save="saveTayAo" />
    <ChiTietTayAo v-if="showDetail" :tayAo="detailTayAo" @close="showDetail = false" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import LocTayAo from '@/components/tayao/LocTayAo.vue'
import TableTayAo from '@/components/tayao/TableTayAo.vue'
import ThemTayAo from '@/components/tayao/ThemTayAo.vue'
import ChiTietTayAo from '@/components/tayao/ChiTietTayAo.vue'

const tayAos = ref([])
const showModal = ref(false)
const currentTayAo = ref(null)
const filters = ref({ tenTayAo: '', maTayAo: '', trangThai: '' })

// 🔑 Lấy token từ localStorage
const token = localStorage.getItem('token')
const axiosAuth = axios.create({
  headers: { Authorization: `Bearer ${token}` }
})

// Lấy dữ liệu Tay Áo
const fetchTayAos = async () => {
  try {
    const res = await axiosAuth.get('http://localhost:5000/api/tay-ao')
    tayAos.value = res.data
  } catch (err) {
    console.error('❌ Lỗi lấy dữ liệu:', err)
  }
}
onMounted(fetchTayAos)

// Lọc Tay Áo
const filteredTayAos = computed(() =>
  tayAos.value.filter((m) => {
    const ten = m.ten_tay_ao?.toLowerCase() || ''
    const ma = m.ma_tay_ao?.toLowerCase() || ''
    const trangThai = m.trang_thai?.toString().toLowerCase() || ''
    const tenFilter = filters.value.tenTayAo?.toLowerCase() || ''
    const maFilter = filters.value.maTayAo?.toLowerCase() || ''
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
  currentTayAo.value = null
  showModal.value = true
}
const openEditModal = (tayAo) => {
  currentTayAo.value = { ...tayAo }
  showModal.value = true
}
const closeModal = () => {
  showModal.value = false
}
const resetFilter = () => {
  filters.value = { tenTayAo: '', maTayAo: '', trangThai: '' }
}

// Lưu Tay Áo với token
const saveTayAo = async (data) => {
  try {
    if (!data.ten_tay_ao?.trim() || !data.ma_tay_ao?.trim()) {
      alert('❌ Vui lòng nhập đầy đủ Mã và Tên Tay Áo!')
      return
    }
    const payload = { ...data, trang_thai: data.trang_thai === 'Đang sử dụng' ? 1 : 0 }
    if (data.id) await axiosAuth.put(`http://localhost:5000/api/tay-ao/${data.id}`, payload)
    else await axiosAuth.post('http://localhost:5000/api/tay-ao', payload)
    alert('✅ Lưu Tay Áo thành công!')
    closeModal()
    fetchTayAos()
  } catch (err) {
    console.error('❌ Lỗi lưu Tay Áo:', err)
  }
}

// Xóa Tay Áo với token
const deleteTayAo = async (id) => {
  if (!confirm('Bạn có chắc muốn xóa Tay Áo này không?')) return
  try {
    await axiosAuth.delete(`http://localhost:5000/api/tay-ao/${id}`)
    alert('🗑️ Đã xóa Tay Áo thành công!')
    fetchTayAos()
  } catch (err) {
    console.error('❌ Lỗi xóa Tay Áo:', err)
  }
}

// Chi tiết Tay Áo
const showDetail = ref(false)
const detailTayAo = ref(null)

const openDetailModal = async (id) => {
  try {
    const res = await axiosAuth.get(`http://localhost:5000/api/tay-ao/${id}`)
    detailTayAo.value = res.data
    showDetail.value = true
  } catch (err) {
    console.error('❌ Lỗi lấy chi tiết tay áo:', err)
  }
}
</script>


<style scoped>
.product-page {
  background-color: #f8f9fa;
  min-height: 100vh;
}
</style>
