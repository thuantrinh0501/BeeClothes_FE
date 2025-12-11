<script setup>
import { ref, computed, watch, onMounted, provide } from 'vue'
import axios from '@/config/axios.js'
import Swal from 'sweetalert2'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '@/stores/auth'

import ChonSanPham from '@/components/pos/ChonSanPham.vue'
import GioHang from '@/components/pos/GioHang.vue'
import ChonKhachHang from '@/components/pos/ChonKhachHang.vue'
import ChonPhieuGiamGia from '@/components/pos/ChonPhieuGiamGia.vue'
import ThanhToan from '@/components/pos/ThanhToan.vue'

const toast = useToast()
const authStore = useAuthStore()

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
const availableVouchers = ref([])

const cartTotal = computed(() =>
  cart.value.reduce((sum, item) => sum + item.so_luong * item.gia_ban, 0),
)

// ✅ Kiểm tra role
const isQuanLy = computed(() => authStore.isQuanLy)
const currentUser = computed(() => authStore.getUser)

// ✅ Hàm tính giá trị giảm giá của một voucher
function calculateVoucherDiscount(voucher, totalAmount) {
  if (!voucher || !totalAmount) return 0

  const minAmount = voucher.gia_tri_don_hang_toi_thieu || 0
  if (totalAmount < minAmount) return 0

  if (voucher.loai_giam_gia === 'PERCENTAGE') {
    const discount = (totalAmount * voucher.gia_tri_giam) / 100
    return Math.min(discount, voucher.giam_toi_da || discount)
  }
  return voucher.gia_tri_giam || 0
}

// ✅ Hàm tìm và chọn phiếu giảm giá tốt nhất
async function autoSelectBestVoucher() {
  if (!cartTotal.value || cartTotal.value <= 0) {
    selectedVoucher.value = null
    return
  }

  try {
    const res = await axios.get('/phieu-giam-gia')
    availableVouchers.value = res.data.data || res.data

    const now = new Date()
    const validVouchers = availableVouchers.value.filter((v) => {
      const minAmount = v.gia_tri_don_hang_toi_thieu || 0
      const startDate = new Date(v.ngay_bat_dau)
      const endDate = new Date(v.ngay_ket_thuc)

      return (
        v.trang_thai === 1 &&
        v.so_luong > 0 &&
        cartTotal.value >= minAmount &&
        startDate <= now &&
        endDate >= now
      )
    })

    if (validVouchers.length === 0) {
      selectedVoucher.value = null
      return
    }

    const vouchersWithDiscount = validVouchers.map((v) => ({
      ...v,
      discountAmount: calculateVoucherDiscount(v, cartTotal.value),
    }))

    vouchersWithDiscount.sort((a, b) => b.discountAmount - a.discountAmount)

    const bestVoucher = vouchersWithDiscount[0]
    if (bestVoucher && bestVoucher.discountAmount > 0) {
      selectedVoucher.value = bestVoucher
      console.log(
        '✅ Đã tự động chọn voucher tốt nhất:',
        bestVoucher.ma_phieu_giam_gia,
        'Giảm:',
        bestVoucher.discountAmount.toLocaleString() + 'đ',
      )
      toast.success(
        `Đã áp dụng mã giảm giá: ${bestVoucher.ma_phieu_giam_gia} (-${bestVoucher.discountAmount.toLocaleString()}đ)`,
        {
          timeout: 3000,
        },
      )
    } else {
      selectedVoucher.value = null
    }
  } catch (err) {
    if (err.response?.status === 403) {
      console.warn('⚠️ Không có quyền truy cập phiếu giảm giá - Bỏ qua tự động chọn voucher')
      selectedVoucher.value = null
    } else {
      console.error('❌ Lỗi load voucher:', err)
    }
  }
}

