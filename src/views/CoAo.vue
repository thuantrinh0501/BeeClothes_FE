<template>
  <div class="product-page p-3">
    <!-- Bộ lọc -->
    <LocCoAo v-model="filters" @add="openAddModal" @reset="resetFilter" />

    <!-- Bảng Cổ Áo -->
    <TableCoAo
      :coAos="filteredCoAos"
      @edit="openEditModal"
      @delete="deleteCoAo"
      @detail="openDetailModal"
    />

    <!-- Modal thêm / sửa -->
    <ThemCoAo v-if="showModal" :coAo="currentCoAo" @close="closeModal" @save="saveCoAo" />
    <ChiTietCoAo v-if="showDetail" :coAo="detailCoAo" @close="showDetail = false" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import LocCoAo from '@/components/coao/LocCoAo.vue'
import TableCoAo from '@/components/coao/TableCoAo.vue'
import ThemCoAo from '@/components/coao/ThemCoAo.vue'
import ChiTietCoAo from '@/components/coao/ChiTietCoAo.vue'

const coAos = ref([])
const showModal = ref(false)
const currentCoAo = ref(null)
const filters = ref({ tenCoAo: '', maCoAo: '', trangThai: '' })

// 🔑 Lấy token từ localStorage
const token = localStorage.getItem('token')
const axiosAuth = axios.create({
  headers: { Authorization: `Bearer ${token}` }
})

// Lấy dữ liệu Cổ Áo
const fetchCoAos = async () => {
  try {
    const res = await axiosAuth.get('http://localhost:5000/api/co-ao')
    coAos.value = res.data
  } catch (err) {
    console.error('❌ Lỗi lấy dữ liệu:', err)
  }
}
onMounted(fetchCoAos)

// Lọc Cổ Áo
const filteredCoAos = computed(() =>
  coAos.value.filter((m) => {
    const ten = m.ten_co_ao?.toLowerCase() || ''
    const ma = m.ma_co_ao?.toLowerCase() || ''
    const trangThai = m.trang_thai?.toString().toLowerCase() || ''
    const tenFilter = filters.value.tenCoAo?.toLowerCase() || ''
    const maFilter = filters.value.maCoAo?.toLowerCase() || ''
    const trangThaiFilter = filters.value.trangThai?.toLowerCase() || ''
    return (
      ten.includes(tenFilter) &&
      ma.includes(maFilter) &&
      (!trangThaiFilter || trangThai === trangThaiFilter)
    )
  }),
)

// Modal CRUD
const openAddModal = () => {
  currentCoAo.value = null
  showModal.value = true
}
const openEditModal = (coAo) => {
  currentCoAo.value = { ...coAo }
  showModal.value = true
}
const closeModal = () => {
  showModal.value = false
}
const resetFilter = () => {
  filters.value = { tenCoAo: '', maCoAo: '', trangThai: '' }
}

// Lưu Cổ Áo với token
const saveCoAo = async (data) => {
  try {
    if (!data.ten_co_ao?.trim() || !data.ma_co_ao?.trim()) {
      alert('❌ Vui lòng nhập đầy đủ Mã và Tên Cổ Áo!')
      return
    }

    const payload = { ...data, trang_thai: data.trang_thai === 'Đang sử dụng' ? 1 : 0 }

    if (data.id) await axiosAuth.put(`http://localhost:5000/api/co-ao/${data.id}`, payload)
    else await axiosAuth.post('http://localhost:5000/api/co-ao', payload)

    alert('✅ Lưu Cổ Áo thành công!')
    closeModal()
    fetchCoAos()
  } catch (err) {
    console.error('❌ Lỗi lưu Cổ Áo:', err)
  }
}

// Xóa Cổ Áo với token
const deleteCoAo = async (id) => {
  if (!confirm('Bạn có chắc muốn xóa Cổ Áo này không?')) return
  try {
    await axiosAuth.delete(`http://localhost:5000/api/co-ao/${id}`)
    alert('🗑️ Đã xóa Cổ Áo!')
    fetchCoAos()
  } catch (err) {
    console.error('❌ Lỗi xóa Cổ Áo:', err)
  }
}

// Chi tiết Cổ Áo
const showDetail = ref(false)
const detailCoAo = ref(null)

const openDetailModal = async (id) => {
  try {
    const res = await axiosAuth.get(`http://localhost:5000/api/co-ao/${id}`)
    detailCoAo.value = res.data
    showDetail.value = true
  } catch (err) {
    console.error('❌ Lỗi lấy chi tiết Cổ áo:', err)
  }
}
</script>


<style scoped>
.product-page {
  background-color: #f8f9fa;
  min-height: 100vh;
}
</style>
