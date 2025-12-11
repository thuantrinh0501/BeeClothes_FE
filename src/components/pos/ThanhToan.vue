<template>
  <div class="card shadow-sm">
    <div class="card-header bg-warning text-dark">
      <i class="fas fa-credit-card me-2"></i> Thanh toán
    </div>

    <div class="card-body">
      <!-- Chọn phương thức nhận hàng -->
      <div class="mb-3">
        <label class="fw-bold mb-2">Phương thức nhận hàng:</label>
        <div>
          <label class="me-3">
            <input type="radio" value="store" v-model="deliveryMethod" /> Nhận tại cửa hàng
          </label>
          <label>
            <input type="radio" value="delivery" v-model="deliveryMethod" /> Giao hàng (ship)
          </label>
        </div>
      </div>

      <!-- Địa chỉ giao hàng - CHỈ HIỆN KHI CHỌN GIAO HÀNG -->
      <div v-if="deliveryMethod === 'delivery'" class="border p-3 mb-3 rounded bg-light">
        <h6 class="fw-bold mb-2"><i class="fas fa-location-dot me-2"></i>Địa chỉ người nhận</h6>
        <div class="row g-2">
          <div class="col-md-6">
            <label>Tên người nhận</label>
            <input
              v-model="receiver.name"
              type="text"
              class="form-control form-control-sm"
              placeholder="Nhập tên người nhận"
            />
          </div>
          <div class="col-md-6">
            <label>Số điện thoại</label>
            <input
              v-model="receiver.phone"
              type="text"
              class="form-control form-control-sm"
              placeholder="Nhập số điện thoại"
            />
          </div>
          <div class="col-md-6">
            <label>Tỉnh/Thành phố</label>
            <input
              v-model="receiver.city"
              type="text"
              class="form-control form-control-sm"
              readonly
            />
          </div>
          <div class="col-md-6">
            <label>Quận/Huyện</label>
            <input
              v-model="receiver.district"
              type="text"
              class="form-control form-control-sm"
              readonly
            />
          </div>
          <div class="col-md-6">
            <label>Phường/Xã</label>
            <input
              v-model="receiver.ward"
              type="text"
              class="form-control form-control-sm"
              readonly
            />
          </div>
          <div class="col-md-6">
            <label>Số nhà/Đường</label>
            <input
              v-model="receiver.address"
              type="text"
              class="form-control form-control-sm"
              placeholder="Nhập địa chỉ cụ thể"
            />
          </div>
        </div>

        <div class="mt-3">
          <label>Phí giao hàng:</label>
          <input
            v-model.number="shippingFee"
            type="number"
            class="form-control form-control-sm mt-1"
            placeholder="Phí ship (đ)"
          />
          <small class="text-muted">Phí sẽ tự cập nhật khi thay đổi địa chỉ.</small>
        </div>
      </div>

      <!-- Thông tin đơn hàng -->
      <div class="mb-2 d-flex justify-content-between">
        <span>Tổng tiền hàng:</span>
        <strong>{{ totalAmount.toLocaleString() }}đ</strong>
      </div>
      <div class="mb-2 d-flex justify-content-between">
        <span>Giảm giá (phiếu):</span>
        <strong class="text-danger">-{{ discount.toLocaleString() }}đ</strong>
      </div>

      <!-- Phí ship CHỈ HIỆN KHI CHỌN GIAO HÀNG -->
      <div v-if="deliveryMethod === 'delivery'" class="mb-2 d-flex justify-content-between">
        <span>Phí giao hàng:</span>
        <strong class="text-primary">{{ shippingFee.toLocaleString() }}đ</strong>
      </div>

      <hr />

      <div class="d-flex justify-content-between fs-5 fw-bold mb-3">
        <span>Thành tiền:</span>
        <span class="text-danger">{{ finalAmount.toLocaleString() }}đ</span>
      </div>

      <!-- Phương thức thanh toán -->
      <div class="mb-3">
        <label class="fw-bold mb-2">Phương thức thanh toán:</label>
        <div>
          <label class="me-3">
            <input type="radio" value="cash" v-model="paymentMethod" /> Tiền mặt
          </label>
          <label>
            <input type="radio" value="transfer" v-model="paymentMethod" /> Chuyển khoản
          </label>
        </div>
      </div>

      <!-- Thanh toán tiền mặt -->
      <div v-if="paymentMethod === 'cash'" class="mb-3">
        <label>Số tiền khách đưa:</label>
        <input
          type="number"
          v-model.number="amountGiven"
          class="form-control mt-1"
          placeholder="Nhập số tiền khách đưa"
        />
        <div class="mt-2">
          Tiền thừa: <strong class="text-success">{{ changeAmount.toLocaleString() }}đ</strong>
        </div>
      </div>

      <!-- Thanh toán chuyển khoản -->
      <div v-else-if="paymentMethod === 'transfer'" class="mb-3">
        <label>Quét QR để thanh toán:</label>
        <div class="border p-3 mt-1 text-center bg-light">
          <img :src="qrCodeUrl" alt="QR code" style="max-width: 200px" />
        </div>
      </div>

      <!-- Nút xác nhận thanh toán -->
      <button
        class="btn btn-warning w-100 mt-3 fw-bold"
        @click="submitPayment"
        :disabled="cart.length === 0 || (paymentMethod === 'cash' && amountGiven < finalAmount)"
      >
        <i class="fas fa-check-circle me-2"></i>
        {{ deliveryMethod === 'delivery' ? 'Xác nhận đơn hàng' : 'Hoàn thành thanh toán' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  cart: { type: Array, default: () => [] },
  voucher: Object,
  customer: Object,
  loaiHoaDon: { type: String, default: 'Tại quầy' },
})