// ──────────────────────────────────────────────
async function loadNhanVienList() {
  if (currentUser.value) {
    selectedNhanVien.value = {
      id: currentUser.value.id,
      ma_nhan_vien: currentUser.value.maNhanVien,
      ten_nhan_vien: currentUser.value.tenNhanVien,
      email: currentUser.value.email,
      so_dien_thoai: currentUser.value.soDienThoai,
    }
    nhanVienList.value = [selectedNhanVien.value]
    console.log('✅ Đã tự động chọn nhân viên hiện tại:', selectedNhanVien.value)
  }

  if (!isQuanLy.value) {
    return
  }

  try {
    const resNV = await axios.get('/nhan-vien')
    nhanVienList.value = resNV.data.data || resNV.data
    console.log('✅ Đã tải danh sách nhân viên:', nhanVienList.value.length)

    if (currentUser.value && !selectedNhanVien.value) {
      selectedNhanVien.value =
        nhanVienList.value.find((nv) => nv.id === currentUser.value.id) || null
    }
  } catch (err) {
    if (err.response?.status === 403) {
      console.warn('⚠️ Không có quyền truy cập danh sách nhân viên')
    } else {
      toast.error('Lỗi tải danh sách nhân viên!')
      console.error('❌ Lỗi load nhân viên:', err.response?.data || err.message)
    }
  }
}

onMounted(async () => {
  await loadNhanVienList()

  try {
    const resKL = await axios.get('/khach-hang/khach-le')
    khachLe.value = resKL.data
    console.log('✅ Đã tải khách lẻ:', khachLe.value)
  } catch (err) {
    console.error('❌ Lỗi load khách lẻ:', err.response?.data || err.message)
  }
})

