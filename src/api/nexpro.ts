import http from '@/utils/request/nexpro'

export interface CompanyProfile {
  id: number
  nama: string
  nama_pimpinan: string
  kontak: string
  alamat: string
  judul_laporan_riwayat: string
}

export interface DashboardSummary {
  satuan: string
  volume_rab: number
  material_diterima: number
  opname_lapangan: number
  selisih_material: number
  deviasi: number
  progress_percent: number | null
  pemanfaatan_material_percent: number | null
}

export interface DashboardItem {
  rab_item_id: number
  project_id: number
  kode_rab: string
  uraian: string
  jenis_pekerjaan?: string | null
  jenis_material?: string | null
  satuan: string
  volume_rab: number
  material_diterima: number
  opname_lapangan: number
  selisih_material: number
  deviasi: number
  progress_percent: number | null
  pemanfaatan_material_percent: number | null
  status: string
  status_penggunaan_material: string
}

export interface DashboardFilterResult {
  project_id: number | null
  pekerjaan_id: number | null
  material_id: number | null
  evaluation_date: string
  evaluation_date_source: string
}

export interface DashboardMonitoringItem {
  material_transaction_id: number
  tanggal_transaksi: string
  project_id: number
  project_nama: string
  rab_item_id: number
  kode_rab: string
  uraian: string
  jenis_pekerjaan?: string | null
  jenis_material?: string | null
  satuan: string
  material_diterima: number
  opname_id: number | null
  opname_lapangan: number | null
  selisih_material: number | null
  pemanfaatan_material_percent: number | null
  penghematan_material_percent: number | null
  status: string
  status_penggunaan_material: string
}

export interface DashboardMonitoringData {
  monitoring_date: string | null
  monitoring_date_source: string
  summary: DashboardSummary[]
  items: DashboardMonitoringItem[]
}

export interface DashboardData {
  // Lima KPI menggunakan evaluation_date pilihan pengguna.
  summary: DashboardSummary[]
  items: DashboardItem[]
  filters: DashboardFilterResult

  // Panel Monitoring memakai tanggal penerimaan terbaru sendiri.
  monitoring: DashboardMonitoringData

  // Properti kompatibilitas untuk modul Rekapitulasi lama.
  volume_kontrak?: number | null
  material_diterima?: number | null
  opname_lapangan?: number | null
  ratio_material_percent?: number | null
  progress_percent?: number | null
  projects?: Record<string, unknown>[] | null
}

export interface Project {
  id: number
  kode: string
  nama: string
  lokasi?: string
  status: 'Aktif' | 'Selesai' | 'Nonaktif'
  created_at?: string | null
  company_id: number
}

export interface MasterPekerjaan {
  id: number
  kode: string
  nama: string
  status: 'Aktif' | 'Nonaktif'
  created_at: string
  company_id?: number
}

export interface MasterMaterial {
  id: number
  kode: string
  nama: string
  satuan: string
  status: 'Aktif' | 'Nonaktif'
  created_at: string
  company_id?: number
  habis_pakai?: number
  rab_item_id?: number
  pekerjaan_id?: number
}

export interface Pelaksana {
  id: number
  kode_pelaksana: string
  nama: string
  email?: string
  no_telp?: string
  user_id?: number
  company_id: number
  created_at: string
  updated_at?: string
}

export interface PelaksanaInvitation {
  id: number
  pelaksana_id: number
  kode_pelaksana: string
  nama: string
  email: string
  status: string
  expires_at: string
  created_at: string
}

export interface CreatePelaksanaInvitationResponse {
  token: string
  nama: string
  email: string
  expires_at: string
}

export interface ProjectAssignment {
  id: number
  project_id: number
  user_id: number
  role?: string
  status: 'Aktif' | 'Nonaktif'
  created_at?: string
  project_kode?: string | null
  project_nama?: string | null
  user_nama?: string | null
  user_email?: string | null
}

export interface MaterialTransaction {
  id: number
  tanggal: string
  material: string
  satuan: string
  jenis: 'Masuk' | 'Keluar'
  jumlah: number
  keterangan?: string
  project_id?: number
  material_id?: number
  material_master_nama?: string
  rab_item_id?: number
  supplier?: string
  penerima?: string
  foto_surat_jalan?: string
  latitude?: number
  longitude?: number
  location_accuracy_m?: number
  photo_captured_at?: string
  location_captured_at?: string
  referensi?: string
  reporter_user_id?: number
}

export interface MaterialTransactionCreate {
  project_id: number
  rab_item_id: number
  tanggal: string
  jenis: 'Masuk'
  jumlah: number
  supplier: string
  penerima: string
  keterangan?: string
  foto_surat_jalan?: string
  latitude?: number
  longitude?: number
  location_accuracy_m?: number
  photo_captured_at?: string
  location_captured_at?: string
  referensi?: string
}

