import axios from '@/config/axios'
import khachHangService from '@/service/khachHangService'

const API_URL = '/phieu-giam-gia'

/**
 * Helper: Tính trạng thái hiển thị (đồng bộ với backend)
 * - "sap-dien-ra": chưa tới ngày bắt đầu (trangThai = 0)
 * - "dang-dien-ra": đang trong khoảng (trangThai = 1)
 * - "da-ket-thuc": đã qua ngày kết thúc (trangThai = 2)
 */
const tinhTrangThaiHienThi = (ngayBatDau, ngayKetThuc) => {
  if (!ngayBatDau || !ngayKetThuc) return 'unknown'

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const start = new Date(ngayBatDau)
  start.setHours(0, 0, 0, 0)

  const end = new Date(ngayKetThuc)
  end.setHours(23, 59, 59, 999)

  if (today < start) {
    return 'sap-dien-ra' // trangThai = 0
  } else if (today > end) {
    return 'da-ket-thuc' // trangThai = 2
  } else {
    return 'dang-dien-ra' // trangThai = 1
  }
}

/**
 * Helper: Kiểm tra phiếu có hiệu lực thực tế không
 */
const isHieuLucThucTe = (phieu) => {
  if (!phieu || phieu.trang_thai !== 2) return false

  const today = new Date().setHours(0, 0, 0, 0)
  const start = new Date(phieu.ngay_bat_dau).setHours(0, 0, 0, 0)
  const end = new Date(phieu.ngay_ket_thuc).setHours(23, 59, 59, 999)

  return today >= start && today <= end
}

/**
 * Helper: Chuyển đổi text trạng thái sang số
 */
const convertTrangThaiToNumber = (trangThaiText) => {
  const statusMap = {
    'sap-dien-ra': 0,
    'dang-dien-ra': 1,
    'da-ket-thuc': 2
  }
  return statusMap[trangThaiText]
}

/**
 * Helper: Chuyển đổi số trạng thái sang text
 */
const convertTrangThaiToText = (trangThaiNumber) => {
  const statusMap = {
    0: 'sap-dien-ra',
    1: 'dang-dien-ra',
    2: 'da-ket-thuc'
  }
  return statusMap[trangThaiNumber] || 'unknown'
}

