<template>
  <form @submit.prevent="handleSubmit">
    <!-- Loại khách hàng (chỉ khi thêm mới) -->
    <div v-if="!isEdit" class="alert alert-info mb-4">
      <strong>Loại khách hàng:</strong>
      <div class="mt-2">
        <div class="form-check form-check-inline">
          <input
            v-model="loaiKhachHang"
            type="radio"
            value="khach-le"
            class="form-check-input"
            id="khachLe"
          />
          <label class="form-check-label" for="khachLe">Khách lẻ (không tài khoản)</label>
        </div>
        <div class="form-check form-check-inline">
          <input
            v-model="loaiKhachHang"
            type="radio"
            value="tai-khoan"
            class="form-check-input"
            id="taiKhoan"
          />
          <label class="form-check-label" for="taiKhoan">Tài khoản (có đăng nhập)</label>
        </div>
      </div>
    </div>

    <div class="row g-3">
      <!-- Thông tin cơ bản -->
      <div class="col-md-6">
        <label class="form-label fw-bold">Họ tên <span class="text-danger">*</span></label>
        <input
          v-model="form.ten_khach_hang"
          class="form-control"
          required
          placeholder="Nguyễn Văn A"
        />
      </div>
      <div class="col-md-6">
        <label class="form-label fw-bold">Số điện thoại <span class="text-danger">*</span></label>
        <input
          v-model="form.so_dien_thoai"
          class="form-control"
          required
          placeholder="0901234567"
          pattern="[0-9]{10,11}"
          title="Số điện thoại phải có 10-11 chữ số"
        />
      </div>

      <div class="col-md-6">
        <label class="form-label fw-bold">Email</label>
        <input
          v-model="form.email"
          type="email"
          class="form-control"
          placeholder="example@gmail.com"
          :disabled="isKhachLe"
        />
      </div>

      <div class="col-md-3">
        <label class="form-label fw-bold">Giới tính</label>
        <select v-model="form.gioi_tinh" class="form-select">
          <option value="">-- Chọn --</option>
          <option value="Nam">Nam</option>
          <option value="Nữ">Nữ</option>
        </select>
      </div>

      <div class="col-md-3">
        <label class="form-label fw-bold">Ngày sinh</label>
        <input v-model="form.ngay_sinh" type="date" class="form-control" />
      </div>

      <!-- Tài khoản -->
      <template v-if="(loaiKhachHang === 'tai-khoan' && !isEdit) || (isEdit && hasAccount)">
        <div class="col-12">
          <div class="alert alert-warning">
            <strong><i class="fas fa-user-lock me-2"></i>Thông tin tài khoản</strong>
          </div>
        </div>

        <div class="col-md-6">
          <label class="form-label fw-bold">
            Tên đăng nhập
            <span v-if="!isEdit" class="text-danger">*</span>
          </label>
          <input
            v-model="form.ten_tai_khoan"
            class="form-control"
            :required="!isEdit"
            :disabled="isEdit"
            :placeholder="isEdit ? 'Không thể thay đổi tên tài khoản' : 'username123'"
          />
          <small v-if="isEdit" class="text-muted">Tên tài khoản không thể thay đổi</small>
        </div>

        <div class="col-md-6">
          <label class="form-label fw-bold">
            Mật khẩu
            <span v-if="!isEdit" class="text-danger">*</span>
            <span v-else class="text-muted">(để trống nếu không đổi)</span>
          </label>
          <input
            v-model="form.mat_khau"
            type="password"
            class="form-control"
            :required="!isEdit"
            :placeholder="isEdit ? 'Nhập mật khẩu mới nếu muốn đổi' : 'Tối thiểu 6 ký tự'"
          />
        </div>
      </template>
    </div>

    <!-- ============ DANH SÁCH ĐỊA CHỈ - TỐI ƯU HÓA ============ -->
    <div
      class="mt-5"
      :class="{ 'opacity-50': isKhachLe }"
      :style="{ 'pointer-events': isKhachLe ? 'none' : 'auto' }"
    >
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h5 class="fw-bold text-primary mb-0">
          <i class="fas fa-map-marker-alt me-2"></i>Địa chỉ giao hàng
        </h5>
        <span class="badge bg-secondary">{{ diaChiList.length }} địa chỉ</span>
      </div>

      <!-- Hiển thị địa chỉ hiện có -->
      <div v-if="diaChiList.length > 0" class="mb-3">
        <div
          v-for="(addr, index) in diaChiList"
          :key="addr.id || addr._tempId || `addr-${index}`"
          class="border rounded p-3 mb-3 position-relative bg-light shadow-sm address-card"
        >
          <!-- Badge mặc định -->
          <div v-if="addr.trang_thai" class="badge bg-success position-absolute top-0 start-0 m-2">
            <i class="fas fa-check-circle me-1"></i>Mặc định
          </div>

          <!-- Nội dung địa chỉ -->
          <div class="pe-5">
            <div class="fw-bold text-dark mb-1">
              <i class="fas fa-home me-2 text-primary"></i>{{ addr.dia_chi_cu_the }}
            </div>
            <p class="mb-0 text-muted small">
              <i class="fas fa-map-pin me-1"></i>
              {{ formatAddressDisplay(addr) }}
            </p>
          </div>

          <!-- Nút hành động -->
          <div class="position-absolute top-0 end-0 p-2 d-flex gap-1">
            <button
              type="button"
              @click="setDefault(index)"
              class="btn btn-sm btn-outline-primary"
              :disabled="addr.trang_thai"
              :title="addr.trang_thai ? 'Đã là mặc định' : 'Đặt làm mặc định'"
            >
              <i class="fas fa-star"></i>
            </button>
            <button
              type="button"
              @click="removeAddress(index)"
              class="btn btn-sm btn-outline-danger"
              title="Xóa địa chỉ"
            >
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Thông báo nếu chưa có địa chỉ -->
      <div v-else class="alert alert-warning">
        <i class="fas fa-info-circle me-2"></i>
        Chưa có địa chỉ nào. Vui lòng thêm ít nhất một địa chỉ giao hàng.
      </div>

      <!-- Form thêm địa chỉ mới -->
      <div v-if="addingAddress" class="border rounded p-4 bg-white shadow mt-3">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h6 class="text-success mb-0"><i class="fas fa-plus-circle me-2"></i>Thêm địa chỉ mới</h6>
          <button type="button" @click="cancelAddAddress" class="btn-close"></button>
        </div>

        <div class="row g-3">
          <div class="col-12">
            <label class="form-label fw-bold">
              Địa chỉ cụ thể <span class="text-danger">*</span>
            </label>
            <input
              v-model="newAddr.dia_chi_cu_the"
              placeholder="Số nhà, tên đường, thôn/xóm..."
              class="form-control"
              ref="diaChiInput"
            />
          </div>

          <div class="col-md-4">
            <label class="form-label fw-bold">
              Tỉnh/Thành phố <span class="text-danger">*</span>
            </label>
            <select v-model="newAddr.tinh_thanh_pho" @change="loadDistricts" class="form-select">
              <option value="">-- Chọn Tỉnh/Thành phố --</option>
              <option v-for="p in provinces" :key="p.code" :value="p.name">{{ p.name }}</option>
            </select>
          </div>

          <div class="col-md-4">
            <label class="form-label fw-bold">
              Quận/Huyện <span class="text-danger">*</span>
            </label>
            <select
              v-model="newAddr.quan_huyen"
              @change="loadWards"
              class="form-select"
              :disabled="!newAddr.tinh_thanh_pho"
            >
              <option value="">-- Chọn Quận/Huyện --</option>
              <option v-for="d in districts" :key="d.code" :value="d.name">{{ d.name }}</option>
            </select>
          </div>

          <div class="col-md-4">
            <label class="form-label fw-bold">Xã/Phường</label>
            <select v-model="newAddr.xa_phuong" class="form-select" :disabled="!newAddr.quan_huyen">
              <option value="">-- Chọn Xã/Phường --</option>
              <option v-for="w in wards" :key="w.code" :value="w.name">{{ w.name }}</option>
            </select>
          </div>
        </div>

        <div class="mt-3 d-flex justify-content-end gap-2">
          <button type="button" @click="cancelAddAddress" class="btn btn-secondary btn-sm">
            <i class="fas fa-times me-1"></i>Hủy
          </button>
          <button
            type="button"
            @click="saveNewAddress"
            class="btn btn-success btn-sm"
            :disabled="!canSaveAddress"
          >
            <i class="fas fa-plus me-1"></i>Thêm vào danh sách
          </button>
        </div>
      </div>

      <!-- Nút thêm địa chỉ -->
      <button
        type="button"
        @click="startAddingAddress"
        class="btn btn-outline-warning btn-sm mt-3"
        :disabled="addingAddress"
      >
        <i class="fas fa-plus me-1"></i>Thêm địa chỉ mới
      </button>
    </div>

    <!-- Nút submit -->
    <div class="mt-5 d-flex justify-content-end gap-3">
      <button type="button" @click="$emit('cancel')" class="btn btn-secondary px-4">
        <i class="fas fa-times me-2"></i>Hủy
      </button>
      <button type="submit" class="btn btn-warning fw-bold px-5" :disabled="saving">
        <span v-if="saving" class="spinner-border spinner-border-sm me-2"></span>
        <i v-else class="fas fa-save me-2"></i>
        {{ isEdit ? 'Cập nhật khách hàng' : 'Thêm khách hàng' }}
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, nextTick } from 'vue'
import axios from 'axios'
import { useToast } from 'vue-toastification'

