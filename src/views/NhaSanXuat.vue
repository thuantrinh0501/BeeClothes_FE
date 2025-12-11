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
import { useToast } from 'vue-toastification'

import LocNhaSanXuat from '@/components/nhasanxuat/LocNhaSanXuat.vue'
import TableNhaSanXuat from '@/components/nhasanxuat/TableNhaSanXuat.vue'
import ThemNhaSanXuat from '@/components/nhasanxuat/ThemNhaSanXuat.vue'
import ChiTietNhaSanXuat from '@/components/nhasanxuat/ChiTietNhaSanXuat.vue'

const toast = useToast()

// ──────────────────────────────
// DỮ LIỆU CHÍNH
// ──────────────────────────────
const producers = ref([])
const showModal = ref(false)          // Modal thêm/sửa
const currentProducer = ref(null)     // Dữ liệu đang chỉnh sửa

const showDetail = ref(false)         // Modal chi tiết
const selectedProducer = ref(null)    // Chi tiết nhà sản xuất

const filters = ref({
  tenNhaSanXuat: '',
  maNhaSanXuat: '',
  trangThai: '' // '1' = Đang sử dụng, '0' = Ngừng sử dụng
})

// ──────────────────────────────
// LẤY DANH SÁCH NHÀ SẢN XUẤT – CÓ TOKEN + TOAST ĐẸP
// ──────────────────────────────
const fetchProducers = async () => {
  const token = localStorage.getItem('token')
  if (!token) {
    toast.error('Phiên đăng nhập hết hạn! Vui lòng đăng nhập lại.')
    return
  }

  try {
    const { data } = await axios.get('http://localhost:8080/api/nha-san-xuat', {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 10000
    })

    producers.value = (data || []).map(item => ({
      ...item,
      trang_thai_text: item.trang_thai === 1 || item.trang_thai === '1' ? 'Đang sử dụng' : 'Ngừng sử dụng'
    }))

    toast.success(`Đã tải ${producers.value.length} nhà sản xuất thành công!`)
  } catch (err) {
    const msg = err.response?.data?.message || 'Lỗi tải danh sách nhà sản xuất!'
    toast.error(msg)
    console.error('Lỗi fetch nhà sản xuất:', err)
  }
}

onMounted(fetchProducers)

// ──────────────────────────────
// LỌC DỮ LIỆU
// ──────────────────────────────
const filteredProducers = computed(() => {
  return producers.value.filter(item => {
    const ten = (item.ten_nha_san_xuat || '').toLowerCase()
    const ma = (item.ma_nha_san_xuat || '').toLowerCase()
    const tt = item.trang_thai === 1 || item.trang_thai === '1' ? '1' : '0'

    const fTen = (filters.value.tenNhaSanXuat || '').toLowerCase()
    const fMa = (filters.value.maNhaSanXuat || '').toLowerCase()
    const fTT = filters.value.trangThai

    return (
      ten.includes(fTen) &&
      ma.includes(fMa) &&
      (!fTT || tt === fTT)
    )
  })
})

// ──────────────────────────────
// MODAL THÊM / SỬA
// ──────────────────────────────
const openAddModal = () => {
  currentProducer.value = null
  showModal.value = true
}

const openEditModal = (producer) => {
  currentProducer.value = { ...producer }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  currentProducer.value = null
}

