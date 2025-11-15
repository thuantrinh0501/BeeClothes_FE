<!-- components/hoadon/InvoicePDF.vue -->
<template>
  <div class="invoice-a4">
    <!-- HEADER -->
    <div class="header">
      <div class="company-info">
        <h1>BEE CLOTHES</h1>
        <p>Địa chỉ: 123 Đường ABC, Quận 1, TP.HCM</p>
        <p>Hotline: 0123456789 | Email: bee@clothes.vn</p>
      </div>
      <div class="qr-code">
        <canvas ref="qrCanvas" width="80" height="80"></canvas>
      </div>
    </div>

    <!-- TIÊU ĐỀ -->
    <h2 class="title">HÓA ĐƠN BÁN HÀNG</h2>
    <p class="invoice-id">
      Mã hóa đơn: <strong>{{ hoaDon.ma_hoa_don }}</strong>
    </p>

    <!-- THÔNG TIN KHÁCH HÀNG -->
    <div class="section">
      <h3>Thông tin khách hàng</h3>
      <table class="info-table">
        <tbody>
          <tr>
            <td>Họ tên:</td>
            <td>{{ hoaDon.ten_khach_hang }}</td>
          </tr>
          <tr>
            <td>Số điện thoại:</td>
            <td>{{ hoaDon.so_dien_thoai_khach_hang }}</td>
          </tr>
          <tr>
            <td>Địa chỉ:</td>
            <td>{{ formatAddress() }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- THÔNG TIN HÓA ĐƠN -->
    <div class="section">
      <h3>Thông tin hóa đơn</h3>
      <table class="info-table">
        <tbody>
          <tr>
            <td>Ngày tạo:</td>
            <td>{{ formatDate(hoaDon.ngay_tao_hoa_don) }}</td>
          </tr>
          <tr>
            <td>Phương thức thanh toán:</td>
            <td>{{ hoaDon.ten_phuong_thuc_thanh_toan }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- CHI TIẾT SẢN PHẨM -->
    <div class="section">
      <h3>Chi tiết sản phẩm</h3>
      <table class="product-table">
        <thead>
          <tr>
            <th>STT</th>
            <th>Sản phẩm</th>
            <th>Biến thể</th>
            <th>SL</th>
            <th>Đơn giá</th>
            <th>Thành tiền</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, i) in chiTietList" :key="i">
            <td>{{ i + 1 }}</td>
            <td class="text-start">{{ item.ten_san_pham }}</td>
            <td class="text-center">{{ formatVariant(item) }}</td>
            <td>{{ item.so_luong }}</td>
            <td>{{ formatCurrency(item.gia_ban) }}</td>
            <td>{{ formatCurrency(item.tong_tien) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- TỔNG KẾT – TRONG BẢNG, CĂN PHẢI -->
    <div class="summary-section">
      <table class="summary-table">
        <tbody>
          <tr>
            <td>Tổng tiền hàng:</td>
            <td>{{ formatCurrency(subTotal) }}</td>
          </tr>
          <tr>
            <td>Giảm giá:</td>
            <td>-{{ formatCurrency(discount) }}</td>
          </tr>
          <tr>
            <td>Phí vận chuyển:</td>
            <td>{{ formatCurrency(shipping) }}</td>
          </tr>
          <tr class="total-row">
            <td class="fw-bold">TỔNG THANH TOÁN:</td>
            <td class="fw-bold">{{ formatCurrency(grandTotal) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- CHỮ KÝ -->
    <div class="signature">
      <div class="sign-box">
        <p>Khách hàng</p>
        <p class="sign-line">(Ký, ghi rõ họ tên)</p>
      </div>
      <div class="sign-box">
        <p>Nhân viên bán hàng</p>
        <p class="sign-line">(Ký, ghi rõ họ tên)</p>
      </div>
    </div>

    <!-- FOOTER -->
    <div class="footer">
      <p>Cảm ơn quý khách đã mua sắm tại <strong>BEE CLOTHES</strong>!</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import QRCode from 'qrcode'

const props = defineProps({
  hoaDon: { type: Object, required: true },
  chiTietList: { type: Array, required: true },
})

const qrCanvas = ref(null)

// TÍNH TOÁN
const subTotal = computed(() => props.chiTietList.reduce((s, i) => s + (i.tong_tien || 0), 0))
const discount = computed(() => props.hoaDon.giam_gia || 0)
const shipping = computed(() => props.hoaDon.phi_van_chuyen || 0)
const grandTotal = computed(() => props.hoaDon.tong_tien_sau_giam || subTotal.value)

// FORMAT
const formatDate = (d) => (!d ? '' : new Date(d).toLocaleDateString('vi-VN'))
const formatCurrency = (v) =>
  !v && v !== 0 ? '' : Number(v).toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })
const formatAddress = () => {
  const parts = [
    props.hoaDon.dia_chi_cu_the,
    props.hoaDon.xa_phuong,
    props.hoaDon.tinh_thanh_pho,
  ].filter(Boolean)
  return parts.length ? parts.join(', ') : 'N/A'
}
const formatVariant = (item) => {
  const variant = []
  if (item.ten_mau_sac) variant.push(item.ten_mau_sac)
  if (item.ten_kich_co) variant.push(item.ten_kich_co)
  return variant.length ? variant.join(' - ') : '—'
}

// QR CODE
const generateQR = async () => {
  if (!qrCanvas.value || !props.hoaDon?.ma_hoa_don) return
  const url = `https://beeclothes.vn/hoa-don/${props.hoaDon.ma_hoa_don}`
  try {
    await QRCode.toCanvas(qrCanvas.value, url, { width: 80, margin: 1 })
  } catch (err) {
    console.error('QR Error:', err)
  }
}

watch(
  () => props.hoaDon?.ma_hoa_don,
  () => nextTick(generateQR),
  { immediate: true },
)
</script>

<style>
.invoice-a4 {
  width: 190mm;
  min-height: 277mm;
  padding: 12mm;
  background: white;
  font-family: 'DejaVu Sans', Arial, sans-serif;
  font-size: 10.5pt;
  color: #000;
  box-sizing: border-box;
  line-height: 1.5;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8mm;
  padding-bottom: 4mm;
  border-bottom: 1.5px solid #000;
}

.company-info h1 {
  margin: 0 0 3mm;
  font-size: 17pt;
  font-weight: bold;
}

.company-info p {
  margin: 1.5mm 0;
  font-size: 9.5pt;
}

.qr-code canvas {
  width: 20mm;
  height: 20mm;
  border: 1px solid #000;
}

.title {
  text-align: center;
  font-size: 15pt;
  font-weight: bold;
  margin: 6mm 0 2mm;
  text-transform: uppercase;
}

.invoice-id {
  text-align: center;
  font-size: 11pt;
  margin-bottom: 6mm;
}

.section {
  margin-bottom: 7mm;
}

.section h3 {
  font-size: 11.5pt;
  font-weight: bold;
  margin: 0 0 2mm;
  padding-bottom: 1.5mm;
  border-bottom: 1px solid #000;
}

.info-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 10.5pt;
}

.info-table td {
  padding: 2mm 0;
  vertical-align: top;
}

.info-table td:first-child {
  width: 35%;
  font-weight: bold;
  padding-right: 10mm;
}

.product-table {
  width: 100%;
  border-collapse: collapse;
  margin: 3mm 0;
  font-size: 10pt;
}

.product-table th,
.product-table td {
  border: 1px solid #000;
  padding: 3mm 3.5mm;
  text-align: center;
}

.product-table th {
  background: #f8f8f8;
  font-weight: bold;
  font-size: 10.5pt;
}

.product-table td.text-start {
  text-align: left;
}

.summary-section {
  margin: 10mm 0 8mm;
}

.summary-table {
  width: 55%;
  margin-left: auto;
  border-collapse: collapse;
  font-size: 11pt;
}

.summary-table td {
  padding: 2.5mm 0;
  border-bottom: 1px dashed #aaa;
}

.summary-table td:first-child {
  text-align: left;
  font-weight: 500;
}

.summary-table td:last-child {
  text-align: right;
  width: 40%;
}

.total-row td {
  border-bottom: 2px solid #000;
  padding-top: 4mm;
  font-size: 12pt;
}

.signature {
  display: flex;
  justify-content: space-between;
  margin-top: 15mm;
  font-size: 10pt;
}

.sign-box {
  text-align: center;
  width: 48%;
}

.sign-box p:first-child {
  margin-bottom: 20mm;
  font-weight: bold;
}

.sign-line {
  font-style: italic;
  color: #666;
  font-size: 9.5pt;
}

.footer {
  text-align: center;
  margin-top: 10mm;
  font-size: 9.5pt;
  color: #444;
}
</style>
