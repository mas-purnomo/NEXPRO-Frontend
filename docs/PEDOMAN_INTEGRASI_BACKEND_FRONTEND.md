import os, zipfile, textwrap
import pypandoc

doc = r"""

# PEDOMAN INTEGRASI BACKEND–FRONTEND

## Standar Arsitektur, Pengembangan, dan Pemeliharaan CCP & NEXPRO

**Status:** Pedoman teknis internal
**Cakupan:** Frontend CCP dan Frontend NEXPRO beserta backend masing-masing
**Tujuan:** Menjaga konsistensi logika bisnis, kontrak API, struktur data, istilah, keamanan, dan kualitas integrasi selama pengembangan serta pemeliharaan.

---

## 1. Tujuan dan ruang lingkup

Dokumen ini menjadi acuan bersama bagi pengembang, pemelihara sistem, dan agen coding (termasuk Cline) ketika mengaudit, mengembangkan, mengintegrasikan, atau memperbaiki aplikasi CCP dan NEXPRO.

Pedoman ini berlaku untuk:

- Frontend yang hanya menyajikan informasi atau simulasi.
- Frontend operasional yang membaca dan mengubah data melalui API.
- Halaman hybrid yang menggabungkan konten informatif dengan fungsi operasional.
- Perubahan endpoint, schema, database, validasi, hak akses, dan tampilan yang berdampak pada integrasi.

**Penting:** pedoman dan proses kerja dapat digunakan bersama, tetapi CCP dan NEXPRO tetap merupakan produk dengan backend, domain bisnis, data, serta aturan masing-masing. Jangan menyamakan logika bisnis keduanya tanpa dasar kebutuhan dan implementasi yang sah.

## 2. Prinsip arsitektur utama

### 2.1 Backend adalah sumber kebenaran logika bisnis

Backend bertanggung jawab atas:

- Aturan dan proses bisnis.
- Validasi akhir seluruh data masuk.
- Otorisasi dan hak akses.
- Relasi dan integritas data.
- Perhitungan yang menjadi dasar keputusan sistem.
- Pembuatan identitas/kode yang menjadi tanggung jawab sistem.
- Penyimpanan dan perubahan status transaksi.
- Audit dan jejak perubahan jika disediakan oleh rancangan sistem.

Frontend tidak boleh menciptakan aturan bisnis alternatif, mengubah hasil perhitungan backend, atau menganggap suatu tindakan sah hanya karena kontrol UI mengizinkannya.

Validasi sederhana di frontend boleh dilakukan untuk membantu pengalaman pengguna, tetapi backend tetap wajib melakukan validasi otoritatif.

### 2.2 API adalah kontrak komunikasi

API menentukan bagaimana frontend berkomunikasi dengan backend. Kontrak API minimal menjelaskan:

- Endpoint dan HTTP method.
- Parameter path, query, dan header.
- Struktur request.
- Struktur response.
- Tipe data, field wajib, opsional, dan nullable.
- Format error dan status HTTP.
- Ketentuan autentikasi dan otorisasi.
- Efek samping dan aturan bisnis yang relevan.

API bukan pengganti dokumentasi aturan bisnis. Jika aturan bisnis tidak jelas dari endpoint/schema, periksa implementasi service, model/database, dan pengujian backend.

### 2.3 Frontend adalah lapisan presentasi dan interaksi

Frontend bertanggung jawab atas:

- Tampilan, navigasi, label, form, tabel, dan interaksi.
- Pengambilan serta penyajian data dari API.
- Validasi awal untuk kenyamanan pengguna.
- Pengelolaan state tampilan.
- Penanganan loading, empty state, error, dan keberhasilan.
- Penyajian hak akses sesuai informasi backend, tanpa menggantikan pemeriksaan backend.

Frontend tidak menjadi sumber kebenaran untuk data transaksi, status akun, hak akses, kode unik, atau perhitungan bisnis.

### 2.4 Database menyimpan keadaan sistem

Database menyimpan data dan relasi yang digunakan backend. Struktur database, constraint, foreign key, indeks, transaksi, serta migrasi harus diperiksa sebelum mengubah perilaku yang bergantung pada data.

Jangan menyimpulkan relasi hanya dari nama field atau tampilan form. Buktikan melalui model, schema, query/service, constraint, dan data aktual yang relevan.

## 3. Klasifikasi halaman frontend

Setiap halaman harus diklasifikasikan sebelum integrasi.

### 3.1 Presentation

Halaman informatif atau visual yang tidak menjalankan transaksi operasional. Contoh: Tentang Aplikasi, FAQ, panduan, atau halaman Pricing yang hanya menampilkan paket dan harga informatif.

- Tidak wajib memanggil API operasional.
- Konten dapat berasal dari file/config frontend atau CMS jika memang digunakan.
- Interaksi visual seperti tab, accordion, kalkulator ilustratif, atau perbandingan paket dapat berjalan di frontend.
- Jangan menyebut data ilustratif sebagai data aktual pelanggan.

### 3.2 Operational

Halaman yang membaca atau mengubah data operasional. Contoh: login, pengelolaan proyek, master data, transaksi, pelanggan, pesanan, pembayaran, atau tagihan aktual.

- Wajib menggunakan API backend yang sesuai.
- Request dan response harus mengikuti kontrak.
- Validasi dan otorisasi akhir dilakukan backend.
- Kegagalan API tidak boleh ditutupi dengan data palsu.

### 3.3 Hybrid

Halaman yang menggabungkan informasi statis dan fungsi operasional. Contoh: halaman Pricing yang menampilkan informasi paket sekaligus tombol berlangganan.

- Konten paket dapat bersifat informatif.
- Pemesanan, pembayaran, aktivasi, dan status langganan aktual harus diproses backend.
- Tandai dengan jelas bagian informasi dan bagian transaksi.

**Aturan klasifikasi:** kebutuhan fungsi, bukan nama halaman, menentukan apakah API diperlukan.

## 4. Kontrak API dan dokumentasi

### 4.1 Sumber kontrak

Gunakan sumber sesuai teknologi backend:

- FastAPI: dokumentasi OpenAPI yang dihasilkan aplikasi, umumnya tersedia pada `/openapi.json` dan `/docs` jika tidak dinonaktifkan.
- Framework lain: spesifikasi OpenAPI/Swagger atau dokumentasi kontrak resmi yang digunakan proyek.
- Implementasi route/controller, schema/DTO, service/use-case, model, dan pengujian backend tetap menjadi sumber pemeriksaan ketika dokumentasi tidak lengkap.

OpenAPI menggambarkan kontrak yang diekspos, tetapi belum tentu menjelaskan seluruh aturan bisnis atau efek samping. Audit implementasi backend untuk hal tersebut.

### 4.2 Checklist setiap endpoint

Untuk setiap endpoint yang digunakan frontend, catat:

| Elemen            | Pertanyaan pemeriksaan                                    |
| ----------------- | --------------------------------------------------------- |
| Modul             | Endpoint milik modul apa?                                 |
| Method & path     | GET/POST/PUT/PATCH/DELETE dan URL-nya apa?                |
| Authentication    | Apakah token/sesi diperlukan?                             |
| Authorization     | Peran atau akses apa yang dibutuhkan?                     |
| Request           | Field apa yang dikirim?                                   |
| Required/nullable | Field mana wajib, opsional, atau boleh null?              |
| Response          | Bentuk respons sukses seperti apa?                        |
| Error             | Status dan format error apa yang mungkin muncul?          |
| Business rule     | Aturan apa yang dijalankan backend?                       |
| Side effect       | Data/status apa yang dibuat atau diubah?                  |
| Tests             | Pengujian backend apa yang membuktikan perilaku tersebut? |

### 4.3 Jangan menebak kontrak

- Jangan mengarang endpoint berdasarkan pola nama.
- Jangan mengubah nama field request/response tanpa bukti.
- Jangan mengirim `null` untuk field opsional jika backend membedakan `null` dengan field yang tidak dikirim.
- Jangan mengasumsikan response selalu berupa array atau selalu memiliki pembungkus `data`.
- Jangan mengasumsikan DELETE tersedia hanya karena halaman memiliki tombol hapus.
- Jangan mengasumsikan kode dibuat otomatis sebelum implementasi backend membuktikannya.
- Jangan menganggap schema saja cukup untuk memahami seluruh proses bisnis.

Jika kontrak tidak lengkap atau bertentangan dengan kebutuhan, catat temuan dan minta keputusan sebelum mengubah backend.

## 5. Kamus data dan konsistensi istilah

Setiap produk harus mempunyai kamus istilah/domain sendiri. Kamus ini menjadi acuan label UI, nama field, dokumentasi, laporan, dan komunikasi tim.

Setiap istilah idealnya memiliki:

- Nama resmi.
- Definisi bisnis.
- Entitas/modul pemilik.
- Field/API terkait.
- Aturan sumber atau cara pembentukannya.
- Label yang ditampilkan.
- Sinonim yang dilarang atau perlu dihindari.

Contoh struktur kamus:

| Istilah resmi       | Definisi                                     | Entitas pemilik     | Catatan                             |
| ------------------- | -------------------------------------------- | ------------------- | ----------------------------------- |
| Nama Proyek         | Nama proyek yang dikelola                    | Project             | Bukan kode proyek                   |
| Kode Proyek         | Identitas proyek sesuai aturan backend       | Project             | Cara pembentukan harus diverifikasi |
| Jenis Pekerjaan     | Kategori pekerjaan                           | Master pekerjaan    | Definisi mengikuti domain produk    |
| Jenis Material      | Kategori material                            | Master material     | Tidak otomatis sama dengan stok     |
| Informasi Pekerjaan | Pemetaan item pekerjaan dalam konteks proyek | RAB/entitas terkait | Definisi final mengikuti backend    |

Contoh di atas adalah ilustrasi struktur kamus, bukan pernyataan bahwa semua field atau relasi sudah tersedia pada implementasi produk.

**Aturan:** istilah bisnis yang sama harus digunakan konsisten dalam menu, judul halaman, form, tabel, notifikasi, laporan, dan dokumentasi. Jika istilah backend berbeda dari label pengguna, buat pemetaan eksplisit, bukan mengganti makna field.

## 6. Standar komunikasi API di frontend

Frontend sebaiknya memiliki satu lapisan komunikasi terpusat.

Struktur konseptual yang dapat disesuaikan dengan proyek:

```text
src/
  api/
    client.ts
    auth.ts
    projects.ts
    ...
  types/
    api/
  services/
  views/
  components/
```

Ketentuan:

1. Satu HTTP client bersama untuk konfigurasi base URL, timeout, header, token, dan penanganan error umum.
2. Modul API mengelompokkan endpoint berdasarkan domain.
3. Komponen halaman memanggil fungsi modul API, bukan menyusun URL secara tersebar.
4. Tipe TypeScript mengikuti kontrak backend, bukan dibuat berdasarkan tebakan tampilan.
5. Pisahkan tipe request, response, dan model tampilan bila bentuknya memang berbeda.
6. Transformasi response ke format tampilan harus eksplisit dan tidak mengubah makna data.
7. Penanganan 401, 403, 404, 409, 422, dan 5xx harus konsisten sesuai kebijakan aplikasi.
8. Jangan menyimpan rahasia atau kredensial server di bundle frontend.
9. Base URL dan konfigurasi lingkungan harus dikelola melalui mekanisme konfigurasi proyek.
10. Jangan membuat fallback data palsu pada halaman operasional saat API gagal.

Generator tipe dari OpenAPI boleh digunakan jika sesuai dengan toolchain proyek. Hasil generator harus diperiksa, versinya dikendalikan, dan tidak boleh menggantikan pemahaman terhadap kontrak.

## 7. Standar label, form, dan interaksi

- Label UI harus berasal dari kamus istilah produk.
- Field read-only harus benar-benar tidak dapat diedit oleh pengguna.
- Field yang dibuat backend tidak boleh dibuat ulang oleh frontend.
- Dropdown master harus mengambil sumber data yang benar dan menghormati relasi backend.
- Field turunan/auto-fill hanya boleh diterapkan jika aturan sumber dan relasinya telah diverifikasi.
- Form edit harus mengikuti kemampuan update endpoint.
- Tombol aksi hanya ditampilkan jika operasi didukung dan sesuai hak akses.
- Empty state harus dibedakan dari error pemuatan data.
- Loading, sukses, validasi, konflik, dan kegagalan harus memiliki pesan yang jelas.
- Jangan menghapus atau menyembunyikan data hanya karena tidak cocok dengan asumsi tampilan.

## 8. Keamanan dan hak akses

- Backend wajib memeriksa autentikasi dan otorisasi pada setiap operasi yang dilindungi.
- Menyembunyikan tombol di frontend bukan mekanisme keamanan.
- Frontend boleh menyesuaikan tampilan berdasarkan hak akses yang diberikan backend.
- Token dan sesi harus dikelola sesuai arsitektur keamanan proyek.
- Jangan mencatat password, token, secret, atau data sensitif ke log.
- Jangan menaruh secret backend di source frontend atau variabel build yang terekspos.
- Uji akses yang diizinkan dan ditolak untuk setiap peran relevan.
- Jangan mengubah aturan peran atau hak akses tanpa audit dampak.

## 9. Prosedur wajib sebelum perubahan

Setiap tugas integrasi atau pemeliharaan mengikuti urutan berikut:

1. **Tentukan ruang lingkup:** produk, modul, halaman, dan tujuan perubahan.
2. **Klasifikasikan halaman:** Presentation, Operational, atau Hybrid.
3. **Audit frontend:** route, komponen, API call, state, tipe, dan perilaku yang sudah ada.
4. **Audit backend:** route, schema, service, model, validasi, authorization, dan pengujian.
5. **Audit database:** tabel, kolom, constraint, relasi, indeks, dan migrasi terkait.
6. **Bandingkan kontrak:** temukan perbedaan aktual antara frontend dan backend.
7. **Catat temuan:** pisahkan fakta, dugaan, risiko, dan rekomendasi.
8. **Tentukan pemilik perubahan:** frontend saja atau backend dan frontend.
9. **Minta persetujuan** sebelum perubahan backend, database, kontrak API, atau aturan bisnis yang berdampak.
10. **Buat backup/branch** sesuai kebijakan repositori sebelum perubahan.
11. **Implementasikan perubahan terkecil** yang menyelesaikan masalah.
12. **Jalankan pengujian** dan laporkan bukti hasilnya.

Jangan mengubah kode hanya berdasarkan screenshot atau nama label. Tampilan adalah petunjuk, bukan bukti kontrak backend.

## 10. Prosedur integrasi per modul

Satu modul dinyatakan selesai jika:

- Kontrak endpoint telah diverifikasi.
- Field request dan response sesuai.
- Tipe data dan nullable sesuai.
- Label UI sesuai kamus istilah.
- Operasi CRUD sesuai kemampuan backend.
- Validasi backend dan frontend tidak bertentangan.
- Hak akses diuji.
- Loading, empty state, dan error diuji.
- Data hasil perubahan tetap benar setelah halaman dimuat ulang.
- Tidak ada data dummy yang menyamarkan kegagalan API.
- Build frontend dan pengujian backend terkait berhasil.
- Temuan yang belum selesai dicatat.

## 11. Strategi pengujian

### 11.1 Pengujian berlapis

| Lapisan                 | Fokus                                              |
| ----------------------- | -------------------------------------------------- |
| Backend unit/service    | Aturan bisnis dan perhitungan                      |
| Backend API             | Request, response, status, validasi, authorization |
| Frontend unit/component | Interaksi dan penyajian                            |
| Contract/integration    | Kesesuaian frontend dengan API                     |
| End-to-end              | Alur pengguna dari awal sampai akhir               |
| Regression              | Memastikan modul lain tidak rusak                  |

### 11.2 Skenario minimum

Untuk setiap modul operasional, uji:

- Data berhasil dimuat.
- Data kosong ditampilkan sebagai empty state.
- Server tidak tersedia.
- Token tidak valid atau kedaluwarsa.
- Pengguna tidak memiliki hak akses.
- Field wajib tidak dikirim.
- Tipe data salah.
- Data duplikat atau konflik.
- Operasi create/update/delete yang benar-benar didukung.
- Data hasil operasi tetap konsisten setelah reload.
- Pengguna/peran berbeda memperoleh akses sesuai aturan.

Jangan menyimpulkan integrasi berhasil hanya karena halaman tampil atau satu request berhasil.

## 12. Pengendalian perubahan dan kompatibilitas

Sebelum mengubah backend/API/database:

- Identifikasi semua frontend dan modul yang menggunakan kontrak tersebut.
- Periksa dampak terhadap request, response, tipe, validasi, dan relasi.
- Utamakan perubahan kompatibel ke belakang jika memungkinkan.
- Jika perubahan breaking diperlukan, rencanakan migrasi dan pembaruan seluruh consumer.
- Jangan menghapus field atau endpoint sebelum penggunaan dan dependensinya diaudit.
- Catat perubahan kontrak dan alasan bisnisnya.
- Jalankan regression test pada modul terdampak.

Perubahan database harus menggunakan mekanisme migrasi yang sesuai proyek, disertai backup bila diperlukan. Jangan mengedit database produksi secara langsung tanpa prosedur pemulihan.

## 13. Aturan kerja untuk Cline dan agen coding

Instruksi wajib:

1. Baca pedoman ini sebelum mengerjakan integrasi.
2. Tentukan repo dan folder kerja yang benar.
3. Jangan menganggap CCP dan NEXPRO memiliki kontrak atau logika bisnis yang sama.
4. Audit backend terlebih dahulu untuk tugas operasional.
5. Tampilkan temuan dan akar masalah sebelum mengubah kode.
6. Sebutkan file yang akan diubah dan alasannya.
7. Jangan mengubah backend, database, atau kontrak API tanpa persetujuan eksplisit.
8. Jangan menjalankan perintah berulang yang gagal; hentikan dan analisis penyebabnya.
9. Hindari perubahan luas yang tidak terkait ruang lingkup.
10. Buat backup atau gunakan branch sesuai kebijakan proyek.
11. Jalankan pemeriksaan/build/test yang relevan.
12. Laporkan file yang berubah, hasil pengujian, keterbatasan, dan pekerjaan yang belum selesai.
13. Jangan menyatakan berhasil tanpa output pengujian atau bukti yang dapat diperiksa.

## 14. Format laporan pekerjaan

Setiap pekerjaan integrasi sebaiknya dilaporkan dengan format:

```text
PRODUK:
MODUL/HALAMAN:
TUJUAN:

FAKTA BACKEND:
- Endpoint:
- Schema:
- Aturan bisnis:
- Relasi database:
- Hak akses:

KONDISI FRONTEND:
- API yang digunakan:
- Field dan tipe:
- Label:
- Perilaku saat ini:

TEMUAN:
- Ketidaksesuaian:
- Akar masalah:
- Risiko:

RENCANA:
- File yang akan diubah:
- Perubahan frontend:
- Perubahan backend (jika diperlukan):
- Persetujuan yang dibutuhkan:

HASIL:
- Pengujian:
- Build:
- Bukti:
- Catatan yang belum selesai:
```

## 15. Checklist pemeliharaan

### Sebelum mulai

- [ ] Repo dan branch benar.
- [ ] Pedoman dan kamus istilah dibaca.
- [ ] Halaman diklasifikasikan.
- [ ] Kontrak backend diperiksa.
- [ ] Relasi database diperiksa bila relevan.
- [ ] Dampak lintas modul diidentifikasi.
- [ ] Persetujuan perubahan diperoleh jika diperlukan.

### Sebelum menyelesaikan

- [ ] Frontend sesuai kontrak.
- [ ] Label dan istilah konsisten.
- [ ] Tidak ada logika bisnis duplikat di frontend.
- [ ] Error dan empty state dibedakan.
- [ ] Hak akses diuji.
- [ ] Data bertahan setelah reload.
- [ ] Tidak ada data dummy yang menutupi error.
- [ ] Build dan test relevan berhasil.
- [ ] Perubahan dan keterbatasan dilaporkan.
- [ ] Dokumentasi diperbarui jika kontrak berubah.

## 16. Tata kelola dokumen

- Simpan salinan dokumen ini pada folder `docs` masing-masing frontend CCP dan NEXPRO.
- Perbarui dokumen ketika standar integrasi bersama berubah.
- Kamus istilah dan kontrak API spesifik produk sebaiknya dipisahkan per produk agar tidak tercampur.
- Catat tanggal, alasan, dan ringkasan setiap revisi.
- Jika ada pertentangan antara dokumen ini dan implementasi backend aktual, jangan menebak. Audit implementasi, klarifikasi kebutuhan, lalu perbarui kontrak/dokumentasi melalui proses perubahan yang disetujui.

### Prinsip penutup

**Backend menentukan aturan sistem. API mendefinisikan kontrak komunikasi. Frontend menyajikan dan menjalankan interaksi berdasarkan kontrak tersebut. Database menjaga keadaan dan integritas data.**

Tidak semua halaman membutuhkan backend. Namun, setiap halaman yang menjalankan proses operasional wajib mengikuti kontrak backend yang telah diverifikasi.

Pedoman ini adalah standar proses dan arsitektur integrasi. Pedoman ini tidak menggantikan audit kode, kontrak API aktual, dokumentasi domain, atau persetujuan perubahan pada masing-masing produk.
"""

