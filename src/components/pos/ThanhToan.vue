<template>
  <div class="card shadow-sm">
    <div class="card-header bg-warning text-dark">
      <i class="fas fa-credit-card me-2"></i> Thanh toán
    </div>

    <div class="card-body">
      <!-- Chọn phương thức nhận hàng -->
      <div class="mb-3">
        <label class="me-3">
          <input type="radio" value="store" v-model="deliveryMethod" /> Tại cửa hàng
        </label>
        <label> <input type="radio" value="delivery" v-model="deliveryMethod" /> Giao hàng </label>
      </div>

      <!-- Nhập địa chỉ giao hàng -->
      <div v-if="deliveryMethod === 'delivery'" class="border p-3 mb-3 rounded">
        <h6 class="fw-bold mb-2"><i class="fas fa-location-dot me-2"></i>Địa chỉ người nhận</h6>
        <div class="row g-2">
          <div class="col-md-6">
            <label>Tên người nhận</label>
            <input
              v-model="receiver.name"
              type="text"
              class="form-control"
              placeholder="Nhập tên người nhận"
            />
          </div>
          <div class="col-md-6">
            <label>Số điện thoại</label>
            <input
              v-model="receiver.phone"
              type="text"
              class="form-control"
              placeholder="Nhập số điện thoại"
            />
          </div>
          <div class="col-md-6">
            <label>Tỉnh/Thành phố</label>
            <select v-model="receiver.city" class="form-select">
              <option value="">-- Chọn tỉnh/thành phố --</option>
              <option>Hà Nội</option>
              <option>TP. Hồ Chí Minh</option>
              <option>Đà Nẵng</option>
              <option>Khác</option>
            </select>
          </div>
          <div class="col-md-6">
            <label>Quận/Huyện</label>
            <input
              v-model="receiver.district"
              type="text"
              class="form-control"
              placeholder="Ví dụ: Ba Đình"
            />
          </div>
          <div class="col-md-6">
            <label>Phường/Xã</label>
            <input
              v-model="receiver.ward"
              type="text"
              class="form-control"
              placeholder="Ví dụ: Phường Công Vị"
            />
          </div>
          <div class="col-md-6">
            <label>Số nhà/Đường</label>
            <input
              v-model="receiver.address"
              type="text"
              class="form-control"
              placeholder="Ví dụ: 444 Đội Cấn"
            />
          </div>
        </div>

        <div class="mt-3">
          <label>Phí giao hàng (có thể nhập lại):</label>
          <input
            v-model.number="shippingFee"
            type="number"
            class="form-control mt-1"
            placeholder="Nhập phí ship (đ)"
          />
          <small class="text-muted">Gợi ý phí tự động theo khu vực, bạn có thể thay đổi.</small>
        </div>
      </div>

      <!-- Thông tin đơn hàng -->
      <div class="mb-3 d-flex justify-content-between">
        <span>Tổng tiền hàng:</span>
        <strong>{{ totalAmount.toLocaleString() }}đ</strong>
      </div>
      <div class="mb-3 d-flex justify-content-between">
        <span>Giảm giá (phiếu):</span>
        <strong>-{{ discount.toLocaleString() }}đ</strong>
      </div>
      <div v-if="deliveryMethod === 'delivery'" class="mb-3 d-flex justify-content-between">
        <span>Phí giao hàng:</span>
        <strong>{{ shippingFee.toLocaleString() }}đ</strong>
      </div>

      <hr />

      <div class="d-flex justify-content-between fs-5 fw-bold mb-3">
        <span>Thành tiền:</span>
        <span class="text-danger">{{ finalAmount.toLocaleString() }}đ</span>
      </div>

      <!-- Chọn phương thức thanh toán -->
      <div class="mb-3">
        <label class="me-3">
          <input type="radio" value="cash" v-model="paymentMethod" /> Tiền mặt
        </label>
        <label>
          <input type="radio" value="transfer" v-model="paymentMethod" /> Chuyển khoản
        </label>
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
          Tiền thừa: <strong>{{ changeAmount.toLocaleString() }}đ</strong>
        </div>
      </div>

      <!-- Thanh toán chuyển khoản -->
      <div v-else-if="paymentMethod === 'transfer'" class="mb-3">
        <!-- Nếu tại cửa hàng: hiển thị QR -->
        <div v-if="deliveryMethod === 'store'">
          <label>Quét QR để thanh toán:</label>
          <div class="border p-3 mt-1 text-center">
            <img :src="qrCodeUrl" alt="QR code" />
          </div>
        </div>

        <!-- Nếu giao hàng: nhập mã giao dịch -->
        <div v-else>
          <label>Mã giao dịch:</label>
          <input
            type="text"
            v-model="transactionCode"
            class="form-control mt-1"
            placeholder="MGGxxxxxx"
          />
          <button class="btn btn-sm btn-outline-secondary mt-2" @click="generateTransactionCode">
            Tạo mã mới
          </button>
        </div>
      </div>

      <!-- Nút xác nhận thanh toán -->
      <button
        class="btn btn-warning w-100 mt-3"
        @click="submitPayment"
        :disabled="cart.length === 0 || (paymentMethod === 'cash' && amountGiven < finalAmount)"
      >
        Hoàn thành thanh toán
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

