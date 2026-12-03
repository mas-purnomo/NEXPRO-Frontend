import http from '@/utils/request/geeker'

export interface DashboardData {
  volume_kontrak?: number | null
  material_diterima?: number | null
  opname_lapangan?: number | null
  ratio_material_percent?: number | null
  progress_percent?: number | null
  projects?: Record<string, unknown>[] | null
  materials?: Record<string, unknown>[] | null
  recent_material_receipts?: Record<string, unknown>[] | null
  recent_opname_reports?: Record<string, unknown>[] | null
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

export interface ProjectAssignment {
  id: number
  project_id: number
  user_id: number
  role: string
  status: string
  created_at: string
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
  reporter_user_id?: number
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
  volume_kontrak_awal?: number
}

export const NexproAPI = {
  // Dashboard
  getDashboard: (params?: { project_id?: number; work?: string; material?: string; evaluation_date?: string }) =>
    http.get<DashboardData>('/api/nexpro/dashboard', params),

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

  // Master Material
  getMaterials: (params?: { active_only?: boolean; company_id?: number }) =>
    http.get<MasterMaterial[]>('/api/nexpro/master-materials', params),
  createMaterial: (data: Partial<MasterMaterial>) => http.post<MasterMaterial>('/api/nexpro/master-materials', data),

  // Pelaksana
  getPelaksana: (params?: { company_id?: number }) => http.get<Pelaksana[]>('/api/nexpro/pelaksana', params),
  createPelaksana: (data: Partial<Pelaksana>) => http.post<Pelaksana>('/api/nexpro/pelaksana', data),

  // Project Assignment
  getAssignments: (params?: { project_id?: number; user_id?: number }) =>
    http.get<ProjectAssignment[]>('/api/nexpro/assignments', params),
  createAssignment: (data: Partial<ProjectAssignment>) => http.post<ProjectAssignment>('/api/nexpro/assignments', data),

  // Material Transaksi (Terima / Opname)
  getMaterialTransactions: (params?: { project_id?: number; jenis?: string }) =>
    http.get<MaterialTransaction[]>('/api/nexpro/material-transactions', params),
  createMaterialTransaction: (data: Partial<MaterialTransaction>) =>
    http.post<MaterialTransaction>('/api/nexpro/material-transactions', data),

  // Progress Reports
  getProgressReports: (params?: { project_id?: number }) =>
    http.get<ProgressReport[]>('/api/nexpro/progress-reports', params),
  createProgressReport: (data: Partial<ProgressReport>) =>
    http.post<ProgressReport>('/api/nexpro/progress-reports', data),

  // Photo Documentation
  getPhotoDocumentation: () => http.get<PhotoDocumentation[]>('/api/nexpro/photo-documentation'),
  uploadPhoto: (params: FormData) => http.post<PhotoDocumentation>('/api/nexpro/photo-documentation', params),

  // RAB Items
  getRABItems: (params: { project_id: number }) => http.get<RABItem[]>('/api/nexpro/rab', params),
  createRABItem: (data: Partial<RABItem>) => http.post<RABItem>('/api/nexpro/rab', data),
  updateRABItem: (id: number, data: Partial<RABItem>) => http.put<RABItem>(`/api/nexpro/rab/${id}`, data),
}