const emit = defineEmits(['submit'])

/* ---------------------------------------------------
   TỔNG TIỀN HÀNG
--------------------------------------------------- */
const totalAmount = computed(() =>
  props.cart.reduce(
    (sum, item) => sum + (item.gia_ban ?? 0) * (item.so_luong ?? item.soLuong ?? 0),
    0,
  ),
)

/* ---------------------------------------------------
   GIẢM GIÁ
--------------------------------------------------- */
const discount = computed(() => {
  if (!props.voucher) return 0

  let type = props.voucher.loaiGiam || props.voucher.loai_giam || 'FIXED'
  type = type.toString().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '_').toUpperCase().trim()

  let rawValue = props.voucher.giaTriGiam ?? props.voucher.gia_tri_giam ?? 0
  if (typeof rawValue === 'string') {
    rawValue = rawValue.replace(/[^0-9.]/g, '')
  }
  rawValue = Number(rawValue) || 0

  // Kiểm tra loại giảm giá (hỗ trợ nhiều biến thể, bao gồm tiếng Việt không dấu)
  const isPercent = ['PERCENT', 'PERCENTAGE', 'PHAN_TRAM', '%', '1'].includes(type)

  if (isPercent) {
    let percent = rawValue
    if (percent > 0 && percent <= 1) {
      percent *= 100
    }
    percent = Math.max(0, Math.min(100, percent))
    const discountAmount = Math.round((totalAmount.value * percent) / 100)
    return Math.min(discountAmount, totalAmount.value)
  } else {
    // FIXED: giảm cố định
    const fixed = Math.max(0, rawValue)
    return Math.min(fixed, totalAmount.value)
  }
})

/* ---------------------------------------------------
   DELIVERY METHOD: STORE / DELIVERY
--------------------------------------------------- */
const deliveryMethod = ref('store') // Mặc định nhận tại quầy

const receiver = ref({
  name: '',
  phone: '',
  city: '',
  district: '',
  ward: '',
  address: '',
})

/* ---------------------------------------------------
   PHÍ SHIP - CHỈ TÍNH KHI CHỌN GIAO HÀNG
--------------------------------------------------- */
const shippingFee = ref(0)

const provinceFee = {
  'Thành phố Hà Nội': 15000,
  'TP Hồ Chí Minh': 20000,
  'Đà Nẵng': 22000,
}

