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

window.MPK_CENTER = [6.097299, 116.162812];

window.MPK_CATEGORIES = {
  pintu:        { label: 'Entrances',            short: 'M', color: '#12263f' },
  pentadbiran:  { label: 'Administration',            short: 'P', color: '#c8102e' },
  jabatan:      { label: 'Academic departments',       short: 'J', color: '#0b6e6e' },
  kuliah:       { label: 'Classrooms & labs',  short: 'K', color: '#5b3fa0' },
  perpustakaan: { label: 'Library',           short: 'L', color: '#9a5b00' },
  kafeteria:    { label: 'Cafeteria',              short: 'F', color: '#b4442a' },
  dewan:        { label: 'Halls & seminar rooms',  short: 'D', color: '#1f5fae' },
  surau:        { label: 'Prayer rooms',                  short: 'S', color: '#2e7d4f' },
  tandas:       { label: 'Toilets',                 short: 'T', color: '#4a5a6a' },
  parkir:       { label: 'Parking',    short: 'R', color: '#566573' },
  luar:         { label: 'Outer campus',            short: 'H', color: '#8a2d6b' }
};

window.MPK_LOCATIONS = [];

/* Tugasan ujian kebolehgunaan (rujuk cadangan penyelia, bahagian 3D). */
window.MPK_TASKS = [
  { id: 'perpustakaan', label: 'Find the Library' },
  { id: 'jph',          label: 'Find the Department of Tourism and Hospitality' },
  { id: 'raflesia',     label: 'Find Raflesia Hall (Dewan Raflesia)' },
  { id: 'surau',        label: 'Find the Prayer Room (Surau)' },
  { id: 'kafeteria',    label: 'Find the Cafeteria' }
];
