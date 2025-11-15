// src/services/khachHangService.js
import axios from '@/config/Axios'

const API_URL = '/khach-hang' // Đảm bảo khớp với Controller

export default {
  // Lấy danh sách + phân trang + tìm kiếm
  getAll(page = 0, size = 10, search = '') {
    return axios.get(API_URL, {
      params: { page, size, search },
    })
  },

  // Lấy chi tiết theo ID
  getById(id) {
    return axios.get(`${API_URL}/${id}`)
  },

  // Thêm hoặc Sửa (dùng chung /add)
  save(khachHang, id = null) {
    const formData = new FormData()

    // Nếu có ID → sửa, không thì thêm
    if (id) {
      formData.append('id', id)
    }

    // Duyệt tất cả các field, chỉ append nếu không null/undefined
    for (const key in khachHang) {
      const value = khachHang[key]
      if (value !== null && value !== undefined && value !== '') {
        // Xử lý đặc biệt với ngày (nếu backend nhận String)
        if (key === 'ngaySinh' && value) {
          formData.append(key, value) // Vue gửi yyyy-MM-dd → Spring nhận OK
        } else {
          formData.append(key, value)
        }
      }
    }

    // Gọi cùng 1 endpoint /add cho cả thêm và sửa
    return axios.post(`${API_URL}/add`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },

  // Xóa khách hàng
  delete(id) {
    return axios.delete(`${API_URL}/${id}`)
  },

  // Toggle trạng thái (bật/tắt)
  toggleStatus(id) {
    return axios.post(`${API_URL}/toggle/${id}`)
  },

  // Export Excel
  exportExcel(search = '') {
    return axios.get(`${API_URL}/export`, {
      params: { search },
      responseType: 'blob', // Quan trọng: nhận file
    })
  },
}
