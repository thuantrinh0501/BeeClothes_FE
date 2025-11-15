// src/service/diaChiService.js
const PROXY = 'https://api.codetabs.com/v1/proxy?quest='
const BASE = 'https://provinces.open-api.vn/api'

// ⚡ Hàm fetch trả về UTF-8 chính xác
async function fetchUtf8Json(url) {
  const response = await fetch(url)
  const buffer = await response.arrayBuffer()
  const text = new TextDecoder('utf-8').decode(buffer)
  return JSON.parse(text)
}

export default {
  async getTinh() {
    const data = await fetchUtf8Json(`${PROXY}${BASE}/p/`)
    return data
  },

  async getQuan(maTinh) {
    const data = await fetchUtf8Json(`${PROXY}${BASE}/p/${maTinh}?depth=2`)
    return data
  },

  async getXa(maQuan) {
    const data = await fetchUtf8Json(`${PROXY}${BASE}/d/${maQuan}?depth=2`)
    return data
  },
}