provide('refreshNhanVienList', loadNhanVienList)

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

  const nhanVienId = selectedNhanVien.value?.id || currentUser.value?.id || null

  const newInvoice = {
    id: null,
    ma_hoa_don: 'HD' + Date.now(),
    loai_hoa_don: selectedLoaiHoaDon.value,
    trang_thai: false,
    tong_tien: 0,
    tong_tien_sau_giam: 0,
    phi_van_chuyen: 0,
    ngay_tao_hoa_don: new Date().toISOString().split('T')[0],
    id_khach_hang: null,
    id_phieu_giam_gia: null,
    id_nhan_vien: nhanVienId,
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

// ✅ Thêm sản phẩm vào giỏ và tự động chọn voucher
const addToCart = async (product) => {
  // tạo key phân biệt
  const key = `${product.id}_${product.gia_ban}_${product.ten_mau_sac ?? ''}_${product.ten_kich_co ?? ''}`

  // tìm sản phẩm đã tồn tại theo key
  const existing = cart.value.find((i) => i.key === key)

  if (existing) {
    existing.so_luong += 1
  } else {
    cart.value.push({ ...product, so_luong: 1, key })
  }

  if (currentInvoice.value) {
    currentInvoice.value.items = [...cart.value]
  }

  // tự động chọn voucher tốt nhất
  await autoSelectBestVoucher()
}

function removeFromCart(index) {
  cart.value.splice(index, 1)
  if (currentInvoice.value) currentInvoice.value.items = [...cart.value]

  // ✅ Tự động chọn lại voucher
  autoSelectBestVoucher()
}

async function updateQuantity(index, newQty) {
  if (newQty < 1) newQty = 1
  cart.value[index].so_luong = newQty
  if (currentInvoice.value) currentInvoice.value.items = [...cart.value]

  // ✅ Tự động chọn lại voucher
  await autoSelectBestVoucher()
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

// ✅ Thanh toán và trừ số lượng sản phẩm + voucher
async function handleThanhToan(orderData) {
  if (!currentInvoice.value) return
  if (!selectedNhanVien.value) return toast.warning('Vui lòng chọn nhân viên!')
  if (!cart.value.length) return toast.warning('Giỏ hàng trống!')

  const payloadItems = cart.value.map((item) => ({
    id: item.id,
    chi_tiet_san_pham_id: item.id,
    id_san_pham: item.id_san_pham,
    ma_san_pham: item.ma_san_pham || 'SP_UNKNOWN',
    ten_san_pham: item.ten_san_pham || 'Tên SP chưa có',
    gia_ban: item.gia_ban || 0,
    so_luong: item.so_luong || 1,
    trang_thai: true,
    ngay_tao_hoa_don_chi_tiet: new Date().toISOString().split('T')[0],
  }))

  // ✅ Xử lý thông tin khách hàng
  let tenKhachHang = 'Khách lẻ'
  let soDienThoaiKhachHang = '0000000000'
  let emailKhachHang = 'khachle@example.com'

  if (orderData.receiver) {
    tenKhachHang = orderData.receiver.name || tenKhachHang
    soDienThoaiKhachHang = orderData.receiver.phone || soDienThoaiKhachHang
  } else if (selectedCustomer.value) {
    tenKhachHang = selectedCustomer.value.ten_khach_hang || tenKhachHang
    soDienThoaiKhachHang = selectedCustomer.value.so_dien_thoai || soDienThoaiKhachHang
    emailKhachHang = selectedCustomer.value.email || emailKhachHang
  } else if (khachLe.value) {
    tenKhachHang = khachLe.value.ten_khach_hang || tenKhachHang
    soDienThoaiKhachHang = khachLe.value.so_dien_thoai || soDienThoaiKhachHang
    emailKhachHang = khachLe.value.email || emailKhachHang
  }

  const payload = {
    ma_hoa_don: currentInvoice.value.ma_hoa_don,
    loai_hoa_don: selectedLoaiHoaDon.value,
    trang_thai: orderData.trang_thai,
    tong_tien: orderData.totalAmount,
    tong_tien_sau_giam: orderData.finalAmount,
    phi_van_chuyen: orderData.shippingFee || 0,
    ngay_tao_hoa_don: new Date().toISOString().split('T')[0],
    id_khach_hang: getCustomerId(selectedCustomer.value),
    id_phieu_giam_gia: getVoucherId(selectedVoucher.value),
    id_nhan_vien: selectedNhanVien.value?.id,

    dia_chi_cu_the: orderData.receiver?.address || null,
    xa_phuong: orderData.receiver?.ward || null,
    quan_huyen: orderData.receiver?.district || null,
    tinh_thanh_pho: orderData.receiver?.city || null,

    ten_khach_hang: tenKhachHang,
    so_dien_thoai_khach_hang: soDienThoaiKhachHang,
    email_khach_hang: emailKhachHang,

    items: payloadItems,
  }

  console.log('📤 Payload thanh toán:', payload)

  try {
    // ✅ 1. Lưu hóa đơn
    await axios.post('/hoa-don/save', payload)
    console.log('✅ Đã lưu hóa đơn thành công')

    // ✅ 2. Trừ số lượng sản phẩm trong kho
    for (const item of cart.value) {
      try {
        await axios.put(`/chi-tiet-san-pham/${item.id}/giam-so-luong`, {
          so_luong: item.so_luong,
        })
        console.log(`✅ Đã trừ ${item.so_luong} sản phẩm ${item.ten_san_pham}`)
      } catch (productErr) {
        console.error(
          `⚠️ Không thể trừ số lượng sản phẩm ${item.ten_san_pham}:`,
          productErr.response?.data || productErr.message,
        )
        // Không dừng lại vì hóa đơn đã được lưu
      }
    }

    // ✅ 3. Trừ số lượng voucher nếu có
    if (selectedVoucher.value && selectedVoucher.value.id) {
      try {
        await axios.put(`/phieu-giam-gia/${selectedVoucher.value.id}/giam-so-luong`)
        console.log('✅ Đã trừ số lượng voucher:', selectedVoucher.value.ma_phieu_giam_gia)
      } catch (voucherErr) {
        console.error(
          '⚠️ Không thể trừ số lượng voucher:',
          voucherErr.response?.data || voucherErr.message,
        )
      }
    }

    toast.success('Thanh toán thành công!', { timeout: 3000 })

    draftInvoices.value = draftInvoices.value.filter(
      (i) => i.ma_hoa_don !== currentInvoice.value.ma_hoa_don,
    )

    currentInvoice.value = null
    cart.value = []
    selectedCustomer.value = null
    selectedVoucher.value = null
  } catch (err) {
    console.error('❌ Lỗi thanh toán:', err.response?.data || err.message)
    toast.error('Thanh toán thất bại: ' + (err.response?.data?.message || err.message))
  }
}
</script>

<template>
  <div class="container-fluid py-3">
    <h4 class="mb-3 fw-bold">Bán hàng tại quầy</h4>

    <div class="mb-3 d-flex align-items-center">
      <button class="btn btn-warning" @click="createInvoice" :disabled="draftCount >= MAX_DRAFT">
        Tạo hóa đơn mới
      </button>
      <span v-if="draftCount >= MAX_DRAFT" class="text-danger ms-2">
        Bạn đã tạo tối đa {{ MAX_DRAFT }} hóa đơn chờ !!
      </span>
    </div>

    <div v-if="draftInvoices.length" class="mb-3">
      <div class="row g-2 mt-2">
        <div v-for="inv in draftInvoices" :key="inv.ma_hoa_don" class="col-md-3">
          <div
            class="card p-2"
            :class="{
              'border-warning': currentInvoice?.ma_hoa_don === inv.ma_hoa_don,
              'border-secondary': currentInvoice?.ma_hoa_don !== inv.ma_hoa_don,
            }"
            style="
              cursor: pointer;
              min-height: 100px;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
            "
          >
            <div
              class="d-flex justify-content-between align-items-center"
              @click="selectInvoice(inv)"
            >
              <div class="fw-bold">{{ inv.ma_hoa_don }}</div>
              <div>
                <span v-if="inv.trang_thai" class="badge bg-success">Hoàn thành</span>
                <span v-else class="badge bg-secondary">Chờ</span>
              </div>
            </div>
            <div class="mt-2" @click="selectInvoice(inv)">
              {{ inv.items?.length || 0 }} sản phẩm
            </div>
            <div class="d-flex justify-content-between align-items-center mt-2">
              <span
                v-if="currentInvoice?.ma_hoa_don === inv.ma_hoa_don"
                class="text-warning fw-bold"
                >Đang chọn</span
              >
              <button
                class="btn btn-sm btn-danger"
                @click.stop="deleteDraft(inv)"
                title="Xóa hóa đơn"
              >
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="currentInvoice" class="row">
      <div class="col-md-8">
        <div class="mb-3">
          <GioHang :items="cart" @remove-item="removeFromCart" @update-quantity="updateQuantity" />
        </div>
        <div>
          <ChonSanPham :cart="cart" @add-to-cart="addToCart" @update-quantity="updateQuantity" />
        </div>
      </div>

      <div class="col-md-4">
        <div class="card shadow-sm mb-3">
          <div class="card-body">
            <div class="mb-3">
              <label class="form-label fw-bold">Người tạo hóa đơn:</label>
              <div class="card bg-light border-0">
                <div class="card-body py-2 px-3">
                  <div class="d-flex align-items-center">
                    <i class="fas fa-user-circle text-primary me-2" style="font-size: 1.8rem"></i>
                    <div class="flex-grow-1">
                      <div class="fw-bold text-dark">
                        {{ selectedNhanVien?.ten_nhan_vien || 'Chưa xác định' }}
                      </div>
                      <small class="text-muted">
                        <i class="fas fa-id-badge me-1"></i>
                        {{ selectedNhanVien?.ma_nhan_vien }}
                        <span class="mx-1">•</span>
                        <span class="badge badge-sm" :class="isQuanLy ? 'bg-success' : 'bg-info'">
                          {{ isQuanLy ? 'Quản lý' : 'Nhân viên' }}
                        </span>
                      </small>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <ChonKhachHang v-model="selectedCustomer" />
            <ChonPhieuGiamGia v-model="selectedVoucher" :totalAmount="cartTotal" />
          </div>
        </div>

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
</template>
