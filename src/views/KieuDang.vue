<template>
  <div class="product-page p-3">
    <LocKieuDang v-model="filters" @add="openAddModal" @reset="resetFilter" />
    <TableKieuDang
      :kieuDangs="filteredKieuDangs"
      @edit="openEditModal"
      @delete="deleteKieuDang"
      @detail="openDetailModal"
    />
    <ThemKieuDang
      v-if="showModal"
      :kieuDang="currentKieuDang"
      @close="closeModal"
      @save="saveKieuDang"
    />
    <ChiTietKieuDang v-if="showDetail" :kieuDang="detailKieuDang" @close="showDetail = false" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import LocKieuDang from '@/components/kieudang/LocKieuDang.vue'
import TableKieuDang from '@/components/kieudang/TableKieuDang.vue'
import ThemKieuDang from '@/components/kieudang/ThemKieuDang.vue'
import ChiTietKieuDang from '@/components/kieudang/ChiTietKieuDang.vue'

const kieuDangs = ref([])
const showModal = ref(false)
const currentKieuDang = ref(null)
const filters = ref({ tenKieuDang: '', maKieuDang: '', trangThai: '' })

const fetchKieuDangs = async () => {
  try {
    const res = await axios.get('http://localhost:5000/api/kieu-dang')
    kieuDangs.value = res.data
  } catch (err) {
    console.error('❌ Lỗi lấy dữ liệu:', err)
  }
}
onMounted(fetchKieuDangs)

const filteredKieuDangs = computed(() =>
  kieuDangs.value.filter((m) => {
    const ten = m.ten_kieu_dang?.toLowerCase() || ''
    const ma = m.ma_kieu_dang?.toLowerCase() || ''
    const trangThai = m.trang_thai?.toString().toLowerCase() || ''
    const tenFilter = filters.value.tenKieuDang?.toLowerCase() || ''
    const maFilter = filters.value.maKieuDang?.toLowerCase() || ''
    const trangThaiFilter = filters.value.trangThai?.toLowerCase() || ''
    return (
      ten.includes(tenFilter) &&
      ma.includes(maFilter) &&
      (!trangThaiFilter || trangThai === trangThaiFilter)
    )
  }),
)

const openAddModal = () => {
  currentKieuDang.value = null
  showModal.value = true
}
const openEditModal = (kieuDang) => {
  currentKieuDang.value = { ...kieuDang }
  showModal.value = true
}
const closeModal = () => {
  showModal.value = false
}
const resetFilter = () => {
  filters.value = { tenKieuDang: '', maKieuDang: '', trangThai: '' }
}

const saveKieuDang = async (data) => {
  try {
    if (!data.ten_kieu_dang?.trim() || !data.ma_kieu_dang?.trim()) {
      alert('❌ Vui lòng nhập đầy đủ Mã và Tên Kiểu Dáng!')
      return
    }
    const payload = { ...data, trang_thai: data.trang_thai === 'Đang sử dụng' ? 1 : 0 }
    if (data.id) await axios.put(`http://localhost:5000/api/kieu-dang/${data.id}`, payload)
    else await axios.post('http://localhost:5000/api/kieu-dang', payload)
    alert('✅ Lưu Kiểu Dáng thành công!')
    closeModal()
    fetchKieuDangs()
  } catch (err) {
    console.error('❌ Lỗi lưu Kiểu Dáng:', err)
  }
}

const deleteKieuDang = async (id) => {
  if (!confirm('Bạn có chắc muốn xóa Kiểu Dáng này không?')) return
  try {
    await axios.delete(`http://localhost:5000/api/kieu-dang/${id}`)
    alert('🗑️ Đã xóa Kiểu Dáng!')
    fetchKieuDangs()
  } catch (err) {
    console.error('❌ Lỗi xóa Kiểu Dáng:', err)
  }
}
const showDetail = ref(false)
const detailKieuDang = ref(null)

const openDetailModal = async (id) => {
  try {
    const res = await axios.get(`http://localhost:5000/api/kieu-dang/${id}`)
    detailKieuDang.value = res.data
    showDetail.value = true
  } catch (err) {
    console.error('❌ Lỗi lấy chi tiết kiểu dáng:', err)
  }
}
</script>

<style scoped>
.product-page {
  background-color: #f8f9fa;
  min-height: 100vh;
}
</style>
