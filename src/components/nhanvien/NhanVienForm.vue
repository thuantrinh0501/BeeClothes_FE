<template>
  <!-- Template giữ nguyên 100% như bạn gửi -->
  <div class="container-fluid p-4">
    <!-- Page Header -->
    <div class="page-header mb-3 d-flex justify-content-between align-items-center">
      <h4 class="mb-0">{{ isEdit ? 'Sửa Nhân Viên' : 'Thêm Nhân Viên' }}</h4>
      <button type="button" class="btn btn-sm btn-outline-secondary" @click="$emit('cancel')">
        Quay lại
      </button>
    </div>

    <!-- Card Form -->
    <div class="card border-0 shadow-sm">
      <div class="card-body">
        <form @submit.prevent="confirmSave" novalidate>
          <div class="row g-3">
            <!-- Mã NV -->
            <div class="col-md-6">
              <label class="form-label">Mã NV <span class="text-danger">*</span></label>
              <div class="input-group">
                <input v-model="nhanVien.maNhanVien" class="form-control" :disabled="isEdit" required />
                <button type="button" class="btn btn-outline-secondary" @click="generateMaNV" :disabled="isEdit">
                  <i class="bi bi-arrow-clockwise"></i>
                </button>
              </div>
            </div>

            <!-- Tên NV -->
            <div class="col-md-6">
              <label class="form-label">Tên NV <span class="text-danger">*</span></label>
              <input v-model="nhanVien.tenNhanVien" class="form-control" required />
            </div>

            <!-- CCCD -->
            <div class="col-md-6">
              <label class="form-label">CCCD <span class="text-danger">*</span></label>
              <input v-model="nhanVien.canCuocCongDan" class="form-control" pattern="[0-9]{9,12}" required />
            </div>

            <!-- Ngày sinh -->
            <div class="col-md-6">
              <label class="form-label">Ngày sinh</label>
              <input v-model="nhanVien.ngaySinh" type="date" class="form-control" />
            </div>

            <!-- Giới tính -->
            <div class="col-md-6">
              <label class="form-label">Giới tính</label>
              <select v-model="nhanVien.gioiTinh" class="form-select">
                <option :value="null">Chọn giới tính</option>
                <option :value="true">Nam</option>
                <option :value="false">Nữ</option>
              </select>
            </div>

            <!-- Email -->
            <div class="col-md-6">
              <label class="form-label">Email <span class="text-danger">*</span></label>
              <input v-model="nhanVien.email" type="email" class="form-control" required />
            </div>

            <!-- SĐT -->
            <div class="col-md-6">
              <label class="form-label">SĐT <span class="text-danger">*</span></label>
              <input v-model="nhanVien.soDienThoai" class="form-control" pattern="0[3|5|7|8|9][0-9]{8}" required />
            </div>

            <!-- Tên TK -->
            <div class="col-md-6">
              <label class="form-label">Tên tài khoản <span class="text-danger">*</span></label>
              <input v-model="nhanVien.tenTaiKhoan" class="form-control" required />
            </div>

            <!-- Quyền -->
            <div class="col-md-6">
              <label class="form-label">Quyền <span class="text-danger">*</span></label>
              <select v-model="nhanVien.tenPhanQuyen" class="form-select" required>
                <option value="" disabled>-- Chọn quyền --</option>
                <option value="NHAN_VIEN">Nhân viên</option>
                <option value="QUAN_LY">Quản lý</option>
              </select>
            </div>

            <!-- TỈNH/TP -->
            <div class="col-md-4">
              <label class="form-label">Tỉnh/TP <span class="text-danger">*</span></label>
              <input v-model="nhanVien.tinhThanhPho" class="form-control" placeholder="VD: Hà Nội" required />
            </div>

            <!-- QUẬN/HUYỆN -->
            <div class="col-md-4">
              <label class="form-label">Quận/Huyện <span class="text-danger">*</span></label>
              <input v-model="nhanVien.quanHuyen" class="form-control" placeholder="VD: Ba Đình" required />
            </div>

            <!-- XÃ/PHƯỜNG -->
            <div class="col-md-4">
              <label class="form-label">Xã/Phường <span class="text-danger">*</span></label>
              <input v-model="nhanVien.xaPhuong" class="form-control" placeholder="VD: Trúc Bạch" required />
            </div>

            <!-- ĐỊA CHỈ CỤ THỂ -->
            <div class="col-12">
              <label class="form-label">Địa chỉ cụ thể <span class="text-danger">*</span></label>
              <input v-model="nhanVien.diaChiCuThe" class="form-control" placeholder="Số nhà, đường..." required />
            </div>

            <!-- Ảnh -->
            <div class="col-md-6">
              <label class="form-label">Ảnh nhân viên</label>
              <input type="file" class="form-control" accept="image/*"
                     @change="e => nhanVien.anhNhanVien = e.target.files[0]" />
              <small class="text-muted">JPG, PNG ≤ 2MB</small>
            </div>

            <!-- Ghi chú -->
            <div class="col-12">
              <label class="form-label">Ghi chú</label>
              <textarea v-model="nhanVien.ghiChu" class="form-control" rows="3"></textarea>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="mt-4 d-flex justify-content-end gap--2">
            <button type="button" class="btn btn-outline-secondary" @click="$emit('cancel')" :disabled="saving">
              Hủy
            </button>
            <button type="submit" class="btn btn-secondary" :disabled="saving">
              <span v-if="saving" class="spinner-border spinner-border-sm me-2"></span>
              {{ saving ? 'Đang lưu...' : (isEdit ? 'Cập nhật' : 'Thêm mới') }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Toast & Confirm Modal giữ nguyên như cũ -->
    <!-- (Không thay đổi gì ở phần này) -->
    <div class="toast-container position-fixed bottom-0 end-0 p-3" style="z-index: 1090">
      <div v-for="t in toasts" :key="t.id" class="toast show align-items-center text-white border-0 shadow-lg" :class="`bg-${t.type}`" role="alert">
        <div class="d-flex">
          <div class="toast-body fw-semibold">
            <i :class="{
              'bi bi-check-circle-fill': t.type === 'success',
              'bi bi-x-circle-fill': t.type === 'danger',
              'bi bi-info-circle-fill': t.type === 'info'
            }" class="me-2"></i>
            {{ t.message }}
          </div>
          <button type="button" class="btn-close btn-close-white" @click="removeToast(t.id)"></button>
        </div>
      </div>
    </div>

    <!-- CONFIRM MODAL (giữ nguyên hoàn toàn) -->
    <div v-if="showConfirm" class="modal fade show" style="display: block; background: rgba(0,0,0,0.5); backdrop-filter: blur(4px);" tabindex="-1" @click.self="showConfirm = false">
      <!-- ... toàn bộ modal giữ nguyên ... -->
      <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
        <div class="modal-content border-0 shadow-lg" style="border-radius: 16px; overflow: hidden;">
          <div class="modal-header bg-secondary text-white">
            <h5 class="modal-title fw-bold d-flex align-items-center gap-2">
              <i class="bi" :class="isEdit ? 'bi-pencil-square' : 'bi-person-plus-fill'"></i>
              {{ isEdit ? 'Xác nhận cập nhật nhân viên' : 'Xác nhận thêm nhân viên mới' }}
            </h5>
            <button type="button" class="btn-close btn-close-white" @click="showConfirm = false" :disabled="saving"></button>
          </div>
          <div class="modal-body py-4">
            <p class="text-muted mb-3">
              Vui lòng kiểm tra lại thông tin trước khi <strong>{{ isEdit ? 'cập nhật' : 'thêm mới' }}</strong>:
            </p>
            <div class="row g-3">
              <div class="col-md-6">
                <ul class="list-unstyled mb-0 space-y-2">
                  <li><strong>Mã NV:</strong> <span class="text-primary">{{ nhanVien.maNhanVien || '-' }}</span></li>
                  <li><strong>Họ tên:</strong> {{ nhanVien.tenNhanVien || '-' }}</li>
                  <li><strong>CCCD:</strong> {{ nhanVien.canCuocCongDan || '-' }}</li>
                  <li><strong>Email:</strong> {{ nhanVien.email || '-' }}</li>
                  <li><strong>SĐT:</strong> {{ nhanVien.soDienThoai || '-' }}</li>
                </ul>
              </div>
              <div class="col-md-6">
                <ul class="list-unstyled mb-0 space-y-2">
                  <li><strong>Tên TK:</strong> {{ nhanVien.tenTaiKhoan || '-' }}</li>
                  <li><strong>Quyền:</strong>
                    <span class="badge" :class="nhanVien.tenPhanQuyen === 'QUAN_LY' ? 'bg-primary' : 'bg-secondary'">
                      {{ nhanVien.tenPhanQuyen === 'QUAN_LY' ? 'Quản lý' : 'Nhân viên' }}
                    </span>
                  </li>
                  <li><strong>Ngày sinh:</strong> {{ formatDate(nhanVien.ngaySinh) }}</li>
                  <li><strong>Giới tính:</strong> {{ nhanVien.gioiTinh === true ? 'Nam' : nhanVien.gioiTinh === false ? 'Nữ' : '-' }}</li>
                  <li><strong>Ghi chú:</strong> {{ nhanVien.ghiChu?.trim() ? nhanVien.ghiChu : 'Không có' }}</li>
                </ul>
              </div>
            </div>
            <hr class="my-3">
            <div>
              <strong>Địa chỉ:</strong>
              <p class="mb-0 text-muted small">
                {{ [nhanVien.diaChiCuThe, nhanVien.xaPhuong, nhanVien.quanHuyen, nhanVien.tinhThanhPho].filter(Boolean).join(', ') || 'Chưa nhập' }}
              </p>
            </div>
            <div v-if="nhanVien.anhNhanVien" class="mt-3">
              <strong>Ảnh đã chọn:</strong>
              <div class="mt-2 d-flex align-items-center gap-2">
                <img :src="previewImage" alt="Preview" class="rounded shadow-sm" style="width: 80px; height: 80px; object-fit: cover;">
                <small class="text-muted">{{ nhanVien.anhNhanVien.name }} ({{ formatFileSize(nhanVien.anhNhanVien.size) }})</small>
              </div>
            </div>
          </div>
          <div class="modal-footer justify-content-between bg-light">
            <button type="button" class="btn btn-outline-secondary" @click="showConfirm = false" :disabled="saving">
              Hủy bỏ
            </button>
            <button type="button" class="btn btn-secondary" @click="save" :disabled="saving">
              <span v-if="saving" class="spinner-border spinner-border-sm me-2"></span>
              {{ saving ? 'Đang xử lý...' : (isEdit ? 'Cập nhật' : 'Thêm mới') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, inject } from 'vue'
import nhanVienService from '@/service/nhanVienService'

const props = defineProps({
  nhanVien: Object,
  isEdit: Boolean
})

const emit = defineEmits(['save', 'cancel'])

// Inject hàm refresh từ trang POS (đã provide trước đó)
const refreshNhanVienList = inject('refreshNhanVienList')

const saving = ref(false)
const toasts = ref([])
const showConfirm = ref(false)
const previewImage = ref('')

// Preview ảnh
watch(() => props.nhanVien.anhNhanVien, (file) => {
  if (file && file instanceof File) {
    const reader = new FileReader()
    reader.onload = (e) => previewImage.value = e.target.result
    reader.readAsDataURL(file)
  } else {
    previewImage.value = ''
  }
}, { immediate: true })

// Toast
const showToast = (msg, type = 'success') => {
  const id = Date.now()
  toasts.value.push({ id, message: msg, type })
  setTimeout(() => removeToast(id), type === 'danger' ? 6000 : 4000)
}
const removeToast = (id) => {
  toasts.value = toasts.value.filter(t => t.id !== id)
}

// Tạo mã NV
const generateMaNV = async () => {
  if (props.isEdit) return
  try {
    const res = await nhanVienService.generateMaNhanVien()
    props.nhanVien.maNhanVien = res.data
  } catch {
    props.nhanVien.maNhanVien = `NV${Date.now()}`
  }
}

// Format
const formatDate = (date) => !date ? '-' : new Date(date).toLocaleDateString('vi-VN')
const formatFileSize = (bytes) => {
  if (!bytes) return '-'
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  const sizes = ['Bytes', 'KB', 'MB']
  return parseFloat((bytes / Math.pow(1024, i)).toFixed(2)) + ' ' + sizes[i]
}

// Validate
const validate = () => {
  const nv = props.nhanVien
  if (!nv.maNhanVien?.trim()) return showToast('Vui lòng nhập mã nhân viên!', 'danger'), false
  if (!nv.tenNhanVien?.trim()) return showToast('Vui lòng nhập tên nhân viên!', 'danger'), false
  if (!nv.canCuocCongDan?.match(/^\d{9,12}$/)) return showToast('CCCD phải 9-12 số!', 'danger'), false
  if (!nv.email?.includes('@')) return showToast('Email không hợp lệ!', 'danger'), false
  if (!nv.soDienThoai?.match(/^0[3|5|7|8|9]\d{8}$/)) return showToast('SĐT phải 10 số, bắt đầu 03,05,07,08,09!', 'danger'), false
  if (!nv.tenTaiKhoan?.trim()) return showToast('Vui lòng nhập tên tài khoản!', 'danger'), false
  if (!nv.tenPhanQuyen) return showToast('Vui lòng chọn quyền!', 'danger'), false
  if (!['NHAN_VIEN', 'QUAN_LY'].includes(nv.tenPhanQuyen)) return showToast('Quyền không hợp lệ!', 'danger'), false
  if (!nv.tinhThanhPho?.trim()) return showToast('Vui lòng nhập tỉnh/thành!', 'danger'), false
  if (!nv.quanHuyen?.trim()) return showToast('Vui lòng nhập quận/huyện!', 'danger'), false
  if (!nv.xaPhuong?.trim()) return showToast('Vui lòng nhập xã/phường!', 'danger'), false
  if (!nv.diaChiCuThe?.trim()) return showToast('Vui lòng nhập địa chỉ cụ thể!', 'danger'), false
  if (nv.anhNhanVien && nv.anhNhanVien.size > 2 * 1024 * 1024) return showToast('Ảnh phải ≤ 2MB!', 'danger'), false
  return true
}

// Lưu
const confirmSave = () => validate() && (showConfirm.value = true)

const save = async () => {
  if (!validate()) return
  saving.value = true
  showConfirm.value = false
  try {
    await emit('save', props.nhanVien)  // emit lên cha (thường là trang danh sách)

    showToast(props.isEdit ? 'Cập nhật thành công!' : 'Thêm nhân viên thành công!', 'success')

    // Quan trọng: Refresh danh sách ở trang POS ngay lập tức
    if (typeof refreshNhanVienList === 'function') {
      refreshNhanVienList()
    }
  } catch (err) {
    showToast(err.message || 'Lỗi lưu dữ liệu!', 'danger')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  if (!props.isEdit && !props.nhanVien.maNhanVien) generateMaNV()
})
</script>

<style scoped>
/* Style giữ nguyên 100% như cũ */
.page-header { border-bottom: 2px solid #e9ecef; padding-bottom: .75rem; }
.page-header h4 { font-size: 1.25rem; font-weight: 600; color: #333; }
.card { border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,.05); }
.form-label { font-weight: 600; font-size: .9rem; color: #495057; }
.text-danger { font-size: 0.9em; }
small.text-muted { font-size: 0.8rem; }
.form-control:focus, .form-select:focus {
  border-color: #6c757d;
  box-shadow: 0 0 0 0.2rem rgba(108, 117, 125, 0.25);
}
.modal-content { border-radius: 16px; }
.modal-header { border-top-left-radius: 16px; border-top-right-radius: 16px; }
.space-y-2 > li + li { margin-top: 0.5rem; }
.modal-body ul li { padding: 0.15rem 0; font-size: 0.95rem; }
.badge { font-size: 0.8rem; padding: 0.25rem 0.5rem; }
</style>