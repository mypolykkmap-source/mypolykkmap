/*
 * MyPolyKKMap - data lokasi
 * ------------------------------------------------------------------
 * PENTING: Koordinat di bawah ialah ANGGARAN (placeholder) dan BUKAN
 * kedudukan sebenar Politeknik Kota Kinabalu (alamat: No. 4, Jalan
 * Politeknik, KKIP Barat, 88460 Kota Kinabalu). Ia mesti ditentukur:
 *   1. Buka index.html, pergi ke tab Peta > "Alat pasukan projek".
 *   2. Langkah 1: pindahkan seluruh kampus ke lokasi politeknik sebenar
 *      (tengah peta, atau tampal koordinat daripada Google Maps).
 *   3. Langkah 2: hidupkan "Mod penyelaras", seret setiap penanda ke
 *      bangunan sebenar (guna lapisan Satelit dan zum maksimum).
 *   4. Langkah 3: salin JSON yang dijana dan ganti nilai lat/lng di fail ini.
 *   5. Tukar  verified: true  bagi lokasi yang telah disahkan.
 */

/* PIN demo untuk Alat pasukan (kunci kemudahan sahaja, bukan keselamatan sebenar). Tukar sebelum diterbitkan. */
window.MPK_ADMIN_PIN = '1234';

window.MPK_CENTER = [6.0310, 116.1190];

window.MPK_CATEGORIES = {
  pintu:        { label: 'Pintu masuk',            short: 'M', color: '#12263f' },
  pentadbiran:  { label: 'Pentadbiran',            short: 'P', color: '#c8102e' },
  jabatan:      { label: 'Jabatan akademik',       short: 'J', color: '#0b6e6e' },
  kuliah:       { label: 'Bilik kuliah & makmal',  short: 'K', color: '#5b3fa0' },
  perpustakaan: { label: 'Perpustakaan',           short: 'L', color: '#9a5b00' },
  kafeteria:    { label: 'Kafeteria',              short: 'F', color: '#b4442a' },
  dewan:        { label: 'Dewan & bilik seminar',  short: 'D', color: '#1f5fae' },
  surau:        { label: 'Surau',                  short: 'S', color: '#2e7d4f' },
  tandas:       { label: 'Tandas',                 short: 'T', color: '#4a5a6a' },
  parkir:       { label: 'Tempat letak kereta',    short: 'R', color: '#566573' },
  luar:         { label: 'Kampus luar',            short: 'H', color: '#8a2d6b' }
};

