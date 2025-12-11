<template>
  <div class="container-fluid py-4">
    <div class="card shadow-sm">
      <!-- HEADER -->
      <div
        class="card-header bg-secondary text-white d-flex justify-content-between align-items-center"
      >
        <h5 class="mb-0">Chỉnh Sửa Hóa Đơn #{{ hoaDon?.ma_hoa_don || '...' }}</h5>
        <button @click="goBack" class="btn btn-sm btn-light">Quay lại</button>
      </div>

      <!-- BODY -->
      <div class="card-body" v-if="!loading && hoaDon">
        <form @submit.prevent="save">
          <!-- CARD 1: THÔNG TIN KHÁCH HÀNG -->
          <div class="card border-0 shadow-sm mb-4">
            <div class="card-body p-4">
              <h6 class="text-emerald-600 fw-bold mb-3 border-bottom pb-2">Thông tin khách hàng</h6>
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label"
                    >Tên khách hàng <span class="text-danger">*</span></label
                  >
                  <input
                    v-model.trim="form.ten_khach_hang"
                    type="text"
                    class="form-control"
                    required
                  />
                </div>
                <div class="col-md-6">
                  <label class="form-label">Số điện thoại</label>
                  <input
                    v-model.trim="form.so_dien_thoai_khach_hang"
                    type="text"
                    class="form-control"
                  />
                </div>
                <div class="col-md-6">
                  <label class="form-label">Email</label>
                  <input v-model.trim="form.email_khach_hang" type="email" class="form-control" />
                </div>
                <div class="col-md-6">
                  <label class="form-label">Loại hóa đơn</label>
                  <select v-model="form.loai_hoa_don" class="form-select">
                    <option value="Online">Online</option>
                    <option value="Offline">Offline</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <!-- CARD 2: ĐỊA CHỈ GIAO HÀNG (COMBOBOX + JOIN id_khach_hang) -->
          <div class="card border-0 shadow-sm mb-4">
            <div class="card-body p-4">
              <h6 class="text-emerald-600 fw-bold mb-3 border-bottom pb-2">Địa chỉ giao hàng</h6>

              <!-- COMBOBOX ĐỊA CHỈ -->
              <div class="row g-3">
                <div class="col-md-12">
                  <label class="form-label">Chọn địa chỉ <span class="text-danger">*</span></label>
                  <select
                    v-model="selectedDiaChiId"
                    @change="onDiaChiChange"
                    class="form-select"
                    required
                  >
                    <option value="">-- Chọn địa chỉ --</option>
                    <!-- Dòng đầu: Địa chỉ hiện tại -->
                    <option
                      v-if="currentDiaChi"
                      :value="currentDiaChi.id"
                      class="text-primary fw-semibold"
                    >
                      Địa chỉ hiện tại: {{ formatDiaChi(currentDiaChi) }}
                    </option>
                    <!-- Các địa chỉ khác của khách hàng -->
                    <option
                      v-for="dc in dsDiaChi"
                      :key="dc.id"
                      :value="dc.id"
                      :disabled="currentDiaChi && dc.id === currentDiaChi.id"
                    >
                      {{ formatDiaChi(dc) }}
                    </option>
                  </select>
                </div>
              </div>

              <!-- HIỂN THỊ CHI TIẾT (READONLY) -->
              <div class="row g-3 mt-2">
                <div class="col-md-4">
                  <label class="form-label">Tỉnh/Thành phố</label>
                  <input v-model="form.tinh_thanh_pho" type="text" class="form-control" readonly />
                </div>
                <div class="col-md-4">
                  <label class="form-label">Quận/Huyện/Xã</label>
                  <input v-model="form.xa_phuong" type="text" class="form-control" readonly />
                </div>
                <div class="col-md-4">
                  <label class="form-label">Địa chỉ cụ thể</label>
                  <input v-model="form.dia_chi_cu_the" type="text" class="form-control" readonly />
                </div>
              </div>
            </div>
          </div>

          <!-- CARD 3: THANH TOÁN & TRẠNG THÁI -->
          <div class="card border-0 shadow-sm mb-4">
            <div class="card-body p-4">
              <h6 class="text-emerald-600 fw-bold mb-3 border-bottom pb-2">
                Thanh toán & Trạng thái
              </h6>
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label">Trạng thái thanh toán</label>
                  <select v-model="form.trang_thai" class="form-select">
                    <option value="true">Đã thanh toán</option>
                    <option value="false">Chưa thanh toán</option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label class="form-label">Phí vận chuyển</label>
                  <input
                    v-model.number="form.phi_van_chuyen"
                    type="number"
                    class="form-control"
                    min="0"
                  />
                </div>
                <div class="col-md-6">
                  <label class="form-label">Ngày mong muốn giao</label>
                  <input v-model="form.ngay_mong_muon_giao_hang" type="date" class="form-control" />
                </div>
                <div class="col-md-6">
                  <label class="form-label">Ngày thanh toán</label>
                  <input v-model="form.ngay_thanh_toan_hoa_don" type="date" class="form-control" />
                </div>
              </div>
            </div>
          </div>

          <!-- CARD 4: SẢN PHẨM & TỔNG TIỀN -->
          <div class="card border-0 shadow-sm mb-4">
            <div class="card-body p-4">
              <h6 class="text-emerald-600 fw-bold mb-3 border-bottom pb-2">Sản phẩm & Tổng tiền</h6>
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label">Tên sản phẩm <span class="text-danger">*</span></label>
                  <input
                    v-model.trim="form.ten_san_pham"
                    type="text"
                    class="form-control"
                    required
                  />
                </div>
                <div class="col-md-3">
                  <label class="form-label">Tổng tiền <span class="text-danger">*</span></label>
                  <input
                    v-model.number="form.tong_tien"
                    type="number"
                    class="form-control"
                    min="0"
                    required
                  />
                </div>
                <div class="col-md-3">
                  <label class="form-label"
                    >Tổng tiền sau giảm <span class="text-danger">*</span></label
                  >
                  <input
                    v-model.number="form.tong_tien_sau_giam"
                    type="number"
                    class="form-control"
                    min="0"
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- CARD 5: GHI CHÚ -->
          <div class="card border-0 shadow-sm mb-4">
            <div class="card-body p-4">
              <h6 class="text-emerald-600 fw-bold mb-3 border-bottom pb-2">Ghi chú</h6>
              <div class="row g-3">
                <div class="col-12">
                  <label class="form-label">Ghi chú</label>
                  <textarea v-model.trim="form.ghi_chu" class="form-control" rows="3"></textarea>
                </div>
              </div>
            </div>
          </div>

          <!-- NÚT HÀNH ĐỘNG -->
          <div class="d-flex justify-content-end gap-2 mt-4">
            <button type="button" @click="goBack" class="btn btn-secondary px-4">Hủy</button>
            <button type="submit" class="btn btn-emerald-600 text-white px-4" :disabled="saving">
              <span v-if="saving" class="spinner-border spinner-border-sm me-2"></span>
              {{ saving ? 'Đang lưu...' : 'Lưu thay đổi' }}
            </button>
          </div>
        </form>
      </div>

      <!-- LOADING -->
      <div v-else class="card-body text-center py-5">
        <div class="spinner-border text-emerald-600" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="mt-3 text-muted">Đang tải dữ liệu hóa đơn...</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from '@/config/axios'
