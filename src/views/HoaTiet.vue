<template>
  <div class="product-page p-3">
    <LocHoaTiet v-model="filters" @add="openAddModal" @reset="resetFilter" />
    <TableHoaTiet
      :hoaTiets="filteredHoaTiets"
      @edit="openEditModal"
      @delete="deleteHoaTiet"
      @detail="openDetailModal"
    />
    <ThemHoaTiet
      v-if="showModal"
      :hoaTiet="currentHoaTiet"
      @close="closeModal"
      @save="saveHoaTiet"
    />
    <ChiTietHoaTiet v-if="showDetail" :hoaTiet="detailHoaTiet" @close="showDetail = false" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import LocHoaTiet from '@/components/hoatiet/LocHoaTiet.vue'
import TableHoaTiet from '@/components/hoatiet/TableHoaTiet.vue'
import ThemHoaTiet from '@/components/hoatiet/ThemHoaTiet.vue'
import ChiTietHoaTiet from '@/components/hoatiet/ChiTietHoaTiet.vue'

const hoaTiets = ref([])
const showModal = ref(false)
const currentHoaTiet = ref(null)
const filters = ref({ tenHoaTiet: '', maHoaTiet: '', trangThai: '' })

const fetchHoaTiets = async () => {
  try {
    const res = await axios.get('http://localhost:5000/api/hoa-tiet')
    hoaTiets.value = res.data
  } catch (err) {
    console.error('❌ Lỗi lấy dữ liệu:', err)
  }
}
onMounted(fetchHoaTiets)

const filteredHoaTiets = computed(() =>
  hoaTiets.value.filter((m) => {
    const ten = m.ten_hoa_tiet?.toLowerCase() || ''
    const ma = m.ma_hoa_tiet?.toLowerCase() || ''
    const trangThai = m.trang_thai?.toString().toLowerCase() || ''
    const tenFilter = filters.value.tenHoaTiet?.toLowerCase() || ''
    const maFilter = filters.value.maHoaTiet?.toLowerCase() || ''
    const trangThaiFilter = filters.value.trangThai?.toLowerCase() || ''
    return (
      ten.includes(tenFilter) &&
      ma.includes(maFilter) &&
      (!trangThaiFilter || trangThai === trangThaiFilter)
    )
  }),
)

const openAddModal = () => {
  currentHoaTiet.value = null
  showModal.value = true
}
const openEditModal = (hoaTiet) => {
  currentHoaTiet.value = { ...hoaTiet }
  showModal.value = true
}
const closeModal = () => {
  showModal.value = false
}
const resetFilter = () => {
  filters.value = { tenHoaTiet: '', maHoaTiet: '', trangThai: '' }
}

const saveHoaTiet = async (data) => {
  try {
    if (!data.ten_hoa_tiet?.trim() || !data.ma_hoa_tiet?.trim()) {
      alert('❌ Vui lòng nhập đầy đủ Mã và Tên Họa Tiết!')
      return
    }
    const payload = { ...data, trang_thai: data.trang_thai === 'Đang sử dụng' ? 1 : 0 }
    if (data.id) await axios.put(`http://localhost:5000/api/hoa-tiet/${data.id}`, payload)
    else await axios.post('http://localhost:5000/api/hoa-tiet', payload)
    alert('✅ Lưu Họa Tiết thành công!')
    closeModal()
    fetchHoaTiets()
  } catch (err) {
    console.error('❌ Lỗi lưu Họa Tiết:', err)
  }
}

const deleteHoaTiet = async (id) => {
  if (!confirm('Bạn có chắc muốn xóa Họa Tiết này không?')) return
  try {
    await axios.delete(`http://localhost:5000/api/hoa-tiet/${id}`)
    alert('🗑️ Đã xóa Họa Tiết!')
    fetchHoaTiets()
  } catch (err) {
    console.error('❌ Lỗi xóa Họa Tiết:', err)
  }
}
const showDetail = ref(false)
const detailHoaTiet = ref(null)

const openDetailModal = async (id) => {
  try {
    const res = await axios.get(`http://localhost:5000/api/hoa-tiet/${id}`)
    detailHoaTiet.value = res.data
    showDetail.value = true
  } catch (err) {
    console.error('❌ Lỗi lấy chi tiết họa tiết:', err)
  }
}
</script>

<style scoped>
.product-page {
  background-color: #f8f9fa;
  min-height: 100vh;
}
</style>