// --- Props ---
const props = defineProps({
  cart: { type: Array, default: () => [] },
  voucher: Object,
  customer: Object,
  loaiHoaDon: { type: String, default: 'Tại quầy' },
})

const emit = defineEmits(['submit'])

// --- Tổng tiền hàng ---
const totalAmount = computed(() =>
  props.cart.reduce(
    (sum, item) => sum + (item.gia_ban ?? 0) * (item.so_luong ?? item.soLuong ?? 0),
    0,
  ),
)

// --- Giảm giá ---
const discount = computed(() => {
  if (!props.voucher) return 0
  const loaiGiam = props.voucher.loaiGiamGia || props.voucher.loai_giam_gia
  const giaTri = props.voucher.giaTriGiam ?? props.voucher.gia_tri_giam ?? 0
  return loaiGiam === 'PERCENT' ? (totalAmount.value * giaTri) / 100 : giaTri
})

// --- Giao hàng ---
const deliveryMethod = ref(props.loaiHoaDon === 'ONLINE' ? 'delivery' : 'store')
const shippingFee = ref(0)
const receiver = ref({ name: '', phone: '', city: '', district: '', ward: '', address: '' })

watch(
  [() => props.customer, () => deliveryMethod.value],
  ([customer, method]) => {
    if (method === 'delivery' && customer) {
      receiver.value.name = customer.ten_khach_hang || ''
      receiver.value.phone = customer.so_dien_thoai || ''
      if (customer.dia_chi_khach_hang?.length) {
        const addr = customer.dia_chi_khach_hang[0]
        receiver.value.city = addr.tinh_thanh_pho || ''
        receiver.value.district = addr.quan_huyen || ''
        receiver.value.ward = addr.xa_phuong || ''
        receiver.value.address = addr.dia_chi_cu_the || ''
      }
    } else if (method === 'store') {
      receiver.value = { name: '', phone: '', city: '', district: '', ward: '', address: '' }
      shippingFee.value = 0
    }
  },
  { immediate: true },
)

watch(
  () => receiver.value.city,
  (city) => {
    if (!city) return
    if (city === 'Hà Nội' || city === 'TP. Hồ Chí Minh') shippingFee.value = 20000
    else if (city === 'Đà Nẵng') shippingFee.value = 25000
    else shippingFee.value = 30000
  },
)

// --- Thành tiền ---
const finalAmount = computed(() =>
  Math.max(
    totalAmount.value -
      discount.value +
      (deliveryMethod.value === 'delivery' ? shippingFee.value : 0),
    0,
  ),
)

// --- Thanh toán ---
const paymentMethod = ref(props.loaiHoaDon === 'ONLINE' ? 'transfer' : 'cash')
const amountGiven = ref(0)
const changeAmount = computed(() => Math.max(amountGiven.value - finalAmount.value, 0))

// --- Mã giao dịch ---
const transactionCode = ref('')
const generatedCodes = ref(new Set())

function generateTransactionCode() {
  let code
  do {
    const rand = Math.floor(100000 + Math.random() * 900000)
    code = `MGG${rand}`
  } while (generatedCodes.value.has(code))
  generatedCodes.value.add(code)
  transactionCode.value = code
}

// --- QR code cho tại cửa hàng ---
const qrCodeUrl = ref('')
watch([deliveryMethod, transactionCode, paymentMethod], () => {
  if (deliveryMethod.value === 'store' && paymentMethod.value === 'transfer') {
    qrCodeUrl.value = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${transactionCode.value || 'HD123456'}`
  }
})

// --- Watch thanh toán ---
watch(paymentMethod, (val) => {
  if (val === 'cash') amountGiven.value = 0
  else if (val === 'transfer') generateTransactionCode()
})

// --- Submit ---
function submitPayment() {
  if (paymentMethod.value === 'cash' && amountGiven.value < finalAmount.value) {
    alert('Số tiền khách đưa chưa đủ!')
    return
  }

  // Quy tắc trạng thái
  let trangThai
  if (paymentMethod.value === 'cash') trangThai = true
  else if (paymentMethod.value === 'transfer' && deliveryMethod.value === 'store') trangThai = true
  else trangThai = false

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
    transactionCode: paymentMethod.value === 'transfer' ? transactionCode.value : null,
    trang_thai: trangThai,
  })
}
</script>