import { useToast } from 'vue-toastification'

const route = useRoute()
const router = useRouter()
const toast = useToast()

const hoaDon = ref(null)
const loading = ref(true)
const saving = ref(false)
const form = ref({})

// === ĐỊA CHỈ: JOIN QUA id_khach_hang ===
const dsDiaChi = ref([]) // Danh sách địa chỉ của khách
const currentDiaChi = ref(null) // Địa chỉ hiện tại trong hóa đơn
const selectedDiaChiId = ref('') // ID được chọn

// Format: "123 Đường A, Phường 1, TP. HCM"
const formatDiaChi = (dc) => {
  if (!dc) return ''
  const parts = []
  if (dc.dia_chi_cu_the) parts.push(dc.dia_chi_cu_the.trim())
  if (dc.xa_phuong) parts.push(dc.xa_phuong.trim())
  if (dc.tinh_thanh_pho) parts.push(dc.tinh_thanh_pho.trim())
  return parts.join(', ') || 'Chưa có địa chỉ'
}

// Khi chọn → cập nhật form
const onDiaChiChange = () => {
  const selected = dsDiaChi.value.find((dc) => dc.id === Number(selectedDiaChiId.value))
  if (selected) {
    form.value.tinh_thanh_pho = selected.tinh_thanh_pho || ''
    form.value.xa_phuong = selected.xa_phuong || ''
    form.value.dia_chi_cu_the = selected.dia_chi_cu_the || ''
  }
}

