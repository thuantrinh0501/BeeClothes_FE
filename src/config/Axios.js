// src/config/axios.js
import axios from 'axios'

const instance = axios.create({
    baseURL: 'http://localhost:8080/api',
    timeout: 30000,
    withCredentials: false
})

// === REQUEST INTERCEPTOR ===
instance.interceptors.request.use(
    (config) => {
        console.log('Request:', config.method.toUpperCase(), config.url)

        // Lấy token
        const token = localStorage.getItem('token')
        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }

        // TỰ ĐỘNG XỬ LÝ CONTENT-TYPE
        if (config.data instanceof FormData) {
            // Gửi file → multipart/form-data → KHÔNG set Content-Type (trình duyệt tự set + boundary)
            delete config.headers['Content-Type']
        } else {
            // Dữ liệu JSON → application/json
            config.headers['Content-Type'] = 'application/json'
        }

        return config
    },
    (error) => Promise.reject(error)
)

// === RESPONSE INTERCEPTOR ===
instance.interceptors.response.use(
    (response) => {
        console.log('Response:', response.status, response.config.url)
        return response
    },
    (error) => {
        if (error.response) {
            console.error('Response Error:', error.response.status, error.response.config?.url)
            console.error('Data:', error.response.data)
        } else if (error.request) {
            console.error('No Response:', error.request)
        } else {
            console.error('Error:', error.message)
        }
        return Promise.reject(error)
    }
)

export default instance