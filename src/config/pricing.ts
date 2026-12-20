export interface PricingPlan {
  id: 'bos' | 'pelaksana'
  name: string
  description: string
  monthlyPriceIdr: number | null
  annualDiscountPercent: number | null
  features: string[]
}

export const pricingConfig = {
  currency: {
    primary: 'IDR',
    secondary: 'USD',
    exchangeRateIdrPerUsd: 17200 as number | null,
    exchangeRateUpdatedAt: '2026-12-17' as string | null,
  },

  pelaksanaRequiresActiveBos: true,

  plans: [
    {
      id: 'bos',
      name: 'Bos',
      description: 'Lisensi utama pemilik perusahaan.',
      monthlyPriceIdr: 397000,
      annualDiscountPercent: 40,
      features: [
        'Dashboard pengendalian proyek',
        'Manajemen data proyek',
        'Pengelolaan Informasi Pekerjaan (RAB)',
        'Manajemen data Pelaksana',
        'Undangan dan pengelolaan akun Pelaksana',
        'Monitoring penerimaan material',
        'Monitoring opname pekerjaan',
        'Rekapitulasi dan laporan proyek',
        'Personalisasi identitas perusahaan',
        'Manajemen langganan dan akun',
      ],
    },
    {
      id: 'pelaksana',
      name: 'Pelaksana',
      description: 'Lisensi tambahan personel lapangan.',
      monthlyPriceIdr: 198000,
      annualDiscountPercent: 40,
      features: [
        'Melihat data proyek perusahaan yang aktif',
        'Melihat informasi pekerjaan dan RAB',
        'Mencatat penerimaan material',
        'Mencatat jumlah opname pekerjaan',
        'Melihat riwayat pencatatan sesuai hak akses',
        'Mengakses rekapitulasi pekerjaan sesuai kewenangan',
        'Memperbarui data operasional yang menjadi tanggung jawabnya',
      ],
    },
  ] satisfies PricingPlan[],
}