export default {
  // 1. LẤY DANH SÁCH - TỰ ĐỘNG CHỌN /filter HOẶC /search
  getAll(page = 0, size = 10, filters = {}) {
    const { search, trangThai, giaMax, ngayBatDau, ngayKetThuc } = filters

    // Nếu có filter nâng cao → dùng /filter
    if (trangThai || ngayBatDau || ngayKetThuc || (giaMax != null && giaMax < 10000000)) {
      const params = { page, size }

      if (search?.trim()) params.search = search.trim()
      
      // ✅ Chuyển đổi trạng thái text sang số
      if (trangThai) {
        const statusNumber = convertTrangThaiToNumber(trangThai)
        if (statusNumber !== undefined) {
          params.trangThai = statusNumber
        }
      }
      
      if (ngayBatDau) params.tuNgay = ngayBatDau
      if (ngayKetThuc) params.denNgay = ngayKetThuc
      if (giaMax != null && giaMax < 10000000) params.giaTriMax = giaMax

      return axios.get(`${API_URL}/filter`, { params })
    }

    // Ngược lại: tìm kiếm đơn giản
    return axios.get(API_URL, {
      params: { page, size, search: search?.trim() || '' }
    })
  },

  // 2. LỌC NÂNG CAO
  getAllWithFilters(filters) {
    // ✅ Chuyển đổi trạng thái nếu có
    if (filters.trangThai && typeof filters.trangThai === 'string') {
      filters.trangThai = convertTrangThaiToNumber(filters.trangThai)
    }
    return axios.get(`${API_URL}/filter`, { params: filters })
  },

  // 3. LẤY CHI TIẾT
  getById(id) {
    return axios.get(`${API_URL}/${id}`)
  },

  // 4. THÊM / CẬP NHẬT - BACKEND TỰ ĐỘNG TÍNH TRẠNG THÁI
  async save(data, id = null) {
    const ten = data.ten_phieu_giam_gia?.toString().trim()
    const ma = data.ma_phieu_giam_gia?.trim()

    // Kiểm tra tên trùng (trừ chính nó khi cập nhật)
    if (ten) {
      const checkTen = await this.checkTenPhieuTrung(ten, id)
      if (checkTen?.data?.exists) {
        throw new Error('Tên phiếu giảm giá đã tồn tại! Vui lòng chọn tên khác.')
      }
    }

    // Kiểm tra mã trùng (nếu có nhập mã)
    if (ma) {
      const checkMa = await this.checkMaExists(ma)
      if (checkMa?.data?.exists && (!id || data.ma_phieu_giam_gia !== data.originalMa)) {
        throw new Error('Mã phiếu giảm giá đã tồn tại! Vui lòng chọn mã khác.')
      }
    }

    const isCaNhan = Number(data.loai_phieu_giam_gia) === 1

    // ✅ KHÔNG GỬI trang_thai - Backend tự động tính dựa trên ngày
    const payload = {
      ma_phieu_giam_gia: ma || '',
      ten_phieu_giam_gia: ten || '',
      loai_phieu_giam_gia: Number(data.loai_phieu_giam_gia) || 0,
      gia_tri_giam: Number(data.gia_tri_giam) || 0,
      dieu_kien_toi_thieu: data.dieu_kien_toi_thieu ? Number(data.dieu_kien_toi_thieu) : 0,
      dieu_kien_toi_da: data.dieu_kien_toi_da ? Number(data.dieu_kien_toi_da) : 0,
      so_luong_dung: data.so_luong_dung ? Number(data.so_luong_dung) : null,
      ngay_bat_dau: data.ngay_bat_dau || null,
      ngay_ket_thuc: data.ngay_ket_thuc || null,
      loai_giam: Number(data.loai_giam) || 0,
      // ❌ KHÔNG GỬI trang_thai
      ...(isCaNhan && {
        id_khach_hang: Array.isArray(data.khach_hang_ids) ? data.khach_hang_ids : []
      })
    }

    console.log('✅ Payload gửi backend (không có trang_thai):', payload)

    if (id) {
      return axios.put(`${API_URL}/update/${id}`, payload)
    } else {
      return axios.post(`${API_URL}/add`, payload)
    }
  },

  // 5. XÓA
  delete(id) {
    return axios.delete(`${API_URL}/delete/${id}`)
  },

  // 6. ĐỔI TRẠNG THÁI - CHỈ CHO PHÉP 0 ↔ 1
  async toggleStatus(id) {
    try {
      // Backend sẽ kiểm tra: chỉ cho phép toggle khi trạng thái = 0 hoặc 1
      // Nếu trạng thái = 2 (đã kết thúc), backend sẽ throw error
      const response = await axios.get(`${API_URL}/change-status/${id}`)
      return response
    } catch (error) {
      // Ném lại lỗi để component xử lý
      throw error
    }
  },

  // 7. XUẤT EXCEL
  exportExcel() {
    return axios.get(`${API_URL}/export-excel`, { responseType: 'blob' })
  },

  // 8. GỬI EMAIL VOUCHER
  sendVoucherEmail(maPhieuGiamGia, khachHangIds) {
    return axios.post(`${API_URL}/send-voucher`, {
      maPhieuGiamGia,
      khachHangIds
    })
  },

  // 9. TẠO MÃ TỰ ĐỘNG
  generateMaPhieu() {
    return axios.get(`${API_URL}/gen-ma`)
  },

  // 10. KIỂM TRA MÃ TRÙNG
  checkMaExists(ma) {
    if (!ma?.trim()) return Promise.resolve({ data: { exists: false } })
    return axios.get(`${API_URL}/check-ma/${encodeURIComponent(ma.trim())}`)
  },

  // 11. LẤY KHÁCH HÀNG
  getKhachHang(page = 0, size = 100, search = '') {
    return khachHangService.getAll(page, size, search)
  },

  // 12. KIỂM TRA TÊN TRÙNG
  async checkTenPhieuTrung(ten, currentId = null) {
    if (!ten || !ten.toString().trim()) {
      return { data: { exists: false } }
    }

    const trimmedTen = ten.toString().trim()
    const params = { ten: trimmedTen }

    if (currentId !== null && currentId !== undefined && currentId !== '') {
      params.id = currentId
    }

    try {
      const response = await axios.get(`${API_URL}/check-ten`, { params })
      return response
    } catch (error) {
      console.error('Lỗi kiểm tra tên phiếu:', error)
      return { data: { exists: false } }
    }
  },

  // 13. CẬP NHẬT TRẠNG THÁI TỰ ĐỘNG CHO TẤT CẢ PHIẾU (Admin)
  async capNhatTrangThaiTatCa() {
    try {
      const response = await axios.post(`${API_URL}/cap-nhat-trang-thai`)
      return response
    } catch (error) {
      console.error('Lỗi cập nhật trạng thái tự động:', error)
      throw error
    }
  },

  // 14. HELPER: Tính trạng thái hiển thị (dùng trong component)
  tinhTrangThaiHienThi,

  // 15. HELPER: Kiểm tra hiệu lực thực tế
  isHieuLucThucTe,

  // 16. HELPER: Chuyển đổi trạng thái
  convertTrangThaiToNumber,
  convertTrangThaiToText,

  // 17. HELPER: Lấy tên trạng thái hiển thị
  getTenTrangThai(trangThai) {
    const trangThaiMap = {
      0: 'Sắp diễn ra',
      1: 'Đang diễn ra',
      2: 'Đã kết thúc',
      'sap-dien-ra': 'Sắp diễn ra',
      'dang-dien-ra': 'Đang diễn ra',
      'da-ket-thuc': 'Đã kết thúc'
    }
    return trangThaiMap[trangThai] || 'Không xác định'
  },

  // 18. HELPER: Lấy class CSS cho badge trạng thái
  getTrangThaiClass(trangThai) {
    const classMap = {
      0: 'badge-warning',      // Sắp diễn ra - vàng
      1: 'badge-success',      // Đang diễn ra - xanh
      2: 'badge-secondary',    // Đã kết thúc - xám
      'sap-dien-ra': 'badge-warning',
      'dang-dien-ra': 'badge-success',
      'da-ket-thuc': 'badge-secondary'
    }
    return classMap[trangThai] || 'badge-default'
  }
}