const props = defineProps<{
  khachHang?: any
  isEdit?: boolean
}>()

const emit = defineEmits(['saved', 'cancel'])
const toast = useToast()

const isEdit = props.isEdit || false
const loaiKhachHang = ref<'khach-le' | 'tai-khoan'>('khach-le')
const saving = ref(false)
const addingAddress = ref(false)
const diaChiInput = ref<HTMLInputElement>()

// Form chính
const form = ref({
  ten_khach_hang: '',
  so_dien_thoai: '',
  email: '',
  gioi_tinh: '',
  ngay_sinh: '',
  ten_tai_khoan: '',
  mat_khau: '',
})

// Kiểm tra có tài khoản không
const hasAccount = computed(() => {
  if (!isEdit || !props.khachHang) return false
  const username = props.khachHang.ten_tai_khoan || ''
  return username && !username.startsWith('khachle_')
})

// Địa chỉ
const diaChiList = ref<any[]>([])
const provinces = ref<any[]>([])
const districts = ref<any[]>([])
const wards = ref<any[]>([])

const newAddr = ref({
  dia_chi_cu_the: '',
  xa_phuong: '',
  quan_huyen: '',
  tinh_thanh_pho: '',
})

// Kiểm tra có thể lưu địa chỉ mới không
const canSaveAddress = computed(() => {
  return (
    newAddr.value.dia_chi_cu_the.trim() !== '' &&
    newAddr.value.tinh_thanh_pho.trim() !== '' &&
    newAddr.value.quan_huyen.trim() !== ''
  )
})

