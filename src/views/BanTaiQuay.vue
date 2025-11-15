<template>
  <div class="container-fluid py-3">
    <h4 class="mb-3 fw-bold"><i class="fas fa-shopping-cart me-2"></i>Bán hàng tại quầy</h4>

    <!-- Loại hóa đơn -->
    <div class="mb-3">
      <label class="form-label fw-bold me-2">Loại hóa đơn:</label>
      <div class="form-check form-check-inline">
        <input
          class="form-check-input"
          type="radio"
          id="taiquay"
          value="Tại quầy"
          v-model="selectedLoaiHoaDon"
        />
        <label class="form-check-label" for="taiquay">Tại quầy</label>
      </div>
      <div class="form-check form-check-inline">
        <input
          class="form-check-input"
          type="radio"
          id="online"
          value="ONLINE"
          v-model="selectedLoaiHoaDon"
        />
        <label class="form-check-label" for="online">Online</label>
      </div>
    </div>

    <!-- Tạo hóa đơn mới -->
    <button class="btn btn-warning mb-2" @click="createInvoice" :disabled="draftCount >= MAX_DRAFT">
      Tạo hóa đơn mới
    </button>
    <span v-if="draftCount >= MAX_DRAFT" class="text-danger ms-2">
      Bạn đã tạo tối đa {{ MAX_DRAFT }} hóa đơn DRAFT!
    </span>

    <!-- Danh sách hóa đơn DRAFT -->
    <div v-if="draftInvoices.length" class="mb-3">
      <span
        v-for="inv in draftInvoices"
        :key="inv.ma_hoa_don"
        class="badge me-2 p-2"
        :class="{
          'bg-warning text-dark': currentInvoice?.ma_hoa_don === inv.ma_hoa_don,
          'bg-secondary text-white': currentInvoice?.ma_hoa_don !== inv.ma_hoa_don,
        }"
        style="cursor: pointer"
      >
        <span @click="selectInvoice(inv)">
          {{ inv.ma_hoa_don }} ({{ inv.trang_thai ? 'Hoàn thành' : 'Chờ' }}) -
          {{ inv.loai_hoa_don }}
        </span>
        <span
          class="ms-1 text-danger fw-bold"
          @click.stop="deleteDraft(inv)"
          style="cursor: pointer"
          >×</span
        >
      </span>
    </div>

    <!-- Khi có hóa đơn -->
    <div v-if="currentInvoice">
      <div class="row">
        <!-- Cột trái: chọn sản phẩm -->
        <div class="col-md-8">
          <ChonSanPham @add-to-cart="addToCart" />
        </div>

        <!-- Cột phải: thông tin hóa đơn, giỏ hàng, thanh toán -->
        <div class="col-md-4">
          <div class="card shadow-sm mb-3">
            <div class="card-body">
              <!-- Nhân viên -->
              <div class="mb-3">
                <label class="form-label fw-bold">Người tạo hóa đơn:</label>
                <select v-model="selectedNhanVien" class="form-select">
                  <option value="">-- Chọn nhân viên --</option>
                  <option v-for="nv in nhanVienList" :key="nv.id" :value="nv">
                    {{ nv.ma_nhan_vien }} - {{ nv.ten_nhan_vien }}
                  </option>
                </select>
              </div>

              <!-- Khách hàng & voucher -->
              <ChonKhachHang v-model="selectedCustomer" />
              <ChonPhieuGiamGia v-model="selectedVoucher" />
            </div>
          </div>

          <!-- Giỏ hàng -->
          <GioHang :items="cart" @remove-item="removeFromCart" @update-quantity="updateQuantity" />

          <!-- Thanh toán -->
          <ThanhToan
            :cart="cart"
            :voucher="selectedVoucher"
            :customer="selectedCustomer"
            :loaiHoaDon="selectedLoaiHoaDon"
            @submit="handleThanhToan"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import axios from 'axios'
import Swal from 'sweetalert2'
import { useToast } from 'vue-toastification'

import ChonSanPham from '@/components/pos/ChonSanPham.vue'
import GioHang from '@/components/pos/GioHang.vue'
import ChonKhachHang from '@/components/pos/ChonKhachHang.vue'
import ChonPhieuGiamGia from '@/components/pos/ChonPhieuGiamGia.vue'
import ThanhToan from '@/components/pos/ThanhToan.vue'

const toast = useToast()

const MAX_DRAFT = 5
const cart = ref([])
const selectedCustomer = ref(null)
const selectedVoucher = ref(null)
const selectedNhanVien = ref(null)
const nhanVienList = ref([])
const currentInvoice = ref(null)
const draftInvoices = ref([])
const selectedLoaiHoaDon = ref('Tại quầy')
const khachLe = ref(null)

onMounted(async () => {
  try {
    const resNV = await axios.get('http://localhost:8080/api/nhan-vien')
    nhanVienList.value = resNV.data.data
  } catch (err) {
    toast.error('Lỗi tải danh sách nhân viên!')
    console.error(err)
  }

  try {
    const resKL = await axios.get('http://localhost:8080/api/khach-hang/khach-le')
    khachLe.value = resKL.data
  } catch (err) {
    console.error(err)
  }
})

const draftCount = computed(() => draftInvoices.value.length)

function getCustomerId(customer) {
  if (!customer) return khachLe.value?.id || null
  return customer.ten_khach_hang === 'Khách lẻ' ? khachLe.value?.id : customer.id
}
function getVoucherId(voucher) {
  return voucher?.id || voucher?.idPhieuGiamGia || null
}