export interface OpnameTransactionEligible {
  material_transaction_id: number
  project_id: number
  project_nama: string
  tanggal_transaksi: string
  jenis_material: string
  satuan: string
  jumlah_diterima: number
  referensi?: string | null
  pemasok?: string | null
  penerima?: string | null
  uraian_pekerjaan: string
  jenis_pekerjaan: string
}

export interface OpnameLapangan {
  id: number
  material_transaction_id: number
  project_id: number
  project_nama?: string
  jenis_pekerjaan: string
  uraian_pekerjaan: string
  jenis_material: string
  satuan: string
  referensi?: string | null
  opname_pekerjaan: number
  pemasok?: string | null
  penerima?: string | null
  foto_bukti_opname: string
  keterangan?: string | null
  latitude: number
  longitude: number
  location_accuracy_m: number
  photo_captured_at: string
  location_captured_at: string
  reporter_user_id: number
  created_at: string
}

export interface OpnameLapanganCreate {
  project_id: number
  jenis_pekerjaan: string
  material_transaction_id: number
  opname_pekerjaan: number
  foto_bukti_opname: string
  latitude: number
  longitude: number
  location_accuracy_m: number
  photo_captured_at: string
  location_captured_at: string
  keterangan?: string
}
export interface ProgressReport {
  id: number
  tanggal: string
  pekerjaan: string
  lokasi?: string
  volume: number
  satuan: string
  keterangan?: string
  project_id?: number
  rab_item_id?: number
  reporter_user_id?: number
}

export interface PhotoDocumentation {
  id: number
  photo_path: string
  photo_sha256: string
  original_filename?: string
  lokasi?: string
  keterangan?: string
  received_at: string
}

export interface RABItem {
  id: number
  project_id: number
  kode_item: string
  uraian: string
  satuan: string
  volume_kontrak: number
  created_at: string
  pekerjaan_id?: number
  material_id?: number
  project_kode?: string
  pekerjaan_kode?: string
  material_kode?: string
  volume_kontrak_awal?: number
  status?: 'Aktif' | 'Nonaktif'
  konfirmasi_perubahan_identitas?: boolean
  alasan_perubahan?: string
}

export interface NexproNotification {
  id: number
  event_type: 'material_received' | 'field_opname'
  title: string
  message: string
  project_id: number | null
  project_nama: string | null
  is_read: boolean
  created_at: string
  read_at: string | null
}