// Format date cho input
const formatDateForInput = (dateInput: any): string => {
  if (!dateInput) return ''
  let date: Date
  if (typeof dateInput === 'number') {
    date = new Date(dateInput)
  } else if (typeof dateInput === 'string') {
    if (/^\d+$/.test(dateInput.trim())) {
      date = new Date(Number(dateInput))
    } else {
      date = new Date(dateInput)
    }
  } else {
    return ''
  }
  return isNaN(date.getTime()) ? '' : date.toISOString().split('T')[0]
}

// Format địa chỉ để hiển thị
const formatAddressDisplay = (addr: any): string => {
  const parts = [addr.xa_phuong, addr.quan_huyen, addr.tinh_thanh_pho].filter(Boolean)
  return parts.join(' - ') || 'Chưa có thông tin'
}

onMounted(async () => {
  // Load provinces
  try {
    const { data } = await axios.get('https://provinces.open-api.vn/api/p/')
    provinces.value = data
  } catch {
    toast.error('Không tải được danh sách tỉnh/thành phố')
  }

  // Load data nếu đang edit
  if (props.khachHang) {
    form.value = {
      ten_khach_hang: props.khachHang.ten_khach_hang || '',
      so_dien_thoai: props.khachHang.so_dien_thoai || '',
      email: props.khachHang.email || '',
      gioi_tinh: props.khachHang.gioi_tinh || '',
      ngay_sinh: formatDateForInput(props.khachHang.ngay_sinh),
      ten_tai_khoan: props.khachHang.ten_tai_khoan || '',
      mat_khau: '',
    }

    // Load địa chỉ - GIỮ LẠI ID
    if (Array.isArray(props.khachHang.dia_chi_khach_hang)) {
      diaChiList.value = props.khachHang.dia_chi_khach_hang.map((a: any) => ({
        id: a.id,
        dia_chi_cu_the: a.diaChiCuThe || a.dia_chi_cu_the || '',
        xa_phuong: a.xaPhuong || a.xa_phuong || '',
        quan_huyen: a.quanHuyen || a.quan_huyen || '',
        tinh_thanh_pho: a.tinhThanhPho || a.tinh_thanh_pho || '',
        trang_thai: Boolean(a.trangThai ?? a.trang_thai ?? false),
      }))
      console.log('✅ Đã load địa chỉ (CÓ id):', diaChiList.value)
    }
  }
})

