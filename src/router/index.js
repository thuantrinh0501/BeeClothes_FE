import ThemSanPham from '@/components/sanpham/ThemSanPham.vue'
import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

// 1. LAZY LOAD VIEWS
const LoginView = () => import('../views/Login.vue')
const TrangChuView = () => import('../views/TrangChu.vue')
const ThongKeView = () => import('../views/ThongKe.vue')
const QuanLySanPhamView = () => import('../views/QuanlySanPham.vue')
const ChiTietSanPhamView = () => import('../views/ChiTietSanPham.vue')
const BienTheSanPhamView = () => import('../views/BienThe.vue')
const KichThuocView = () => import('../views/KichCo.vue')
const ChatLieuView = () => import('../views/ChatLieu.vue')
const DanhMucView = () => import('../views/DanhMuc.vue')
const NhaSanXuatView = () => import('../views/NhaSanXuat.vue')
const MauSacView = () => import('../views/MauSac.vue')
const CoAoView = () => import('../views/CoAo.vue')
const TayAoView = () => import('../views/TayAo.vue')
const KieuDangView = () => import('../views/KieuDang.vue')
const HoaTietView = () => import('../views/HoaTiet.vue')
const HoaDonView = () => import('../views/HoaDon.vue')
const ChiTietHoaDon = () => import('@/components/hoadon/ChiTietHoaDon.vue')
const GiamGiaListView = () => import('@/views/GiamGiaList.vue')
const KhachHangView = () => import('@/views/KhachHang.vue')
const ThemGiamGia = () => import('@/components/giamgia/ThemGiamGia.vue')
const NhanVienList = () => import('@/views/NhanVienList.vue')
const NhanVienAddEdit = () => import('@/views/NhanVienAddEdit.vue')
const Unauthorized = () => import('@/views/Unauthorized.vue')
const BanTaiQuayView = () => import('@/views/BanTaiQuay.vue')

