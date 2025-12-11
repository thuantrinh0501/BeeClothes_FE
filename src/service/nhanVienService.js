// src/services/nhanVienService.js
import axios from '@/config/axios'

const API_URL = '/nhan-vien' // Đảm bảo đúng với @RequestMapping("/api/nhan-vien")

export default {
  // 1. LẤY DANH SÁCH + PHÂN TRANG + TÌM KIẾM + LỌC NÂNG CAO
  getAll(page = 0, size = 10, search = '', filters = {}) {
    const params = new URLSearchParams()

    params.append('page', page)
    params.append('size', size)

    if (search?.trim()) {
      params.append('search', search.trim())
    }

    if (filters.quyen) params.append('quyen', filters.quyen)
    if (filters.trangThai !== undefined && filters.trangThai !== '') {
      params.append('trangThai', filters.trangThai)
    }
    if (filters.tinh) params.append('tinh', filters.tinh)

    return axios.get(API_URL, { params })
  },

  // 2. LẤY CHI TIẾT THEO ID
  getById(id) {
    if (!id) throw new Error('ID không hợp lệ')
    return axios.get(`${API_URL}/${id}`)
  },

  // 3. THÊM / SỬA – DÙNG FormData (ảnh + text)
  // 3. THÊM / SỬA – DÙNG FormData (ảnh + text)
save(nhanvien, id = null) {
  if (!nhanvien || typeof nhanvien !== 'object') {
    throw new Error('Dữ liệu nhân viên không hợp lệ')
  }

  // === HÀM CHUẨN HÓA NGÀY SINH KHÔNG BỊ TRỪ ===
  const normalizeDate = (dateStr) => {
    if (!dateStr) return ''
    // Nếu dateStr từ input type="date", giá trị luôn là "YYYY-MM-DD"
    return dateStr.slice(0, 10) // lấy đúng 10 ký tự, bỏ thời gian
  }
  
 const normalizeText = (str) => {
  if (!str) return ''
  return str.trim().normalize('NFC') // ✅ fix dấu tiếng Việt
}

  const formData = new FormData()

  const fields = {
    maNhanVien: nhanvien.maNhanVien?.trim() || '',
    tenNhanVien: nhanvien.tenNhanVien?.trim() || '',
    tenTaiKhoan: nhanvien.tenTaiKhoan?.trim() || '',
    canCuocCongDan: nhanvien.canCuocCongDan?.trim() || '',
    ngaySinh: normalizeDate(nhanvien.ngaySinh), // ✅ fix ngày sinh
    email: nhanvien.email?.trim() || '',
    soDienThoai: nhanvien.soDienThoai?.trim() || '',
    tenPhanQuyen: nhanvien.tenPhanQuyen?.trim() || '',
    diaChiCuThe: nhanvien.diaChiCuThe?.trim() || '',
    tinhThanhPho:
    typeof nhanvien.tinhThanhPho === 'object'
      ? normalizeText(nhanvien.tinhThanhPho.name)
      : normalizeText(nhanvien.tinhThanhPho),
  quanHuyen:
    typeof nhanvien.quanHuyen === 'object'
      ? normalizeText(nhanvien.quanHuyen.name)
      : normalizeText(nhanvien.quanHuyen),
  xaPhuong:
    typeof nhanvien.xaPhuong === 'object'
      ? normalizeText(nhanvien.xaPhuong.name)
      : normalizeText(nhanvien.xaPhuong),
}

  Object.entries(fields).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      formData.append(key, value)
    }
  })

  if (nhanvien.gioiTinh !== null && nhanvien.gioiTinh !== undefined) {
    // Gửi đúng kiểu number 1 = Nam, 0 = Nữ (chuẩn MySQL + Spring Boot)
formData.append('gioiTinh', nhanvien.gioiTinh ? '1' : '0')
  }

  if (nhanvien.anhNhanVien instanceof File) {
    formData.append('imageFile', nhanvien.anhNhanVien)
  }

  const config = {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 20000,
  }

  const url = id ? `${API_URL}/update/${id}` : `${API_URL}/add`
  const method = id ? axios.put : axios.post

  return method(url, formData, config)
},
// Trong nhanVienService
checkSoDienThoai(soDienThoai, excludeId = null) {
  if (!soDienThoai) throw new Error('Số điện thoại không hợp lệ')
  return axios.get(`${API_URL}/check-sdt`, {
    params: { soDienThoai, excludeId }
  })
},
  // 4. XÓA
  delete(id) {
    if (!id) throw new Error('ID không hợp lệ')
    return axios.delete(`${API_URL}/delete/${id}`)
  },

  // 5. ĐỔI TRẠNG THÁI
  toggleStatus(id) {
    if (!id) throw new Error('ID không hợp lệ')
    return axios.post(`${API_URL}/change-status/${id}`)
  },

  // 6. XUẤT EXCEL
  exportExcel() {
    return axios.get(`${API_URL}/export-excel`, {
      responseType: 'blob',
      timeout: 30000,
    })
  },

  // 7. SINH MÃ NHÂN VIÊN TỰ ĐỘNG: NV001, NV002...
  generateMaNhanVienAuto() {
    return axios.get(`${API_URL}/gen-ma-auto`)
  },

  // 8. SINH MÃ NV + TÊN TÀI KHOẢN TỪ HỌ TÊN: { maNhanVien: "NV003", tenTaiKhoan: "hieund001" }
  generateTaiKhoanVaMa(hoTen) {
    if (!hoTen?.trim()) {
      throw new Error('Họ tên không được để trống')
    }
    return axios.get(`${API_URL}/gen-taikhoan-ma`, {
      params: { hoTen: hoTen.trim() }
    })
  },
  // 9. SCAN CCCD TỪ ẢNH
scanCccd(file) {
  if (!file || !(file instanceof File)) {
    throw new Error('Vui lòng chọn ảnh CCCD')
  }

  const formData = new FormData()
  formData.append('cccdImage', file) // ĐÚNG TÊN FIELD

  return axios.post(`${API_URL}/scan-cccd`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 30000,
  })
}
}