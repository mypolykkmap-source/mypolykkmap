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

window.MPK_LOCATIONS = [
  { id: 'pintu-utama',   name: 'Main Entrance',                     cat: 'pintu',        lat: 6.0292, lng: 116.1190, oku: true,  verified: false,
    desc: 'Main campus entrance. A good starting point for visitors and new students.' },
  { id: 'kaunter',       name: 'Enquiry Counter',                    cat: 'pentadbiran',  lat: 6.0297, lng: 116.1192, oku: true,  verified: false,
    desc: 'Enquiry counter and visitor registration.' },
  { id: 'pentadbiran',   name: 'Administration Building',                  cat: 'pentadbiran',  lat: 6.0302, lng: 116.1190, oku: true,  verified: false,
    desc: 'Director\'s office, general office and student affairs.' },
  { id: 'perpustakaan',  name: 'Library',                          cat: 'perpustakaan', lat: 6.0306, lng: 116.1198, oku: true,  verified: false,
    desc: 'Polytechnic library: reference materials, study space and computers.' },
  { id: 'raflesia',      name: 'Raflesia Hall (Dewan Raflesia)',                        cat: 'dewan',        lat: 6.0311, lng: 116.1185, oku: true,  verified: false,
    desc: 'Main hall for official events, new student registration and campus programmes.' },
  { id: 'bilik-seminar', name: 'Seminar Room',                         cat: 'dewan',        lat: 6.0312, lng: 116.1192, oku: false, verified: false,
    desc: 'Seminar room for workshops and presentations.' },
  { id: 'kafeteria',     name: 'Cafeteria',                             cat: 'kafeteria',    lat: 6.0306, lng: 116.1177, oku: true,  verified: false,
    desc: 'Main cafeteria for students and staff.' },
  { id: 'surau',         name: 'Prayer Room (Surau)',                                 cat: 'surau',        lat: 6.0301, lng: 116.1178, oku: true,  verified: false,
    desc: 'Prayer room for students, staff and visitors.' },
  { id: 'jph',           name: 'Department of Tourism and Hospitality',   cat: 'jabatan',      lat: 6.0318, lng: 116.1196, oku: false, verified: false,
    desc: 'Department of Tourism and Hospitality (JPH): department office, lecture rooms and labs.' },
  { id: 'jtmk',          name: 'Department of Information and Communication Technology', cat: 'jabatan',  lat: 6.0322, lng: 116.1204, oku: false, verified: false,
    desc: 'EXAMPLE. Confirm this department\'s name and location before use.' },
  { id: 'jp',            name: 'Department of Commerce',                   cat: 'jabatan',      lat: 6.0316, lng: 116.1207, oku: false, verified: false,
    desc: 'EXAMPLE. Confirm this department\'s name and location before use.' },
  { id: 'jke',           name: 'Department of Electrical Engineering',         cat: 'jabatan',      lat: 6.0326, lng: 116.1190, oku: false, verified: false,
    desc: 'EXAMPLE. Confirm this department\'s name and location before use.' },
  { id: 'makmal-komputer', name: 'Computer Lab',                     cat: 'kuliah',       lat: 6.0323, lng: 116.1199, oku: false, verified: false,
    desc: 'EXAMPLE. Computer lab for practicals and computer-based lectures.' },
  { id: 'kuliah-a',      name: 'Block A Lecture Rooms',                   cat: 'kuliah',       lat: 6.0313, lng: 116.1202, oku: false, verified: false,
    desc: 'EXAMPLE. A group of lecture rooms. Replace with the real block.' },
  { id: 'tandas-pentadbiran', name: 'Toilets (Administration Building)',    cat: 'tandas',       lat: 6.0303, lng: 116.1195, oku: true,  verified: false,
    desc: 'Public toilets including an accessible toilet.' },
  { id: 'tandas-kafeteria',   name: 'Toilets (Cafeteria)',               cat: 'tandas',       lat: 6.0307, lng: 116.1181, oku: false, verified: false,
    desc: 'Toilets near the cafeteria.' },
  { id: 'parkir-utama',  name: 'Main Car Park',             cat: 'parkir',       lat: 6.0289, lng: 116.1196, oku: true,  verified: false,
    desc: 'Car park for students and staff, including accessible bays.' },
  { id: 'parkir-pelawat', name: 'Visitor Car Park',          cat: 'parkir',       lat: 6.0296, lng: 116.1183, oku: true,  verified: false,
    desc: 'Car park reserved for visitors.' },
  { id: 'harumas',       name: "Harum'mas Building (Outer Campus)",      cat: 'luar',         lat: 6.0390, lng: 116.1260, oku: false, verified: false,
    desc: "Outer campus of the polytechnic. This position MUST be replaced with the real coordinates." }
];

/* Tugasan ujian kebolehgunaan (rujuk cadangan penyelia, bahagian 3D). */
window.MPK_TASKS = [
  { id: 'perpustakaan', label: 'Find the Library' },
  { id: 'jph',          label: 'Find the Department of Tourism and Hospitality' },
  { id: 'raflesia',     label: 'Find Raflesia Hall (Dewan Raflesia)' },
  { id: 'surau',        label: 'Find the Prayer Room (Surau)' },
  { id: 'kafeteria',    label: 'Find the Cafeteria' }
];
