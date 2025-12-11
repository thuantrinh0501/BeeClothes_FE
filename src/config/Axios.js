// src/config/axios.js
import axios from 'axios'
import { useAuthStore } from '../stores/auth'

const instance = axios.create({
    baseURL: 'http://localhost:8080/api',
    timeout: 30000,
    withCredentials: false,
    headers: {
        'Content-Type': 'application/json; charset=UTF-8'
    }
})

// Request Interceptor
instance.interceptors.request.use((config) => {
    // ✅ BỎ QUA nếu là Cloudinary - KHÔNG thêm Authorization header
    if (config.url && config.url.includes('cloudinary.com')) {
        console.log('⏭️ Skip Authorization cho Cloudinary:', config.url)
        return config
    }

    // ✅ Thêm token cho các API backend
    const authStore = useAuthStore()
    authStore.loadAuth() // load token từ tab hiện tại
    const token = authStore.token

    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }

    if (config.data instanceof FormData) {
        delete config.headers['Content-Type']
    } else {
        config.headers['Content-Type'] = 'application/json; charset=UTF-8'
    }

    console.log('📤 Request:', config.method.toUpperCase(), config.url, 'Token:', token ? '✅' : '❌')

    return config
}, (error) => {
    console.error('❌ Request Error:', error)
    return Promise.reject(error)
})

// Response Interceptor
instance.interceptors.response.use(
    (response) => {
        console.log('✅ Response:', response.config.method.toUpperCase(), response.config.url, 'Status:', response.status)
        return response
    },
    (error) => {
        if (error.response) {
            console.error('❌ Response Error:', error.response.status, error.response.data)
            
            // Xử lý lỗi 401 - Token hết hạn hoặc không hợp lệ
            if (error.response.status === 401) {
                const authStore = useAuthStore()
                authStore.clearAuth()
                
                // Có thể redirect về trang login nếu cần
                // window.location.href = '/login'
                
                console.warn('⚠️ Token không hợp lệ hoặc đã hết hạn, đã xóa auth')
            }
        } else if (error.request) {
            console.error('❌ No Response:', error.request)
        } else {
            console.error('❌ Error:', error.message)
        }
        
        return Promise.reject(error)
    }
)

export default instance