out_dir = "/mnt/data"
md_path = os.path.join(out_dir, "PEDOMAN_INTEGRASI_BACKEND_FRONTEND.md")
docx_path = os.path.join(out_dir, "PEDOMAN_INTEGRASI_BACKEND_FRONTEND.docx")
zip_path = os.path.join(out_dir, "PEDOMAN_INTEGRASI_CCP_NEXPRO.zip")

# Convert markdown to standalone Markdown output through pypandoc as required.

pypandoc.convert_text(doc, "md", format="md", outputfile=md_path, extra_args=["--standalone"])
pypandoc.convert_text(doc, "docx", format="md", outputfile=docx_path, extra_args=["--standalone"])

# Package identical copies at the two requested frontend docs locations.

ccp_entry = "CCP/frontend/docs/PEDOMAN_INTEGRASI_BACKEND_FRONTEND.md"
nexpro_entry = "nexpro-ui-test/docs/PEDOMAN_INTEGRASI_BACKEND_FRONTEND.md"
with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
zf.writestr(ccp_entry, open(md_path, "rb").read())
zf.writestr(nexpro_entry, open(md_path, "rb").read())

print("Berhasil membuat:")
print(md_path, os.path.getsize(md_path), "bytes")
print(docx_path, os.path.getsize(docx_path), "bytes")
print(zip_path, os.path.getsize(zip_path), "bytes")
