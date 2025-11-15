<template>
  <div class="product-page p-3">
    <!-- Bộ lọc -->
    <LocNhaSanXuat v-model="filters" @add="openAddModal" @reset="resetFilter" />

    <!-- Bảng chất liệu -->
    <TableNhaSanXuat
      :nhaSanXuat="filteredProducers"
      @edit="openEditModal"
      @delete="deleteProducer"
      @detail="openDetailModal"
    />

    <!-- Modal thêm / sửa -->
    <ThemNhaSanXuat
      v-if="showModal"
      :producer="currentProducer"
      @close="closeModal"
      @save="saveProducer"
    />
    <ChiTietNhaSanXuat v-if="showDetail" :producer="selectedProducer" @close="closeDetailModal" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import LocNhaSanXuat from '@/components/nhasanxuat/LocNhaSanXuat.vue'
import TableNhaSanXuat from '@/components/nhasanxuat/TableNhaSanXuat.vue'
import ThemNhaSanXuat from '@/components/nhasanxuat/ThemNhaSanXuat.vue'
import ChiTietNhaSanXuat from '@/components/nhasanxuat/ChiTietNhaSanXuat.vue'

const producers = ref([])
const showModal = ref(false)
const currentProducer = ref(null)
const filters = ref({
  tenNhaSanXuat: '',
  maNhaSanXuat: '',
  trangThai: '',
})

// Lấy dữ liệu từ API
const fetchProducers = async () => {
  try {
    const res = await axios.get('http://localhost:5000/api/nha-san-xuat')
    producers.value = res.data
  } catch (err) {
    console.error('❌ Lỗi lấy dữ liệu:', err)
  }
}
onMounted(fetchProducers)

// Lọc chất liệu
const filteredProducers = computed(() => {
  return producers.value.filter((pr) => {
    const ten = pr?.ten_nha_san_xuat?.toLowerCase() || ''
    const ma = pr?.ma_nha_san_xuat?.toLowerCase() || ''
    const trangThai = pr?.trang_thai?.toString().toLowerCase() || ''

    const tenFilter = filters.value.tenNhaSanXuat?.toLowerCase() || ''
    const maFilter = filters.value.maNhaSanXuat?.toLowerCase() || ''
    const trangThaiFilter = filters.value.trangThai?.toLowerCase() || ''

    const tenNhaSanXuatMatch = ten.includes(tenFilter)
    const maNhaSanXuatMatch = ma.includes(maFilter)
    const trangThaiMatch = !trangThaiFilter || trangThai === trangThaiFilter

    return tenNhaSanXuatMatch && maNhaSanXuatMatch && trangThaiMatch
  })
})

// Mở modal thêm
const openAddModal = () => {
  currentProducer.value = null
  showModal.value = true
}

// Mở modal sửa
const openEditModal = (producer) => {
  currentProducer.value = { ...producer }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
}

const resetFilter = () => {
  filters.value = { maNhaSanXuat: '', tenNhaSanXuat: '', trangThai: '' }
}

const saveProducer = async (data) => {
  try {
    if (!data.ma_nha_san_xuat?.trim() || !data.ten_nha_san_xuat?.trim()) {
      alert('❌ Vui lòng nhập đầy đủ Mã và Tên nhà sản xuất!')
      return
    }

    const payload = {
      ...data,
      trang_thai: data.trang_thai === 'Đang sử dụng' ? 1 : 0,
    }

    if (data.id) {
      await axios.put(`http://localhost:5000/api/nha-san-xuat/${data.id}`, payload)
      alert('✅ Cập nhật nhà sản xuất thành công!')
    } else {
      await axios.post('http://localhost:5000/api/nha-san-xuat', payload)
      alert('✅ Thêm nhà sản xuất mới thành công!')
    }

    closeModal()
    fetchProducers()
  } catch (err) {
    console.error('❌ Lỗi lưu nhà sản xuất:', err)
  }
}

const deleteProducer = async (id) => {
  if (!confirm('Bạn có chắc muốn xóa  này không?')) return
  try {
    await axios.delete(`http://localhost:5000/api/nha-san-xuat/${id}`)
    alert('🗑️ Đã xóa thành công!')
    fetchProducers()
  } catch (err) {
    console.error('❌ Lỗi xóa :', err)
  }
}
const showDetail = ref(false)
const selectedProducer = ref(null)

const openDetailModal = async (id) => {
  try {
    const res = await axios.get(`http://localhost:5000/api/nha-san-xuat/${id}`)
    selectedProducer.value = res.data
    showDetail.value = true
  } catch (err) {
    console.error('❌ Lỗi lấy chi tiết danh mục:', err)
  }
}

const closeDetailModal = () => {
  showDetail.value = false
}
</script>

<style scoped>
.product-page {
  background-color: #f8f9fa;
  min-height: 100vh;
}
</style>