const districtFee = {
  'Huyện Chương Mỹ': 5000,
  'Quận Hà Đông': 7000,
  'Quận Hoàn Kiếm': 9000,
}

const wardFee = {
  'Xã Trung Hòa': 3000,
  'Xã Đồng Phú': 4000,
  'Phường Phúc La': 6000,
}

function calcShipping() {
  const p = provinceFee[receiver.value.city] ?? 20000
  const d = districtFee[receiver.value.district] ?? 8000
  const w = wardFee[receiver.value.ward] ?? 3000
  shippingFee.value = p + d + w
}

/* ---------------------------------------------------
   WATCH CUSTOMER → GÁN ĐỊA CHỈ
--------------------------------------------------- */
watch(
  [() => props.customer, () => deliveryMethod.value],
  ([customer, method]) => {
    if (method !== 'delivery' || !customer) {
      receiver.value = { name: '', phone: '', city: '', district: '', ward: '', address: '' }
      shippingFee.value = 0
      return
    }
    receiver.value.name = customer.ten_khach_hang || ''
    receiver.value.phone = customer.so_dien_thoai || ''
    const addr = customer.dia_chi_khach_hang?.[0]
    if (addr) {
      receiver.value.city = addr.tinh_thanh_pho || ''
      receiver.value.district = addr.quan_huyen || ''
      receiver.value.ward = addr.xa_phuong || ''
      receiver.value.address = addr.dia_chi_cu_the || ''
    }
    calcShipping()
  },
  { immediate: true },
)

watch(
  receiver,
  () => {
    if (deliveryMethod.value === 'delivery') calcShipping()
  },
  { deep: true },
)

/* ---------------------------------------------------
   THÀNH TIỀN
--------------------------------------------------- */
const finalAmount = computed(() => {
  const base = totalAmount.value - discount.value
  const shipping = deliveryMethod.value === 'delivery' ? shippingFee.value : 0
  return Math.max(base + shipping, 0)
})

/* ---------------------------------------------------
   PHƯƠNG THỨC THANH TOÁN
--------------------------------------------------- */
const paymentMethod = ref('cash')
const amountGiven = ref(0)
const changeAmount = computed(() => Math.max(amountGiven.value - finalAmount.value, 0))

/* ---------------------------------------------------
   QR CODE
--------------------------------------------------- */
const qrCodeUrl = computed(() => {
  const amount = finalAmount.value
  const info = `Thanh toan don hang - So tien: ${amount}d`
  return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(info)}`
})

/* ---------------------------------------------------
   SUBMIT THANH TOÁN
--------------------------------------------------- */
function submitPayment() {
  // Kiểm tra tiền khách đưa nếu thanh toán tiền mặt
  if (paymentMethod.value === 'cash' && amountGiven.value < finalAmount.value) {
    alert('Số tiền khách đưa chưa đủ!')
    return
  }

  // Xác định trạng thái hóa đơn
  // Tại quầy LUÔN = đã thanh toán (true)
  // Giao hàng = chờ giao (false nếu chưa xác nhận thanh toán)
  const trangThai = true // Vì đang ở POS tại quầy nên luôn thanh toán ngay

  // Emit dữ liệu cho parent xử lý
  emit('submit', {
    cart: props.cart,
    totalAmount: totalAmount.value,
    discount: discount.value,
    shippingFee: deliveryMethod.value === 'delivery' ? shippingFee.value : 0,
    finalAmount: finalAmount.value,

    paymentMethod: paymentMethod.value,
    deliveryMethod: deliveryMethod.value,
    receiver: deliveryMethod.value === 'delivery' ? receiver.value : null,

    amountGiven: paymentMethod.value === 'cash' ? amountGiven.value : null,
    change: paymentMethod.value === 'cash' ? changeAmount.value : null,

    // trạng thái backend
    trang_thai: trangThai,
  })
}
</script>

<style scoped>
.card-header {
  font-weight: 600;
}
label {
  font-size: 0.9rem;
  margin-bottom: 0.25rem;
}
input[type='radio'] {
  margin-right: 0.5rem;
}
</style>
