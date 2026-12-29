export const SERVER_ENDPOINTS = {
  geeker: '/geeker',
  api: '/api',
}
// 字典缓存时间 30 天
export const DICT_CACHE_TIME = 1000 * 60 * 60 * 24 * 30

// 状态码提示信息
export const statusMessages: Record<number, string> = {
  400: 'Permintaan gagal! Silakan coba lagi nanti.',
  401: 'Sesi login berakhir! Silakan login kembali.',
  403: 'Akun Anda tidak memiliki akses!',
  404: 'Data atau halaman yang diminta tidak ditemukan!',
  405: 'Metode permintaan tidak valid! Silakan coba lagi.',
  408: 'Waktu permintaan habis! Silakan coba lagi.',
  500: 'Terjadi gangguan pada server!',
  502: 'Kesalahan gateway server!',
  503: 'Layanan sementara tidak tersedia!',
  504: 'Waktu tunggu gateway habis!',
}
