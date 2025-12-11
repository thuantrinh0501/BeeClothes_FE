<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import { useToast } from 'vue-toastification'
import KhachHangFormFull from '@/components/khachhang/KhachHangForm.vue'

const route = useRoute()
const router = useRouter()
const toast = useToast()

const isEdit = !!route.params.id
const khachHang = ref<any>(null)

const loadData = async () => {
  if (!isEdit) return
  try {
    const { data } = await axios.get(`http://localhost:8080/api/khach-hang/${route.params.id}`)
    khachHang.value = data
  } catch (err) {
    toast.error('Không tìm thấy khách hàng!')
    router.push('/khach-hang')
  }
}

onMounted(loadData)
</script>

<template>
  <div class="container-fluid py-4 px-5">
    <div class="d-flex align-items-center mb-4">
      <button @click="router.push('/khach-hang')" class="btn btn-secondary me-3">
        <i class="fas fa-arrow-left"></i>
      </button>
      <h3 class="fw-bold text-secondary mb-0">
        {{ isEdit ? 'Sửa khách hàng' : 'Thêm khách hàng mới' }}
      </h3>
    </div>

    <div class="card border-0 shadow">
      <div class="card-body p-4">
        <KhachHangFormFull
          :khachHang="khachHang"
          :isEdit="isEdit"
          @saved="router.push('/khach-hang')"
          @cancel="router.push('/khach-hang')"
        />
      </div>
    </div>
  </div>
</template>