// Load địa chỉ theo id_khach_hang
const loadDiaChi = async (khachHangId) => {
  if (!khachHangId) {
    dsDiaChi.value = []
    return
  }
  try {
    const res = await axios.get(
      `http://localhost:5000/api/dia-chi-khach-hang/khach-hang/${khachHangId}`,
    )
    dsDiaChi.value = res.data || []
  } catch (err) {
    console.error('Lỗi load địa chỉ:', err)
    toast.error('Không thể tải danh sách địa chỉ!')
  }
}

const toDateInput = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return isNaN(date.getTime()) ? '' : date.toISOString().split('T')[0]
}

const fetchHoaDon = async () => {
  try {
    const res = await axios.get(`http://localhost:5000/api/hoa-don/chi-tiet/${route.params.id}`)
    const hd = res.data.hoaDon

    hoaDon.value = hd
    form.value = {
      id: hd.id,
      ma_hoa_don: hd.ma_hoa_don || '',
      loai_hoa_don: hd.loai_hoa_don || 'Online',
      ten_khach_hang: hd.ten_khach_hang || '',
      so_dien_thoai_khach_hang: hd.so_dien_thoai_khach_hang || '',
      email_khach_hang: hd.email_khach_hang || '',
      dia_chi_cu_the: hd.dia_chi_cu_the || '',
      xa_phuong: hd.xa_phuong || '',
      tinh_thanh_pho: hd.tinh_thanh_pho || '',
      trang_thai: hd.trang_thai === true ? 'true' : 'false',
      ghi_chu: hd.ghi_chu || '',
      phi_van_chuyen: hd.phi_van_chuyen ?? 0,
      ngay_giao_hang: toDateInput(hd.ngay_giao_hang),
      ngay_mong_muon_giao_hang: toDateInput(hd.ngay_mong_muon_giao_hang),
      ngay_thanh_toan_hoa_don: toDateInput(hd.ngay_thanh_toan_hoa_don),
      ngay_het_han_thanh_toan: toDateInput(hd.ngay_het_han_thanh_toan),
      ten_san_pham: hd.ten_san_pham || 'Sản phẩm mặc định',
      tong_tien: hd.tong_tien ?? 0,
      tong_tien_sau_giam: hd.tong_tien_sau_giam ?? 0,
    }

    // === JOIN: LẤY ĐỊA CHỈ THEO id_khach_hang ===
    if (hd.id_khach_hang) {
      await loadDiaChi(hd.id_khach_hang)

      // Tìm địa chỉ hiện tại (trùng 3 trường)
      const current = dsDiaChi.value.find(
        (dc) =>
          dc.dia_chi_cu_the === hd.dia_chi_cu_the &&
          dc.xa_phuong === hd.xa_phuong &&
          dc.tinh_thanh_pho === hd.tinh_thanh_pho,
      )

      currentDiaChi.value = current || {
        id: null,
        dia_chi_cu_the: hd.dia_chi_cu_the,
        xa_phuong: hd.xa_phuong,
        tinh_thanh_pho: hd.tinh_thanh_pho,
      }

      // Đặt mặc định combobox là địa chỉ hiện tại
      selectedDiaChiId.value = current?.id?.toString() || ''
    }
  } catch (err) {
    console.error('Lỗi tải hóa đơn:', err)
    toast.error('Không thể tải dữ liệu hóa đơn!')
    goBack()
  } finally {
    loading.value = false
  }
}