// 2. ĐỊNH NGHĨA CÁC ROUTES VỚI META ROLE
const routes = [
  { path: '/', redirect: { name: 'Login' } },
  { path: '/login', name: 'Login', component: LoginView },
  {
    path: '/unauthorized',
    name: 'Unauthorized',
    component: Unauthorized,
    meta: { requiresAuth: false },
  },

  // Trang chủ
  {
    path: '/home',
    name: 'Home',
    component: TrangChuView,
    meta: { requiresAuth: true },
  },

  // Bán hàng tại quầy (giữ trạng thái khi chuyển trang)
  {
    path: '/ban-tai-quay',
    name: 'BanHang',
    component: BanTaiQuayView,
    meta: {
      title: 'Bán hàng tại quầy',
      icon: 'fas fa-shopping-cart',
      keepAlive: true, // ✅ giữ trạng thái
    },
  },

  // QUẢN LÝ SẢN PHẨM
  {
    path: '/products',
    name: 'Sản Phẩm',
    component: QuanLySanPhamView,
    meta: { requiresAuth: true },
  },
  {
    path: '/chitietsanpham',
    name: 'Chi Tiết Sản Phẩm',
    component: ChiTietSanPhamView,
    meta: { requiresAuth: true },
  },
  {
    path: '/bienthe',
    name: 'Biến thể sản phẩm',
    component: BienTheSanPhamView,
    meta: { requiresAuth: true },
  },
  {
    path: '/bienthe/:id',
    name: 'Biến thể sản phẩm theo sản phẩm',
    component: BienTheSanPhamView,
    props: true,
    meta: { requiresAuth: true },
  },

  // Thêm / sửa sản phẩm (Chỉ QUAN_LY)
  {
    path: '/products/add',
    name: 'Thêm Sản Phẩm',
    component: ThemSanPham,
    meta: { requiresAuth: true, roles: ['QUAN_LY'] },
  },
  {
    path: '/products/edit/:id',
    name: 'Chỉnh Sửa Sản Phẩm',
    component: ThemSanPham,
    props: true,
    meta: { requiresAuth: true, roles: ['QUAN_LY'] },
  },

  // Thuộc tính sản phẩm (Chỉ QUAN_LY)
  {
    path: '/sizes',
    name: 'Kích Cỡ',
    component: KichThuocView,
    meta: { requiresAuth: true, roles: ['QUAN_LY'] },
  },
  {
    path: '/materials',
    name: 'Chất Liệu',
    component: ChatLieuView,
    meta: { requiresAuth: true, roles: ['QUAN_LY'] },
  },
  {
    path: '/categorys',
    name: 'Danh Mục',
    component: DanhMucView,
    meta: { requiresAuth: true, roles: ['QUAN_LY'] },
  },
  {
    path: '/producer',
    name: 'Nhà Sản Xuất',
    component: NhaSanXuatView,
    meta: { requiresAuth: true, roles: ['QUAN_LY'] },
  },
  {
    path: '/colors',
    name: 'Màu Sắc',
    component: MauSacView,
    meta: { requiresAuth: true, roles: ['QUAN_LY'] },
  },
  {
    path: '/collars',
    name: 'Cổ Áo',
    component: CoAoView,
    meta: { requiresAuth: true, roles: ['QUAN_LY'] },
  },
  {
    path: '/sleeves',
    name: 'Tay Áo',
    component: TayAoView,
    meta: { requiresAuth: true, roles: ['QUAN_LY'] },
  },
  {
    path: '/kieudang',
    name: 'Kiểu Dáng',
    component: KieuDangView,
    meta: { requiresAuth: true, roles: ['QUAN_LY'] },
  },
  {
    path: '/hoatiet',
    name: 'Hoa Tiết',
    component: HoaTietView,
    meta: { requiresAuth: true, roles: ['QUAN_LY'] },
  },

  // Thống kê (Chỉ QUAN_LY)
  {
    path: '/thong-ke',
    name: 'Thống Kê',
    component: ThongKeView,
    meta: { requiresAuth: true, roles: ['QUAN_LY'] },
  },

  // Hóa đơn
  {
    path: '/hoa-don/danh-sach',
    name: 'Quản Lý Hóa Đơn',
    component: HoaDonView,
    meta: { requiresAuth: true },
  },
  {
    path: '/hoa-don/them-moi',
    name: 'Thêm Hóa Đơn',
    component: HoaDonView,
    meta: { requiresAuth: true },
  },
  {
    path: '/hoa-don/update/:id',
    name: 'Chỉnh Sửa Hóa Đơn',
    component: HoaDonView,
    meta: { requiresAuth: true },
  },
  {
    path: '/hoa-don/chi-tiet/:id',
    name: 'Chi Tiết Hóa Đơn',
    component: ChiTietHoaDon,
    props: true,
    meta: { requiresAuth: true },
  },

  // Phiếu giảm giá (Chỉ QUAN_LY)
  {
    path: '/phieu-giam-gia',
    name: 'GiamGia',
    component: GiamGiaListView,
    meta: {
      requiresAuth: true,
      roles: ['QUAN_LY'],
      title: 'Phiếu giảm giá',
      icon: 'fas fa-percent',
    },
  },
  {
    path: '/phieu-giam-gia/add',
    name: 'ThemGiamGia',
    component: ThemGiamGia,
    meta: { requiresAuth: true, roles: ['QUAN_LY'], title: 'Thêm phiếu giảm giá' },
  },
  {
    path: '/phieu-giam-gia/edit/:id',
    name: 'SuaGiamGia',
    component: ThemGiamGia,
    props: true,
    meta: { requiresAuth: true, roles: ['QUAN_LY'], title: 'Sửa phiếu giảm giá' },
  },

  // Nhân viên (Chỉ QUAN_LY)
  {
    path: '/nhan-vien',
    name: 'NhanVienList',
    component: NhanVienList,
    meta: { requiresAuth: true, roles: ['QUAN_LY'], title: 'Nhân viên', icon: 'fas fa-user-tie' },
  },
  {
    path: '/nhan-vien/add',
    name: 'NhanVienAdd',
    component: NhanVienAddEdit,
    meta: { requiresAuth: true, roles: ['QUAN_LY'], title: 'Thêm nhân viên' },
  },
  {
    path: '/nhan-vien/edit/:id',
    name: 'NhanVienEdit',
    component: NhanVienAddEdit,
    props: true,
    meta: { requiresAuth: true, roles: ['QUAN_LY'], title: 'Sửa nhân viên' },
  },

  // Khách hàng (Cả 2 role)
  {
    path: '/khach-hang',
    name: 'KhachHang',
    component: KhachHangView,
    meta: { requiresAuth: true, title: 'Khách hàng' },
  },
  {
    path: '/khach-hang/them',
    name: 'KhachHangAdd',
    component: () => import('@/components/khachhang/KhachHangAddEdit.vue')
  },
  {
    path: '/khach-hang/sua/:id',
    name: 'KhachHangEdit',
    component: () => import('@/components/khachhang/KhachHangAddEdit.vue')
  },
]

// 3. TẠO ROUTER INSTANCE
const router = createRouter({
  history: createWebHistory(),
  routes,
})

// ✅ ROUTE GUARD VỚI PHÂN QUYỀN
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  const token = authStore.token
  const userRole = authStore.role

  // Nếu vào trang login mà đã login rồi → đưa về home
  if (to.name === 'Login' && token) return next({ name: 'Home' })

  // Kiểm tra yêu cầu đăng nhập
  if (to.meta.requiresAuth && !token) return next({ name: 'Login' })

  // Kiểm tra phân quyền role
  if (to.meta.roles && !to.meta.roles.includes(userRole)) {
    console.warn(`⛔ User role "${userRole}" không có quyền truy cập route "${to.name}"`)
    return next({ name: 'Unauthorized' })
  }

  next()
})

export default router