function createInvoice() {
  if (draftCount.value >= MAX_DRAFT) return toast.warning('Bạn đã đạt giới hạn tạo hóa đơn!')

  const newInvoice = {
    id: null,
    ma_hoa_don: 'HD' + Date.now(),
    loai_hoa_don: selectedLoaiHoaDon.value,
    trang_thai: false,
    tong_tien: 0,
    tong_tien_sau_giam: 0,
    ngay_tao_hoa_don: new Date().toISOString().split('T')[0],
    id_khach_hang: null,
    id_phieu_giam_gia: null,
    id_nhan_vien: selectedNhanVien.value?.id || null,
    items: [],
  }

  currentInvoice.value = newInvoice
  draftInvoices.value.push(newInvoice)
  cart.value = []
  selectedCustomer.value = null
  selectedVoucher.value = null
}

function selectInvoice(inv) {
  if (currentInvoice.value) {
    currentInvoice.value.items = [...cart.value]
    currentInvoice.value.id_khach_hang = getCustomerId(selectedCustomer.value)
    currentInvoice.value.id_phieu_giam_gia = getVoucherId(selectedVoucher.value)
    currentInvoice.value.id_nhan_vien = selectedNhanVien.value?.id || null
  }
  currentInvoice.value = inv
  cart.value = inv.items ? [...inv.items] : []
  selectedCustomer.value = inv.id_khach_hang || null
  selectedVoucher.value = inv.id_phieu_giam_gia || null
  selectedNhanVien.value = inv.id_nhan_vien || null
}

async function deleteDraft(inv) {
  const result = await Swal.fire({
    title: `Xóa hóa đơn ${inv.ma_hoa_don}?`,
    text: 'Bạn sẽ không thể hoàn tác!',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Xóa',
    cancelButtonText: 'Hủy',
  })
  if (!result.isConfirmed) return
  draftInvoices.value = draftInvoices.value.filter((i) => i.ma_hoa_don !== inv.ma_hoa_don)
  if (currentInvoice.value?.ma_hoa_don === inv.ma_hoa_don) {
    currentInvoice.value = draftInvoices.value[0] || null
    cart.value = currentInvoice.value?.items ? [...currentInvoice.value.items] : []
  }
}

function addToCart(product) {
  const existing = cart.value.find((i) => i.id === product.id)
  if (existing) existing.so_luong += 1
  else cart.value.push({ ...product, so_luong: 1 })
  if (currentInvoice.value) currentInvoice.value.items = [...cart.value]
}
function removeFromCart(index) {
  cart.value.splice(index, 1)
  if (currentInvoice.value) currentInvoice.value.items = [...cart.value]
}
function updateQuantity(index, newQty) {
  if (newQty < 1) newQty = 1
  cart.value[index].so_luong = newQty
  if (currentInvoice.value) currentInvoice.value.items = [...cart.value]
}

watch(selectedCustomer, (val) => {
  if (!currentInvoice.value) return
  if (!val || val.ten_khach_hang === 'Khách lẻ') {
    currentInvoice.value.id_khach_hang = khachLe.value?.id || null
    currentInvoice.value.ten_khach_hang = 'Khách lẻ'
  } else {
    currentInvoice.value.id_khach_hang = val.id
    currentInvoice.value.ten_khach_hang = val.ten_khach_hang
  }
})

watch(selectedVoucher, (val) => {
  if (currentInvoice.value) currentInvoice.value.id_phieu_giam_gia = getVoucherId(val)
})
watch(selectedNhanVien, (val) => {
  if (currentInvoice.value) currentInvoice.value.id_nhan_vien = val?.id || null
})

// ---------------------------
// THANH TOÁN ĐỒNG BỘ
// ---------------------------
async function handleThanhToan(orderData) {
  if (!currentInvoice.value) return
  if (!selectedNhanVien.value) return toast.warning('Vui lòng chọn nhân viên!')
  if (!cart.value.length) return toast.warning('Giỏ hàng trống!')

  currentInvoice.value = {
    ...currentInvoice.value,
    items: [...cart.value],
    tong_tien: orderData.totalAmount,
    tong_tien_sau_giam: orderData.finalAmount,
    loai_hoa_don: selectedLoaiHoaDon.value,
    trang_thai: orderData.trang_thai,
    id_khach_hang: getCustomerId(selectedCustomer.value),
    id_phieu_giam_gia: getVoucherId(selectedVoucher.value),
    id_nhan_vien: selectedNhanVien.value?.id,
  }

  try {
    const payloadItems = cart.value.map((item) => ({
      id: item.id,
      chi_tiet_san_pham_id: item.id,
      id_san_pham: item.id_san_pham,
      ma_san_pham: item.ma_san_pham || 'SP_UNKNOWN',
      ten_san_pham: item.ten_san_pham || 'Tên SP chưa có',
      gia_ban: item.gia_ban || 0,
      so_luong: item.so_luong || 1,
      trang_thai: item.so_luong > 0,
      ngay_tao_hoa_don_chi_tiet: new Date().toISOString().split('T')[0],
    }))

    const payload = { ...currentInvoice.value, items: payloadItems }

    await axios.post('http://localhost:8080/api/hoa-don/save', payload)
    toast.success('✅ Thanh toán thành công!')

    draftInvoices.value = draftInvoices.value.filter(
      (i) => i.ma_hoa_don !== currentInvoice.value.ma_hoa_don,
    )
    currentInvoice.value = null
    cart.value = []
    selectedCustomer.value = null
    selectedVoucher.value = null
    selectedNhanVien.value = null
  } catch (err) {
    console.error(err)
    toast.error('❌ Thanh toán thất bại: ' + (err.response?.data?.message || err.message))
  }
}
</script>
