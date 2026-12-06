const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '')

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('sipustaka_token')
  const isForm = options.body instanceof FormData
  const headers = { Accept: 'application/json', ...(options.headers || {}) }
  if (token) headers.Authorization = `Bearer ${token}`
  if (options.body && !isForm && typeof options.body !== 'string') {
    headers['Content-Type'] = 'application/json'
    options = { ...options, body: JSON.stringify(options.body) }
  }
  if (isForm) delete headers['Content-Type']

  let response
  try {
    response = await fetch(`${API_URL}${path.startsWith('/') ? path : `/${path}`}`, { ...options, headers })
  } catch {
    throw new Error('Tidak dapat terhubung ke server Laravel. Pastikan server API sedang berjalan.')
  }

  const contentType = response.headers.get('content-type') || ''
  const payload = contentType.includes('application/json') ? await response.json().catch(() => ({})) : null
  if (!response.ok) {
    if (response.status === 401 && path !== '/login' && path !== '/register') {
      localStorage.removeItem('sipustaka_token')
      localStorage.removeItem('sipustaka_user')
      window.dispatchEvent(new Event('sipustaka:unauthorized'))
    }
    const validation = payload?.errors ? Object.values(payload.errors).flat().join(' ') : ''
    const messages = {401:'Email atau password salah atau sesi login telah berakhir.',403:'Akses ditolak. Anda tidak memiliki hak untuk melakukan tindakan ini.',404:'Data atau endpoint tidak ditemukan.',409:'Data tidak dapat diproses karena terjadi konflik.'}
    throw new Error(validation || payload?.message || messages[response.status] || `Terjadi kesalahan (${response.status}).`)
  }
  return payload ?? response
}

export const getData = (result) => result?.data?.data ?? result?.data ?? result