// ──────────────────────────────
// LƯU NHÀ SẢN XUẤT (THÊM + SỬA)
// ──────────────────────────────
const saveProducer = async (formData) => {
  const token = localStorage.getItem('token')
  if (!token) {
    toast.error('Phiên đăng nhập hết hạn!')
    return false
  }

  // Validate
  if (!formData.ma_nha_san_xuat?.trim()) {
    toast.warning('Vui lòng nhập Mã nhà sản xuất!')
    return false
  }
  if (!formData.ten_nha_san_xuat?.trim()) {
    toast.warning('Vui lòng nhập Tên nhà sản xuất!')
    return false
  }

  const payload = {
    ma_nha_san_xuat: formData.ma_nha_san_xuat.trim(),
    ten_nha_san_xuat: formData.ten_nha_san_xuat.trim(),
    trang_thai: formData.trang_thai === 'Đang sử dụng' ? 1 : 0
  }

  try {
    if (formData.id) {
      // Cập nhật
      await axios.put(`http://localhost:8080/api/nha-san-xuat/${formData.id}`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success(`Cập nhật nhà sản xuất "${payload.ten_nha_san_xuat}" thành công!`)
    } else {
      // Thêm mới
      await axios.post('http://localhost:8080/api/nha-san-xuat', payload, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success(`Thêm nhà sản xuất "${payload.ten_nha_san_xuat}" thành công!`)
    }

    closeModal()
    await fetchProducers()
    return true
  } catch (err) {
    const msg = err.response?.data?.message || 'Lưu nhà sản xuất thất bại!'
    toast.error(msg)
    console.error('Lỗi lưu nhà sản xuất:', err)
    return false
  }
}

// ──────────────────────────────
// XÓA NHÀ SẢN XUẤT – TOAST XÁC NHẬN SIÊU ĐẸP
// ──────────────────────────────
const deleteProducer = async (id) => {
  const producer = producers.value.find(p => p.id === id)
  if (!producer) return

  toast.warning({
    timeout: 0,
    closeOnClick: false,
    draggable: false,
    title: 'Xác nhận xóa nhà sản xuất',
    body: `Xóa nhà sản xuất <strong>${producer.ten_nha_san_xuat}</strong> (Mã: ${producer.ma_nha_san_xuat})?<br><small>Dữ liệu sẽ bị xóa vĩnh viễn!</small>`,
    buttons: [
      { text: 'Hủy', class: 'btn btn-secondary me-2', action: (t) => t.goAway(0) },
      {
        text: 'Xóa ngay',
        class: 'btn btn-danger',
        action: async () => {
          try {
            const token = localStorage.getItem('token')
            await axios.delete(`http://localhost:8080/api/nha-san-xuat/${id}`, {
              headers: { Authorization: `Bearer ${token}` }
            })
            await fetchProducers()
            toast.success('Đã xóa nhà sản xuất thành công!')
          } catch (err) {
            toast.error('Xóa nhà sản xuất thất bại!')
            console.error('Lỗi xóa:', err)
          }
        }
      }
    ]
  }, { timeout: false })
}

// ──────────────────────────────
// XEM CHI TIẾT NHÀ SẢN XUẤT
// ──────────────────────────────
const openDetailModal = async (id) => {
  const token = localStorage.getItem('token')
  if (!token) {
    toast.error('Phiên đăng nhập hết hạn!')
    return
  }

  try {
    const { data } = await axios.get(`http://localhost:8080/api/nha-san-xuat/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    })

    selectedProducer.value = {
      ...data,
      trang_thai_text: data.trang_thai === 1 ? 'Đang sử dụng' : 'Ngừng sử dụng'
    }
    showDetail.value = true
    toast.info(`Đang xem chi tiết: ${data.ten_nha_san_xuat}`)
  } catch (err) {
    toast.error('Lỗi tải chi tiết nhà sản xuất!')
    console.error('Lỗi chi tiết nhà sản xuất:', err)
  }
}

const closeDetailModal = () => {
  showDetail.value = false
  selectedProducer.value = null
}

// ──────────────────────────────
// RESET BỘ LỌC
// ──────────────────────────────
const resetFilter = () => {
  filters.value = { maNhaSanXuat: '', tenNhaSanXuat: '', trangThai: '' }
  toast.info('Đã đặt lại bộ lọc nhà sản xuất')
}

// Expose cho component con
defineExpose({
  fetchProducers,
  openAddModal,
  openEditModal,
  deleteProducer,
  openDetailModal
})
</script>

<style scoped>
.product-page {
  background-color: #f8f9fa;
  min-height: 100vh;
}
</style>
