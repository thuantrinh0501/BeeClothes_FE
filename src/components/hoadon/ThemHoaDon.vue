<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  hoaDon: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['close', 'save'])

const localHoaDon = ref({
  maHoaDon: '',
  loaiHoaDon: 'Online',
  tenKhachHang: '',
  soDienThoaiKhachHang: '',
  tongTien: 0,
  tongTienSauGiam: 0,
  phiVanChuyen: 0,
  ngayTaoHoaDon: '',
  trangThai: false,
  chi_tiet_active: true,
})

const error = ref(null)

watch(
  () => props.hoaDon,
  (newHoaDon) => {
    if (newHoaDon) {
      localHoaDon.value = { ...newHoaDon, chi_tiet_active: newHoaDon.chi_tiet_active ?? true }
    } else {
      localHoaDon.value = {
        maHoaDon: '',
        loaiHoaDon: 'Online',
        tenKhachHang: '',
        soDienThoaiKhachHang: '',
        tongTien: 0,
        tongTienSauGiam: 0,
        phiVanChuyen: 0,
        ngayTaoHoaDon: '',
        trangThai: false,
        chi_tiet_active: true,
      }
    }
  },
  { immediate: true },
)

const save = () => {
  error.value = null
  if (
    !localHoaDon.value.maHoaDon ||
    !localHoaDon.value.tenKhachHang ||
    !localHoaDon.value.loaiHoaDon ||
    !localHoaDon.value.ngayTaoHoaDon
  ) {
    error.value = 'Vui lòng nhập đầy đủ Mã Hóa Đơn, Tên Khách Hàng, Loại Hóa Đơn và Ngày Tạo'
    return
  }
  console.log('Dữ liệu gửi từ ThemHoaDon:', localHoaDon.value)
  emit('save', localHoaDon.value)
}
</script>

<template>
  <div
    class="modal fade show d-block"
    tabindex="-1"
    aria-labelledby="themHoaDonModalLabel"
    aria-hidden="true"
  >
    <div class="modal-dialog modal-lg">
      <div class="modal-content">
        <div class="modal-header p-2">
          <h5 class="modal-title text-lg font-semibold" id="themHoaDonModalLabel">Thêm Hóa Đơn</h5>
          <button
            type="button"
            class="btn-close"
            @click="emit('close')"
            aria-label="Close"
          ></button>
        </div>
        <div class="modal-body p-2">
          <form id="hoaDonForm" @submit.prevent="save">
            <div v-if="error" class="alert alert-danger text-sm mb-2">
              {{ error }}
            </div>
            <div class="row g-2">
              <div class="col-md-6">
                <label class="form-label fw-semibold"
                  >Mã Hóa Đơn <span class="text-danger">*</span></label
                >
                <input
                  type="text"
                  v-model="localHoaDon.maHoaDon"
                  class="form-control"
                  placeholder="Mã hóa đơn"
                  required
                />
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold"
                  >Loại Hóa Đơn <span class="text-danger">*</span></label
                >
                <select v-model="localHoaDon.loaiHoaDon" class="form-select" required>
                  <option value="Online">Online</option>
                  <option value="Tại cửa hàng">Tại cửa hàng</option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold"
                  >Tên Khách Hàng <span class="text-danger">*</span></label
                >
                <input
                  type="text"
                  v-model="localHoaDon.tenKhachHang"
                  class="form-control"
                  placeholder="Tên khách hàng"
                  required
                />
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold">SĐT Khách Hàng</label>
                <input
                  type="text"
                  v-model="localHoaDon.soDienThoaiKhachHang"
                  class="form-control"
                  placeholder="Số điện thoại"
                />
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold">Tổng Tiền</label>
                <input
                  type="number"
                  v-model.number="localHoaDon.tongTien"
                  class="form-control"
                  placeholder="Tổng tiền"
                  min="0"
                  step="0.01"
                />
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold">Tổng Sau Giảm</label>
                <input
                  type="number"
                  v-model.number="localHoaDon.tongTienSauGiam"
                  class="form-control"
                  placeholder="Tổng sau giảm"
                  min="0"
                  step="0.01"
                />
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold">Phí Vận Chuyển</label>
                <input
                  type="number"
                  v-model.number="localHoaDon.phiVanChuyen"
                  class="form-control"
                  placeholder="Phí vận chuyển"
                  min="0"
                  step="0.01"
                />
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold"
                  >Ngày Tạo <span class="text-danger">*</span></label
                >
                <input
                  type="date"
                  v-model="localHoaDon.ngayTaoHoaDon"
                  class="form-control"
                  required
                />
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold">Trạng Thái</label>
                <div class="form-check form-switch">
                  <input class="form-check-input" type="checkbox" v-model="localHoaDon.trangThai" />
                  <label class="form-check-label">Đã thanh toán</label>
                </div>
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold">Trạng Thái Chi Tiết</label>
                <div class="form-check form-switch">
                  <input
                    class="form-check-input"
                    type="checkbox"
                    v-model="localHoaDon.chi_tiet_active"
                  />
                  <label class="form-check-label">
                    {{ localHoaDon.chi_tiet_active ? 'Hoạt động' : 'Ngừng hoạt động' }}
                  </label>
                </div>
              </div>
            </div>
            <div class="mt-3 d-flex justify-content-end gap-2">
              <button
                type="button"
                class="btn btn-sm btn-secondary"
                @click="emit('close')"
                title="Hủy và đóng form"
              >
                Hủy
              </button>
              <button type="submit" class="btn btn-sm btn-primary" title="Lưu hóa đơn mới">
                Lưu
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-header {
  background: linear-gradient(135deg, #4f5451, #4f5451);
  color: white;
  padding: 4px 8px;
}
.modal-title {
  font-size: 18px;
}
.modal-body {
  padding: 8px;
}
.form-label {
  font-size: 13px;
}
.form-control,
.form-select {
  font-size: 14px;
  padding: 4px;
}
.form-check-label {
  font-size: 13px;
}
.btn-sm {
  font-size: 13px;
  padding: 4px 8px;
}
.alert {
  font-size: 13px;
}
.text-danger {
  color: #dc3545;
}
.row.g-2 {
  margin-bottom: 8px;
}
</style>
