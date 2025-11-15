<template>
  <div class="card shadow-sm border-0 mb-4">
    <div class="card-header bg-secondary text-white fw-semibold">🧾 Bộ lọc tìm kiếm</div>

    <div class="card-body">
      <div class="row g-3">
        <!-- Tên sản phẩm -->
        <div class="col-md-4">
          <label class="form-label fw-semibold">Tên sản phẩm</label>
          <input
            v-model="localFilter.ten_san_pham"
            type="text"
            class="form-control"
            placeholder="Nhập tên sản phẩm..."
            @input="emitFilter"
          />
        </div>

        <!-- Chất liệu -->
        <div class="col-md-2">
          <label class="form-label fw-semibold">Chất liệu</label>
          <select v-model="localFilter.chat_lieu" class="form-select" @change="emitFilter">
            <option value="">Tất cả</option>
            <option v-for="c in chatLieuOptions" :key="c.id" :value="c.ten_chat_lieu">
              {{ c.ten_chat_lieu }}
            </option>
          </select>
        </div>

        <!-- Nhà sản xuất -->
        <div class="col-md-2">
          <label class="form-label fw-semibold">Nhà sản xuất</label>
          <select v-model="localFilter.nha_san_xuat" class="form-select" @change="emitFilter">
            <option value="">Tất cả</option>
            <option v-for="n in nhaSXOptions" :key="n.id" :value="n.ten_nha_san_xuat">
              {{ n.ten_nha_san_xuat }}
            </option>
          </select>
        </div>

        <!-- Màu sắc -->
        <div class="col-md-2">
          <label class="form-label fw-semibold">Màu sắc</label>
          <select v-model="localFilter.mau_sac" class="form-select" @change="emitFilter">
            <option value="">Tất cả</option>
            <option v-for="m in mauSacOptions" :key="m.id" :value="m.ten_mau_sac">
              {{ m.ten_mau_sac }}
            </option>
          </select>
        </div>

        <!-- Kích cỡ -->
        <div class="col-md-2">
          <label class="form-label fw-semibold">Kích cỡ</label>
          <select v-model="localFilter.kich_co" class="form-select" @change="emitFilter">
            <option value="">Tất cả</option>
            <option v-for="k in kichCoOptions" :key="k.id" :value="k.ten_kich_co">
              {{ k.ten_kich_co }}
            </option>
          </select>
        </div>

        <!-- Trạng thái -->
        <div class="col-md-2">
          <label class="form-label fw-semibold">Trạng thái</label>
          <select v-model="localFilter.trang_thai" class="form-select" @change="emitFilter">
            <option value="">Tất cả</option>
            <option value="Đang bán">Đang bán</option>
            <option value="Ngừng bán">Ngừng bán</option>
          </select>
        </div>
      </div>

      <!-- Các nút chức năng -->
      <div class="mt-4 text-end">
        <button class="btn btn-secondary me-2" @click="resetFilter">
          <i class="bi bi-arrow-counterclockwise"></i> Đặt lại bộ lọc
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import axios from 'axios'

const props = defineProps({
  modelValue: Object, // dùng v-model để đồng bộ với ProductList
})
const emit = defineEmits(['update:modelValue', 'reset'])

const localFilter = ref({ ...props.modelValue })

// --- Load dữ liệu dynamic từ API ---
const chatLieuOptions = ref([])
const nhaSXOptions = ref([])
const mauSacOptions = ref([])
const kichCoOptions = ref([])

onMounted(async () => {
  try {
    const [resCL, resNSX, resMau, resKC] = await Promise.all([
      axios.get('http://localhost:5000/api/chat-lieu'),
      axios.get('http://localhost:5000/api/nhasanxuat'),
      axios.get('http://localhost:5000/api/mau-sac'),
      axios.get('http://localhost:5000/api/kichco'),
    ])
    chatLieuOptions.value = resCL.data
    nhaSXOptions.value = resNSX.data
    mauSacOptions.value = resMau.data
    kichCoOptions.value = resKC.data
  } catch (err) {
    console.error('❌ Lỗi tải dữ liệu bộ lọc', err)
  }
})

// Khi filter cha thay đổi
watch(
  () => props.modelValue,
  (newVal) => {
    localFilter.value = { ...newVal }
  },
)

// Emit khi nhập/đổi giá trị
const emitFilter = () => {
  emit('update:modelValue', localFilter.value)
}

// Reset bộ lọc
const resetFilter = () => {
  localFilter.value = {
    ten_san_pham: '',
    chat_lieu: '',
    nha_san_xuat: '',
    mau_sac: '',
    kich_co: '',
    trang_thai: '',
  }
  emit('update:modelValue', localFilter.value)
  emit('reset')
}
</script>

<style scoped>
.card-header {
  font-size: 1rem;
}
.form-label {
  font-size: 0.9rem;
  font-weight: 600;
}
</style>