// Load quận/huyện
const loadDistricts = async () => {
  if (!newAddr.value.tinh_thanh_pho) return
  const province = provinces.value.find((p) => p.name === newAddr.value.tinh_thanh_pho)
  if (!province) return

  try {
    const { data } = await axios.get(`https://provinces.open-api.vn/api/p/${province.code}?depth=2`)
    districts.value = data.districts || []
    wards.value = []
    newAddr.value.quan_huyen = ''
    newAddr.value.xa_phuong = ''
  } catch {
    toast.error('Lỗi tải quận/huyện')
  }
}

// Load xã/phường
const loadWards = async () => {
  if (!newAddr.value.quan_huyen) return
  const district = districts.value.find((d) => d.name === newAddr.value.quan_huyen)
  if (!district) return

  try {
    const { data } = await axios.get(`https://provinces.open-api.vn/api/d/${district.code}?depth=2`)
    wards.value = data.wards || []
    newAddr.value.xa_phuong = ''
  } catch {
    toast.error('Lỗi tải xã/phường')
  }
}

// Bắt đầu thêm địa chỉ
const startAddingAddress = async () => {
  addingAddress.value = true
  await nextTick()
  diaChiInput.value?.focus()
}

// Lưu địa chỉ mới
const saveNewAddress = () => {
  if (!canSaveAddress.value) {
    toast.error('Vui lòng nhập đầy đủ thông tin địa chỉ')
    return
  }

  // Thêm địa chỉ mới với _tempId để Vue track
  const newAddress = {
    _tempId: Date.now() + Math.random(),
    dia_chi_cu_the: newAddr.value.dia_chi_cu_the.trim(),
    xa_phuong: newAddr.value.xa_phuong || '',
    quan_huyen: newAddr.value.quan_huyen || '',
    tinh_thanh_pho: newAddr.value.tinh_thanh_pho || '',
    trang_thai: diaChiList.value.length === 0, // Tự động set mặc định nếu là địa chỉ đầu tiên
  }

  diaChiList.value.push(newAddress)
  toast.success('✅ Đã thêm địa chỉ vào danh sách')

  console.log('📝 Danh sách địa chỉ hiện tại:', diaChiList.value)
  cancelAddAddress()
}

// Hủy thêm địa chỉ
const cancelAddAddress = () => {
  addingAddress.value = false
  newAddr.value = {
    dia_chi_cu_the: '',
    xa_phuong: '',
    quan_huyen: '',
    tinh_thanh_pho: '',
  }
  districts.value = []
  wards.value = []
}

// Xóa địa chỉ
const removeAddress = (index: number) => {
  const removed = diaChiList.value.splice(index, 1)[0]
  toast.info('🗑️ Đã xóa địa chỉ khỏi danh sách')

  // Nếu xóa địa chỉ mặc định, set địa chỉ đầu tiên làm mặc định
  if (removed.trang_thai && diaChiList.value.length > 0) {
    diaChiList.value[0].trang_thai = true
  }

  console.log('📝 Danh sách địa chỉ sau khi xóa:', diaChiList.value)
}

// Đặt làm địa chỉ mặc định
const setDefault = (index: number) => {
  // Reset tất cả về false
  diaChiList.value.forEach((a) => (a.trang_thai = false))
  // Set địa chỉ được chọn thành true
  diaChiList.value[index].trang_thai = true
  toast.success('⭐ Đã đặt làm địa chỉ mặc định')
}