const save = async () => {
  if (!form.value.ten_khach_hang?.trim()) {
    toast.warning('Vui lòng nhập tên khách hàng!')
    return
  }
  if (!selectedDiaChiId.value && !form.value.dia_chi_cu_the) {
    toast.warning('Vui lòng chọn địa chỉ giao hàng!')
    return
  }

  saving.value = true
  try {
    const payload = {
      id: form.value.id,
      ten_khach_hang: form.value.ten_khach_hang.trim(),
      so_dien_thoai_khach_hang: form.value.so_dien_thoai_khach_hang?.trim() || null,
      email_khach_hang: form.value.email_khach_hang?.trim() || null,
      dia_chi_cu_the: form.value.dia_chi_cu_the?.trim() || null,
      xa_phuong: form.value.xa_phuong?.trim() || null,
      tinh_thanh_pho: form.value.tinh_thanh_pho?.trim() || null,
      trang_thai: form.value.trang_thai === 'true',
      ghi_chu: form.value.ghi_chu?.trim() || null,
      phi_van_chuyen: Number(form.value.phi_van_chuyen) || 0,
      ngay_giao_hang: form.value.ngay_giao_hang || null,
      ngay_mong_muon_giao_hang: form.value.ngay_mong_muon_giao_hang || null,
      ngay_thanh_toan_hoa_don: form.value.ngay_thanh_toan_hoa_don || null,
      ten_san_pham: form.value.ten_san_pham || 'Sản phẩm mặc định',
      tong_tien: Number(form.value.tong_tien) || 0,
      tong_tien_sau_giam: Number(form.value.tong_tien_sau_giam) || 0,
      loai_hoa_don: form.value.loai_hoa_don || 'Online',
      ma_hoa_don: form.value.ma_hoa_don || '',
      ngay_het_han_thanh_toan:
        form.value.ngay_het_han_thanh_toan ||
        (form.value.ngay_thanh_toan_hoa_don
          ? new Date(form.value.ngay_thanh_toan_hoa_don).toISOString().split('T')[0]
          : null),
    }

    await axios.put(`http://localhost:5000/api/hoa-don/${route.params.id}`, payload)
    toast.success('Cập nhật hóa đơn thành công!')
    router.push({ name: 'Quản Lý Hóa Đơn', query: { refresh: Date.now() } })
  } catch (err) {
    console.error('Lỗi cập nhật:', err.response?.data)
    toast.error(err.response?.data?.message || 'Lỗi cập nhật!')
  } finally {
    saving.value = false
  }
}

const goBack = () => router.push({ name: 'Quản Lý Hóa Đơn' })

onMounted(() => {
  if (!route.params.id || isNaN(route.params.id)) {
    toast.error('ID hóa đơn không hợp lệ!')
    goBack()
  } else {
    fetchHoaDon()
  }
})
</script>

<style scoped>
.bg-emerald-600 {
  background-color: #10b981 !important;
}
.btn-emerald-600 {
  background-color: #10b981;
  border-color: #10b981;
}
.btn-emerald-600:hover {
  background-color: #059669;
  border-color: #059669;
}
.card {
  border: none;
  border-radius: 12px;
  overflow: hidden;
}
.form-label {
  font-weight: 600;
  color: #374151;
}
.form-control,
.form-select {
  border-radius: 8px;
  padding: 10px 12px;
}
.form-control:focus,
.form-select:focus {
  border-color: #10b981;
  box-shadow: 0 0 0 0.2rem rgba(16, 185, 129, 0.25);
}
.spinner-border-sm {
  width: 1rem;
  height: 1rem;
}
.card .card {
  border: 1px solid #e5e7eb !important;
}
.border-bottom {
  border-bottom: 1px solid #e5e7eb !important;
}
</style>