window.MPK_LOCATIONS = [
  { id: 'pintu-utama',   name: 'Pintu Masuk Utama',                     cat: 'pintu',        lat: 6.0292, lng: 116.1190, oku: true,  verified: false,
    desc: 'Pintu masuk utama kampus. Titik permulaan yang sesuai untuk pelawat dan pelajar baharu.' },
  { id: 'kaunter',       name: 'Kaunter Pertanyaan',                    cat: 'pentadbiran',  lat: 6.0297, lng: 116.1192, oku: true,  verified: false,
    desc: 'Kaunter pertanyaan dan pendaftaran pelawat.' },
  { id: 'pentadbiran',   name: 'Bangunan Pentadbiran',                  cat: 'pentadbiran',  lat: 6.0302, lng: 116.1190, oku: true,  verified: false,
    desc: 'Pejabat pengarah, pejabat am dan urusan pelajar.' },
  { id: 'perpustakaan',  name: 'Perpustakaan',                          cat: 'perpustakaan', lat: 6.0306, lng: 116.1198, oku: true,  verified: false,
    desc: 'Perpustakaan politeknik: bahan rujukan, ruang belajar dan komputer.' },
  { id: 'raflesia',      name: 'Dewan Raflesia',                        cat: 'dewan',        lat: 6.0311, lng: 116.1185, oku: true,  verified: false,
    desc: 'Dewan utama untuk majlis rasmi, pendaftaran pelajar baharu dan program kampus.' },
  { id: 'bilik-seminar', name: 'Bilik Seminar',                         cat: 'dewan',        lat: 6.0312, lng: 116.1192, oku: false, verified: false,
    desc: 'Bilik seminar untuk bengkel dan pembentangan.' },
  { id: 'kafeteria',     name: 'Kafeteria',                             cat: 'kafeteria',    lat: 6.0306, lng: 116.1177, oku: true,  verified: false,
    desc: 'Kafeteria utama pelajar dan staf.' },
  { id: 'surau',         name: 'Surau',                                 cat: 'surau',        lat: 6.0301, lng: 116.1178, oku: true,  verified: false,
    desc: 'Surau untuk pelajar, staf dan pelawat.' },
  { id: 'jph',           name: 'Jabatan Pelancongan dan Hospitaliti',   cat: 'jabatan',      lat: 6.0318, lng: 116.1196, oku: false, verified: false,
    desc: 'Jabatan Pelancongan dan Hospitaliti (JPH): pejabat jabatan, bilik kuliah dan makmal.' },
  { id: 'jtmk',          name: 'Jabatan Teknologi Maklumat dan Komunikasi', cat: 'jabatan',  lat: 6.0322, lng: 116.1204, oku: false, verified: false,
    desc: 'CONTOH. Sahkan nama dan lokasi jabatan ini sebelum digunakan.' },
  { id: 'jp',            name: 'Jabatan Perdagangan',                   cat: 'jabatan',      lat: 6.0316, lng: 116.1207, oku: false, verified: false,
    desc: 'CONTOH. Sahkan nama dan lokasi jabatan ini sebelum digunakan.' },
  { id: 'jke',           name: 'Jabatan Kejuruteraan Elektrik',         cat: 'jabatan',      lat: 6.0326, lng: 116.1190, oku: false, verified: false,
    desc: 'CONTOH. Sahkan nama dan lokasi jabatan ini sebelum digunakan.' },
  { id: 'makmal-komputer', name: 'Makmal Komputer',                     cat: 'kuliah',       lat: 6.0323, lng: 116.1199, oku: false, verified: false,
    desc: 'CONTOH. Makmal komputer untuk amali dan kuliah berkomputer.' },
  { id: 'kuliah-a',      name: 'Bilik Kuliah Blok A',                   cat: 'kuliah',       lat: 6.0313, lng: 116.1202, oku: false, verified: false,
    desc: 'CONTOH. Kumpulan bilik kuliah. Gantikan dengan blok sebenar.' },
  { id: 'tandas-pentadbiran', name: 'Tandas (Bangunan Pentadbiran)',    cat: 'tandas',       lat: 6.0303, lng: 116.1195, oku: true,  verified: false,
    desc: 'Tandas awam termasuk tandas OKU.' },
  { id: 'tandas-kafeteria',   name: 'Tandas (Kafeteria)',               cat: 'tandas',       lat: 6.0307, lng: 116.1181, oku: false, verified: false,
    desc: 'Tandas berhampiran kafeteria.' },
  { id: 'parkir-utama',  name: 'Tempat Letak Kereta Utama',             cat: 'parkir',       lat: 6.0289, lng: 116.1196, oku: true,  verified: false,
    desc: 'Tempat letak kereta pelajar dan staf, termasuk petak OKU.' },
  { id: 'parkir-pelawat', name: 'Tempat Letak Kereta Pelawat',          cat: 'parkir',       lat: 6.0296, lng: 116.1183, oku: true,  verified: false,
    desc: 'Tempat letak kereta khas pelawat.' },
  { id: 'harumas',       name: "Bangunan Harum'mas (Kampus Luar)",      cat: 'luar',         lat: 6.0390, lng: 116.1260, oku: false, verified: false,
    desc: "Kampus luar politeknik. Lokasi ini PERLU diganti dengan koordinat sebenar." }
];

/* Tugasan ujian kebolehgunaan (rujuk cadangan penyelia, bahagian 3D). */
window.MPK_TASKS = [
  { id: 'perpustakaan', label: 'Cari Perpustakaan' },
  { id: 'jph',          label: 'Cari Jabatan Pelancongan dan Hospitaliti' },
  { id: 'raflesia',     label: 'Cari Dewan Raflesia' },
  { id: 'surau',        label: 'Cari Surau' },
  { id: 'kafeteria',    label: 'Cari Kafeteria' }
];