// Submit form
const handleSubmit = async () => {
  // Validation cơ bản
  if (!form.value.ten_khach_hang.trim()) {
    toast.error('Vui lòng nhập tên khách hàng')
    return
  }

  if (!form.value.so_dien_thoai.trim()) {
    toast.error('Vui lòng nhập số điện thoại')
    return
  }

  if (!/^[0-9]{10,11}$/.test(form.value.so_dien_thoai.trim())) {
    toast.error('Số điện thoại phải có 10-11 chữ số')
    return
  }

  // Validation tài khoản
  if (loaiKhachHang.value === 'tai-khoan' && !isEdit) {
    if (!form.value.ten_tai_khoan.trim()) {
      toast.error('Vui lòng nhập tên tài khoản')
      return
    }
    if (!form.value.mat_khau) {
      toast.error('Vui lòng nhập mật khẩu')
      return
    }
  }

  // Kiểm tra có ít nhất 1 địa chỉ
  if (diaChiList.value.length === 0) {
    toast.warning('⚠️ Khuyến nghị thêm ít nhất một địa chỉ giao hàng')
  }

  saving.value = true
  try {
    const payload: any = {
      ten_khach_hang: form.value.ten_khach_hang.trim(),
      so_dien_thoai: form.value.so_dien_thoai.trim(),
      email: form.value.email?.trim() || null,
      gioi_tinh: form.value.gioi_tinh || null,
      ngay_sinh: form.value.ngay_sinh || null,
      trang_thai: true,
    }

    // ✅ FIX: Gửi địa chỉ với ĐÚNG định dạng camelCase
    if (diaChiList.value.length > 0) {
      payload.diaChiKhachHang = diaChiList.value.map((addr) => {
        const addrPayload: any = {
          diaChiCuThe: addr.dia_chi_cu_the,
          xaPhuong: addr.xa_phuong || null,
          quanHuyen: addr.quan_huyen || null,
          tinhThanhPho: addr.tinh_thanh_pho,
          trangThai: Boolean(addr.trang_thai),
        }
        // Nếu có id (địa chỉ cũ) thì gửi kèm
        if (addr.id) {
          addrPayload.id = addr.id
        }
        return addrPayload
      })
    } else {
      payload.diaChiKhachHang = []
    }

    console.log('📤 Payload gửi đi:', JSON.stringify(payload, null, 2))

    if (isEdit) {
      // Cập nhật
      if (form.value.mat_khau && form.value.mat_khau.trim()) {
        payload.mat_khau = form.value.mat_khau
      }
      await axios.put(`http://localhost:8080/api/khach-hang/${props.khachHang.id}`, payload)
      toast.success('✅ Cập nhật thành công!')
    } else {
      // Thêm mới
      if (loaiKhachHang.value === 'tai-khoan') {
        payload.ten_tai_khoan = form.value.ten_tai_khoan.trim()
        payload.mat_khau = form.value.mat_khau
        await axios.post('http://localhost:8080/api/khach-hang', payload)
      } else {
        // Khách lẻ
        const quickPayload = {
          ten_khach_hang: payload.ten_khach_hang,
          so_dien_thoai: payload.so_dien_thoai,
          gioi_tinh: payload.gioi_tinh,
        }
        await axios.post('http://localhost:8080/api/khach-hang/quick-add', quickPayload)
      }
      toast.success('✅ Thêm mới thành công!')
    }

    emit('saved')
  } catch (err: any) {
    console.error('❌ Lỗi submit:', err)
    console.error('Response:', err.response?.data)
    const errorMsg = err.response?.data?.error || err.response?.data?.message || 'Có lỗi xảy ra'
    toast.error(errorMsg)
  } finally {
    saving.value = false
  }
}
const isKhachLe = computed(() => !isEdit && loaiKhachHang.value === 'khach-le')
</script>

<style scoped>
.bg-light {
  background-color: #f8f9fa !important;
}

.badge {
  font-size: 0.75rem;
}

.address-card {
  transition: all 0.3s ease;
}

.address-card:hover {
  box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15) !important;
  transform: translateY(-2px);
}

.btn-outline-primary:disabled,
.btn-outline-danger:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.form-control:focus,
.form-select:focus {
  border-color: #ffc107;
  box-shadow: 0 0 0 0.2rem rgba(255, 193, 7, 0.25);
}
</style>