export interface NotificationCenterData {
  items: NexproNotification[]
  unread_count: number
}
export const NexproAPI = {
  // Notifications
  getNotifications: (params?: { limit?: number }) =>
    http.get<NotificationCenterData>('/api/nexpro/notifications', params, {
      loading: false,
      cancel: false,
      suppressGlobalError: true,
    }),
  markNotificationRead: (id: number) =>
    http.put<{ id: number; is_read: boolean }>(`/api/nexpro/notifications/${id}/read`, {}),
  markAllNotificationsRead: () => http.post<{ updated: number }>('/api/nexpro/notifications/read-all', {}),
  // Dashboard
  getDashboard: (params?: {
    project_id?: number
    pekerjaan_id?: number
    material_id?: number
    evaluation_date?: string
  }) => http.get<DashboardData>('/api/nexpro/dashboard', params),

  // Project
  getProjects: (params?: { active_only?: boolean }) => http.get<Project[]>('/api/nexpro/projects', params),
  getProject: (id: number) => http.get<Project>(`/api/nexpro/projects/${id}`),
  createProject: (data: { nama: string; lokasi?: string }) => http.post<Project>('/api/nexpro/projects', data),
  updateProject: (id: number, data: Partial<Project>) => http.put<Project>(`/api/nexpro/projects/${id}`, data),
  deleteProject: (id: number) => http.delete<void>(`/api/nexpro/projects/${id}`),

  // Master Pekerjaan
  getPekerjaan: (params?: { active_only?: boolean; company_id?: number }) =>
    http.get<MasterPekerjaan[]>('/api/nexpro/master-pekerjaan', params),
  createPekerjaan: (data: Partial<MasterPekerjaan>) => http.post<MasterPekerjaan>('/api/nexpro/master-pekerjaan', data),
  updatePekerjaan: (id: number, data: Partial<MasterPekerjaan>) =>
    http.put<MasterPekerjaan>(`/api/nexpro/master-pekerjaan/${id}`, data),
  deletePekerjaan: (id: number) => http.delete<void>(`/api/nexpro/master-pekerjaan/${id}`),

  // Master Material
  getMaterials: (params?: { active_only?: boolean; company_id?: number }) =>
    http.get<MasterMaterial[]>('/api/nexpro/master-materials', params),
  createMaterial: (data: Partial<MasterMaterial>) => http.post<MasterMaterial>('/api/nexpro/master-materials', data),
  updateMaterial: (id: number, data: Partial<MasterMaterial>) =>
    http.put<MasterMaterial>(`/api/nexpro/master-materials/${id}`, data),
  deleteMaterial: (id: number) => http.delete<void>(`/api/nexpro/master-materials/${id}`),

  // Pelaksana
  getPelaksana: (params?: { company_id?: number }) => http.get<Pelaksana[]>('/api/nexpro/pelaksana', params),
  createPelaksana: (data: Partial<Pelaksana>) => http.post<Pelaksana>('/api/nexpro/pelaksana', data),
  updatePelaksana: (id: number, data: Partial<Pelaksana>) => http.put<Pelaksana>(`/api/nexpro/pelaksana/${id}`, data),
  deletePelaksana: (id: number) => http.delete<void>(`/api/nexpro/pelaksana/${id}`),

  createPelaksanaInvitation: (pelaksanaId: number) =>
    http.post<CreatePelaksanaInvitationResponse>(`/api/nexpro/pelaksana/${pelaksanaId}/invitation`),
  getPelaksanaInvitations: () => http.get<PelaksanaInvitation[]>('/api/nexpro/pelaksana/invitations'),
  revokePelaksanaInvitation: (invitationId: number) =>
    http.delete<void>(`/api/nexpro/pelaksana/invitations/${invitationId}`),

  // Project Assignment
  getAssignments: (params?: { project_id?: number; user_id?: number }) =>
    http.get<ProjectAssignment[]>('/api/nexpro/assignments', params),
  createAssignment: (data: { project_id: number; user_id: number }) =>
    http.post<{ id: number; project_id: number; user_id: number; status: 'Aktif' | 'Nonaktif' }>(
      '/api/nexpro/assignments',
      data
    ),
  updateAssignment: (id: number, data: { status: 'Aktif' | 'Nonaktif' }) =>
    http.put<{ id: number; status: 'Aktif' | 'Nonaktif' }>(`/api/nexpro/assignments/${id}`, data),

  // Material Transaksi (Terima / Opname)
  getMaterialTransactions: (params?: { project_id?: number; jenis?: string }) =>
    http.get<MaterialTransaction[]>('/api/nexpro/material-transactions', params),
  createMaterialTransaction: (data: MaterialTransactionCreate) =>
    http.post<MaterialTransaction>('/api/nexpro/material-transactions', data),

  // Opname Lapangan
  getOpnameTransactionsEligible: (params: { project_id: number }) =>
    http.get<OpnameTransactionEligible[]>('/api/nexpro/opname-lapangan/transactions-eligible', params),
  getOpnameLapangan: (params: { project_id: number }) =>
    http.get<OpnameLapangan[]>('/api/nexpro/opname-lapangan', params),
  createOpnameLapangan: (data: OpnameLapanganCreate) => http.post<{ id: number }>('/api/nexpro/opname-lapangan', data),
  // Progress Reports
  getProgressReports: (params?: { project_id?: number }) =>
    http.get<ProgressReport[]>('/api/nexpro/progress-reports', params),
  createProgressReport: (data: Partial<ProgressReport>) =>
    http.post<ProgressReport>('/api/nexpro/progress-reports', data),

  // Photo Documentation
  getPhotoDocumentation: () => http.get<PhotoDocumentation[]>('/api/nexpro/photo-documentation'),
  uploadPhoto: (params: FormData) =>
    http.post<PhotoDocumentation>('/api/nexpro/photo-documentation', params, { cancel: false }),

  getTransactionPhoto: (transactionId: number) =>
    http.get<Blob>(`/api/nexpro/photo-documentation/transaction/${transactionId}/photo`, undefined, {
      responseType: 'blob',
      cancel: false,
      loading: false,
    }),

  // RAB Items
  getRABItems: (params: { project_id: number }) => http.get<RABItem[]>('/api/nexpro/rab', params),
  createRABItem: (data: Partial<RABItem>) => http.post<RABItem>('/api/nexpro/rab', data),
  updateRABItem: (id: number, data: Partial<RABItem>) => http.put<RABItem>(`/api/nexpro/rab/${id}`, data),
  deleteRABItem: (id: number) =>
    http.delete<{ id: number; archived: boolean; status?: string }>(`/api/nexpro/rab/${id}`),

  // Company Profile
  getCompanyProfile: () => http.get<CompanyProfile>('/api/nexpro/company/profile'),
  updateCompanyProfile: (data: Pick<CompanyProfile, 'nama' | 'nama_pimpinan' | 'kontak'>) =>
    http.put<CompanyProfile>('/api/nexpro/company/profile', data),
}
