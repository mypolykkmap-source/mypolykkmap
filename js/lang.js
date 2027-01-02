/*
 * MyPolyKKMap - bahasa (English / Bahasa Melayu)
 * Teks asal aplikasi ialah Inggeris. Untuk menambah atau membetulkan terjemahan,
 * tambah baris dalam PAIRS: ['teks Inggeris', 'teks Melayu'].
 * Nama dan penerangan tempat yang ditaip oleh pentadbir tidak diterjemahkan.
 */
(function () {
  var PAIRS = [
    /* kepala, peta, menu */
    ['Smart Campus Navigation System · Politeknik Kota Kinabalu', 'Sistem Navigasi Kampus Pintar · Politeknik Kota Kinabalu'],
    ['Campus map', 'Peta kampus'], ['Search locations', 'Cari lokasi'], ['Where to?', 'Ke mana?'], ['Filter by category', 'Tapis ikut kategori'],
    ['Install MyPolyKKMap', 'Pasang MyPolyKKMap'], ["Add it to your phone's home screen. No app store needed.", 'Tambah ke skrin utama telefon anda. Tidak perlu gedung aplikasi.'],
    ['Install', 'Pasang'], ['Later', 'Kemudian'], ['Map tiles could not load. Check your internet connection.', 'Peta tidak dapat dimuatkan. Semak sambungan internet anda.'],
    ['My location', 'Lokasi saya'], ['Start live location', 'Mulakan lokasi langsung'], ['Live location is on', 'Lokasi langsung aktif'], ['Your location', 'Lokasi anda'],
    ['View whole campus', 'Lihat seluruh kampus'], ['Rotate map', 'Putar peta'], ['Rotate left', 'Putar ke kiri'], ['North up', 'Utara di atas'], ['Rotate right', 'Putar ke kanan'],
    ['Zoom in', 'Zum masuk'], ['Zoom out', 'Zum keluar'], ['Layers', 'Lapisan'], ['Street map (Esri)', 'Peta jalan (Esri)'], ['Satellite (for positioning)', 'Satelit (untuk penentuan kedudukan)'],
    ['Location list. Drag up or down, or press to open or close', 'Senarai lokasi. Seret ke atas atau ke bawah, atau tekan untuk buka atau tutup'],
    ['Location list', 'Senarai lokasi'], ['Map', 'Peta'], ['Scan', 'Imbas'], ['Menu', 'Menu'], ['‹ Menu', '‹ Menu'], ['Admin', 'Admin'], ['Main menu', 'Menu utama'],
    ['No matching places. Try other keywords.', 'Tiada tempat sepadan. Cuba kata kunci lain.'],
    /* kategori */
    ['All', 'Semua'], ['Departments', 'Jabatan'], ['Halls', 'Dewan'], ['Food', 'Makanan'], ['Prayer', 'Surau'], ['Toilets', 'Tandas'], ['Parking', 'Parkir'], ['Gate', 'Pintu'], ['Offices', 'Pejabat'], ['Classes', 'Kelas'], ['Library', 'Perpustakaan'], ['Outside', 'Luar'],
    /* kad lokasi dan arah */
    ['Accessible', 'Mesra OKU'], ['Position verified', 'Kedudukan disahkan'], ['Position not verified', 'Kedudukan belum disahkan'],
    ['Show Directions', 'Tunjuk Arah'], ["I'm Here", 'Saya Di Sini'], ['360° view', 'Paparan 360°'], ['Copy link', 'Salin pautan'], ['QR code', 'Kod QR'],
    ['Directions', 'Arah'], ['From', 'Dari'], ['My location (GPS)', 'Lokasi saya (GPS)'], ['Find walking route', 'Cari laluan berjalan'], ['Clear', 'Kosongkan'],
    ['Finding route...', 'Mencari laluan...'], ['You have arrived', 'Anda telah sampai'],
    ['Route based on OpenStreetMap data. Campus paths not yet mapped may be inaccurate.', 'Laluan berdasarkan data OpenStreetMap. Laluan kampus yang belum dipetakan mungkin tidak tepat.'],
    ['Close', 'Tutup'],
    /* imbas */
    ['Scan QR code', 'Imbas kod QR'], ['Point the camera at the QR code.', 'Halakan kamera pada kod QR.'], ['Not a MyPolyKKMap code.', 'Ini bukan kod MyPolyKKMap.'],
    ['Success! Opening the map...', 'Berjaya! Membuka peta...'], ['Camera permission needed.', 'Kebenaran kamera diperlukan.'],
    ["Camera not available. Use your phone's normal camera.", 'Kamera tidak tersedia. Guna kamera biasa telefon anda.'],
    ["Camera blocked. Allow the camera, or use your phone's normal camera.", 'Kamera disekat. Benarkan kamera, atau guna kamera biasa telefon anda.'],
    /* kebenaran */
    ['Allow', 'Benarkan'], ['Not now', 'Bukan sekarang'], ['Try again', 'Cuba lagi'], ['Allow location', 'Benarkan lokasi'],
    ['To show where you are, tap Allow, then choose Allow when your browser asks.', 'Untuk menunjukkan kedudukan anda, tekan Benarkan, kemudian pilih Allow apabila pelayar bertanya.'],
    ['Location is blocked', 'Lokasi disekat'],
    ["Tap the icon beside the web address, open Permissions or Site settings, and set Location to Allow. Check that your phone's Location is on too. Then tap Try again.", 'Tekan ikon di sebelah alamat web, buka Permissions atau Site settings, dan tetapkan Location kepada Allow. Pastikan Lokasi telefon anda juga dihidupkan. Kemudian tekan Cuba lagi.'],
    ['Allow motion sensors', 'Benarkan sensor gerakan'],
    ['To show which way you are facing, tap Allow, then choose Allow if you are asked.', 'Untuk menunjukkan arah anda menghadap, tekan Benarkan, kemudian pilih Allow jika ditanya.'],
    ['Motion sensors are blocked', 'Sensor gerakan disekat'],
    ["Android: open your browser's Site settings, then Motion sensors, and allow this site. iPhone: close the browser completely and open it again. Then tap Try again. The map still works without this.", 'Android: buka Site settings pelayar, kemudian Motion sensors, dan benarkan laman ini. iPhone: tutup pelayar sepenuhnya dan buka semula. Kemudian tekan Cuba lagi. Peta masih berfungsi tanpanya.'],
    ['Allow camera', 'Benarkan kamera'],
    ['To scan QR codes, tap Allow, then choose Allow when your browser asks.', 'Untuk mengimbas kod QR, tekan Benarkan, kemudian pilih Allow apabila pelayar bertanya.'],
    ['Camera is blocked', 'Kamera disekat'],
    ['Tap the icon beside the web address, open Permissions or Site settings, and set Camera to Allow. Then tap Try again.', 'Tekan ikon di sebelah alamat web, buka Permissions atau Site settings, dan tetapkan Camera kepada Allow. Kemudian tekan Cuba lagi.'],
    /* mesej ringkas */
    ['This browser does not support GPS', 'Pelayar ini tidak menyokong GPS'], ['Finding your location...', 'Mencari lokasi anda...'],
    ['Could not find your location. Pick a starting point from the list.', 'Lokasi anda tidak dapat dikesan. Pilih titik mula daripada senarai.'],
    ['Live location on. Tap the button again to stop.', 'Lokasi langsung aktif. Tekan butang sekali lagi untuk berhenti.'], ['Weak GPS signal. Still trying...', 'Isyarat GPS lemah. Masih mencuba...'],
    ['Rotate the map with two fingers.', 'Putar peta dengan dua jari.'], ['Copy manually: press Ctrl+C', 'Salin secara manual: tekan Ctrl+C'], ['Copied', 'Disalin'], ['✓ Link copied', '✓ Pautan disalin'], ['✓ Data copied', '✓ Data disalin'],
    ['Open the browser menu, then choose Install app.', 'Buka menu pelayar, kemudian pilih Install app.'], ['The app is already installed.', 'Aplikasi sudah dipasang.'],
    ['Tap Share, then Add to Home Screen.', 'Tekan Share, kemudian Add to Home Screen.'], ['You are offline. The map and routes need internet.', 'Anda di luar talian. Peta dan laluan memerlukan internet.'],
    /* panduan dan tentang */
    ['Overview', 'Ringkasan'], ['About', 'Perihal'], ['Staff', 'Staf'], ['How to use', 'Cara guna'], ['Search', 'Cari'], ['Type a place name or scan a QR code.', 'Taip nama tempat atau imbas kod QR.'],
    ['Press the red button on the card.', 'Tekan butang merah pada kad.'], ['Walk', 'Jalan'], ['Follow the red line to your destination.', 'Ikut garisan merah ke destinasi anda.'],
    ['Install app', 'Pasang aplikasi'], ['Open straight from your home screen', 'Buka terus dari skrin utama'], ['Usability test', 'Ujian kebolehgunaan'], ['For project and research use only', 'Untuk projek dan penyelidikan sahaja'],
    ['Manual install steps', 'Langkah pemasangan manual'], ['Open the MyPolyKKMap web address.', 'Buka alamat web MyPolyKKMap.'], ['Tap the', 'Tekan butang'],
    ['button on the card in the Map tab, or the menu (three dots) >', 'pada kad di tab Peta, atau menu (tiga titik) >'], ['Open the web address in Safari.', 'Buka alamat web dalam Safari.'], ['Tap', 'Tekan'], ['Share', 'Share'], ['Add to Home Screen', 'Add to Home Screen'],
    ['What makes MyPolyKKMap different', 'Keistimewaan MyPolyKKMap'], ['Google Maps shows roads. MyPolyKKMap shows', 'Google Maps menunjukkan jalan raya. MyPolyKKMap menunjukkan'],
    ['departments, halls and facilities inside the campus', 'jabatan, dewan dan kemudahan di dalam kampus'], [', using the names polytechnic people actually use.', ', menggunakan nama yang biasa digunakan warga politeknik.'],
    ['Place names', 'Nama tempat'], ['Other maps', 'Peta lain'], ['Business or street names', 'Nama premis atau jalan'], ['Departments, halls, labs, prayer rooms', 'Jabatan, dewan, makmal, surau'],
    ['Starting point', 'Titik mula'], ['Users must type it in', 'Pengguna perlu menaipnya'], ['Scan a QR code, the start is already known', 'Imbas kod QR, titik mula sudah diketahui'],
    ['Facility information', 'Maklumat kemudahan'], ['Limited', 'Terhad'], ['Toilets, accessible routes, parking', 'Tandas, laluan OKU, tempat letak kereta'],
    ['Updated by', 'Dikemas kini oleh'], ['Outside parties', 'Pihak luar'], ['The campus team through one data file', 'Pasukan kampus melalui satu fail data'],
    ['What it gives the campus', 'Manfaat kepada kampus'], ['Digital transformation', 'Transformasi digital'], ['A digital map replaces printed maps and asking others.', 'Peta digital menggantikan peta bercetak dan bertanya orang lain.'],
    ['Operational efficiency', 'Kecekapan operasi'], ['Time to find places is measured in the test module.', 'Masa mencari tempat diukur dalam modul ujian.'],
    ['Environmental sustainability', 'Kelestarian alam sekitar'], ['Campus maps no longer need repeated printing.', 'Peta kampus tidak perlu dicetak berulang kali.'],
    ['Smart campus', 'Kampus pintar'], ['Access through QR codes at strategic places.', 'Capaian melalui kod QR di lokasi strategik.'],
    ['Features', 'Ciri-ciri'], ['Location display:', 'Paparan lokasi:'], ['a pin for every building and facility.', 'penanda untuk setiap bangunan dan kemudahan.'],
    ['Location search:', 'Carian lokasi:'], ['search by name and filter by category.', 'cari ikut nama dan tapis ikut kategori.'], ['Directions:', 'Arah:'],
    ['walking route with distance, estimated time and steps. If the routing service is unavailable, a compass direction and straight-line distance are shown.', 'laluan berjalan kaki dengan jarak, anggaran masa dan langkah. Jika perkhidmatan laluan tidak tersedia, arah kompas dan jarak garis lurus dipaparkan.'],
    ['Interactive navigation:', 'Navigasi interaktif:'], ['not provided. Users follow the route shown on the map.', 'tidak disediakan. Pengguna mengikut laluan yang dipaparkan pada peta.'],
    ['Limits', 'Had'], ['Walking routes depend on OpenStreetMap data. Campus paths not yet mapped may be inaccurate.', 'Laluan berjalan bergantung pada data OpenStreetMap. Laluan kampus yang belum dipetakan mungkin tidak tepat.'],
    ['GPS accuracy between buildings can vary. The “You are here” QR code gives an exact starting point.', 'Ketepatan GPS di antara bangunan boleh berubah. Kod QR “Anda di sini” memberikan titik mula yang tepat.'],
    ['Needs an internet connection.', 'Memerlukan sambungan internet.'], ['Map ©', 'Peta ©'], ['OpenStreetMap contributors', 'penyumbang OpenStreetMap'], ['. Alternative layers: Esri, OpenTopoMap. Routing:', '. Lapisan alternatif: Esri, OpenTopoMap. Laluan:'], ['. Libraries: Leaflet, qrcode-generator.', '. Pustaka: Leaflet, qrcode-generator.'],
    ['DTA40274 Hospitality Project · Group JPH22 · Politeknik Kota Kinabalu.', 'Projek Hospitaliti DTA40274 · Kumpulan JPH22 · Politeknik Kota Kinabalu.'],
    /* ujian */
    ['Record how long participants take to find places, with and without MyPolyKKMap.', 'Rekod masa peserta mencari tempat, dengan dan tanpa MyPolyKKMap.'],
    ['New test', 'Ujian baharu'], ['Results', 'Keputusan'], ['Records', 'Rekod'], ['Participant name / code', 'Nama / kod peserta'], ['e.g. P01', 'cth. P01'], ['Group', 'Kumpulan'],
    ['New student', 'Pelajar baharu'], ['Senior student', 'Pelajar senior'], ['Lecturer / staff', 'Pensyarah / staf'], ['Visitor', 'Pelawat'], ['Condition', 'Keadaan'], ['With MyPolyKKMap', 'Dengan MyPolyKKMap'], ['Without (signs only)', 'Tanpa (papan tanda sahaja)'],
    ['Task', 'Tugasan'], ['Start', 'Mula'], ['Place the participant found', 'Tempat yang ditemui peserta'], ['Stop and save', 'Henti dan simpan'], ['Feedback after the test', 'Maklum balas selepas ujian'],
    ['Scale 1 (strongly disagree) to 5 (strongly agree).', 'Skala 1 (sangat tidak setuju) hingga 5 (sangat setuju).'], ['Save feedback', 'Simpan maklum balas'], ['Results summary', 'Ringkasan keputusan'],
    ['Export tests (CSV)', 'Eksport ujian (CSV)'], ['Export feedback (CSV)', 'Eksport maklum balas (CSV)'], ['Delete all data', 'Padam semua data'], ['Press again to delete', 'Tekan lagi untuk padam'],
    ['Find the Library', 'Cari Perpustakaan'], ['Find the Department of Tourism and Hospitality', 'Cari Jabatan Pelancongan dan Hospitaliti'], ['Find Raflesia Hall (Dewan Raflesia)', 'Cari Dewan Raflesia'], ['Find the Prayer Room (Surau)', 'Cari Surau'], ['Find the Cafeteria', 'Cari Kafeteria'],
    ['MyPolyKKMap is easy to use.', 'MyPolyKKMap mudah digunakan.'], ['Place information is accurate and easy to understand.', 'Maklumat tempat tepat dan mudah difahami.'], ['I can find places faster.', 'Saya dapat mencari tempat dengan lebih cepat.'],
    ['The directions are clear and easy to follow.', 'Arah yang diberi jelas dan mudah diikuti.'], ['I will use MyPolyKKMap again.', 'Saya akan menggunakan MyPolyKKMap lagi.'],
    ["Enter the participant's name or code first.", 'Masukkan nama atau kod peserta dahulu.'], ['Answer all five feedback questions.', 'Jawab kelima-lima soalan maklum balas.'], ['Feedback saved.', 'Maklum balas disimpan.'],
    ['Average time (with the system)', 'Purata masa (dengan sistem)'], ['Average time (without the system)', 'Purata masa (tanpa sistem)'], ['Feedback score (1-5)', 'Skor maklum balas (1-5)'],
    ['Participant', 'Peserta'], ['Seconds', 'Saat'], ['Correct', 'Betul'], ['With', 'Dengan'], ['Without', 'Tanpa'], ['Yes', 'Ya'], ['No', 'Tidak'], ['No test records yet.', 'Belum ada rekod ujian.'],
    /* staf dan admin */
    ['Staff login', 'Log masuk staf'], ['Place management', 'Pengurusan tempat'], ['Enter the staff PIN.', 'Masukkan PIN staf.'], ['Open', 'Buka'], ['Wrong PIN.', 'PIN salah.'],
    ['Admin mode is on.', 'Mod admin aktif.'], ['Open admin tools', 'Buka alat admin'], ['Lock admin', 'Kunci admin'], ['Admin tools', 'Alat admin'], ['Lock', 'Kunci'],
    ['Places', 'Tempat'], ['QR codes', 'Kod QR'], ['Save', 'Simpan'], ['Search places', 'Cari tempat'], ['+ Add', '+ Tambah'], ['‹ All places', '‹ Semua tempat'], ['Name', 'Nama'], ['Type', 'Jenis'],
    ['Type name', 'Nama jenis'], ['e.g. Workshop', 'cth. Bengkel'], ['Letter (1-2)', 'Huruf (1-2)'], ['Colour', 'Warna'], ['Add type', 'Tambah jenis'], ['+ New type...', '+ Jenis baharu...'], ['Description', 'Penerangan'],
    ['Position', 'Kedudukan'], ['Drag the pin on the map.', 'Seret penanda pada peta.'], ['Place at map centre', 'Letak di tengah peta'], ['Delete', 'Padam'], ['Delete this place?', 'Padam tempat ini?'], ['Yes, delete', 'Ya, padam'], ['Cancel', 'Batal'],
    ['Technical settings (Advanced)', 'Tetapan teknikal (Lanjutan)'], ['Put on a wall', 'Lekat di dinding'], ['Share a link', 'Kongsi pautan'], ['Destination', 'Destinasi'], ['Code type', 'Jenis kod'],
    ['Stick this at the place. The map opens with the starting point already set.', 'Lekatkan di tempat ini. Peta dibuka dengan titik mula sudah ditetapkan.'],
    ['Print and stick this on the wall here. Anyone who scans it knows they are here.', 'Cetak dan lekatkan di dinding di sini. Sesiapa yang mengimbasnya tahu mereka berada di sini.'],
    ['For brochures or sharing. The map opens at this place.', 'Untuk risalah atau perkongsian. Peta dibuka di tempat ini.'],
    ['QR code preview', 'Pratonton kod QR'], ['Download', 'Muat turun'], ['Print all', 'Cetak semua'], ['Website address', 'Alamat laman web'], ['Enter the real website address before printing.', 'Masukkan alamat laman web sebenar sebelum mencetak.'],
    ['Download Backup', 'Muat Turun Sandaran'], ['This file holds all your places. Send it to the developer, or upload it to the website, so everyone sees the changes.', 'Fail ini mengandungi semua tempat anda. Hantar kepada pembangun, atau muat naik ke laman web, supaya semua orang melihat perubahan.'],
    ['Copy data', 'Salin data'], ['Already uploaded', 'Sudah dimuat naik'], ['Google Maps key (in-app 360° view)', 'Kunci Google Maps (paparan 360° dalam aplikasi)'], ['Empty = open Street View in a new tab', 'Kosong = buka Street View dalam tab baharu'],
    ['Delete all edits and go back to the original list.', 'Padam semua suntingan dan kembali kepada senarai asal.'], ['Restore original data', 'Pulihkan data asal'], ['Press again', 'Tekan lagi'],
    ['Changes are saved on this device. Others can\'t see them yet.', 'Perubahan disimpan pada peranti ini. Orang lain belum dapat melihatnya.'], ['✓ Everything is up to date.', '✓ Semuanya terkini.'], ['✓ Marked as done', '✓ Ditanda selesai'],
    ['Enter a type name.', 'Masukkan nama jenis.'], ['✓ Type added', '✓ Jenis ditambah'], ['No places.', 'Tiada tempat.'], ['Enter a place name.', 'Masukkan nama tempat.'], ['Position is outside Sabah.', 'Kedudukan di luar Sabah.'], ['✓ Place saved', '✓ Tempat disimpan'], ['✓ Saved', '✓ Disimpan'],
    ['Admin mode: drag pins to move them.', 'Mod admin: seret penanda untuk mengalihkannya.'],
    ['Pins are still at estimated positions, not on the real campus.', 'Penanda masih di kedudukan anggaran, bukan di kampus sebenar.'], ['Set campus location', 'Tetapkan lokasi kampus'], ['Fix building positions', 'Betulkan kedudukan bangunan'],
    ['Step 1: move all pins to the campus. Step 2: fix each building.', 'Langkah 1: alihkan semua penanda ke kampus. Langkah 2: betulkan setiap bangunan.'], ['Step 1: place the campus in the right spot', 'Langkah 1: letakkan kampus di tempat yang betul'],
    ['Drag the map to the polytechnic and press the button, or paste Google Maps coordinates.', 'Seret peta ke politeknik dan tekan butang, atau tampal koordinat Google Maps.'], ['Move to the map centre now', 'Alih ke tengah peta sekarang'], ['Coordinates', 'Koordinat'], ['e.g. 6.0123, 116.1234', 'cth. 6.0123, 116.1234'], ['Move', 'Alih'],
    ['Step 2: fix each building', 'Langkah 2: betulkan setiap bangunan'], ['Move pins on the map', 'Alih penanda pada peta'], ['Step 3: save', 'Langkah 3: simpan'], ['Save through Admin > Places.', 'Simpan melalui Admin > Tempat.'],
    ['Drag pins to their real positions', 'Seret penanda ke kedudukan sebenar'], ['Positioning mode is off', 'Mod penentuan kedudukan dimatikan'], ['Coordinates are outside Sabah. Please check (example: 6.0123, 116.1234).', 'Koordinat di luar Sabah. Sila semak (contoh: 6.0123, 116.1234).'], ['Paste coordinates like: 6.0123, 116.1234', 'Tampal koordinat seperti: 6.0123, 116.1234'],
    ['Photo', 'Gambar'], ['Choose photo', 'Pilih gambar'], ['Remove photo', 'Buang gambar'], ['Open photo', 'Buka gambar'], ['Photo could not be read.', 'Gambar tidak dapat dibaca.'],
    ['Storage is full. Download Backup, then use fewer or smaller photos.', 'Storan penuh. Muat turun sandaran, kemudian guna gambar yang lebih sedikit atau lebih kecil.'],
    ['Move this pin', 'Alih penanda ini'], ['Done moving', 'Selesai mengalih'], ['Edit this place', 'Sunting tempat ini'], ['Pins are locked until you press Move this pin.', 'Penanda dikunci sehingga anda menekan Alih penanda ini.'],
    ['Drag the pin to its new spot, then press Save.', 'Seret penanda ke tempat baharu, kemudian tekan Simpan.'], ['Admin mode is on. Pins are locked.', 'Mod admin aktif. Penanda dikunci.'],
    /* poster QR */
    ['YOU ARE HERE', 'ANDA DI SINI'], ['GO TO HERE', 'PERGI KE SINI'], ['Scan with your phone camera · MyPolyKKMap', 'Imbas dengan kamera telefon · MyPolyKKMap']
  ];
  /* label kategori: [Inggeris, Melayu] - locations.json menyimpannya dalam Melayu */
  var CAT = [['Entrances', 'Pintu masuk'], ['Administration', 'Pentadbiran'], ['Academic departments', 'Jabatan akademik'], ['Classrooms & labs', 'Bilik kuliah & makmal'],
    ['Library', 'Perpustakaan'], ['Cafeteria', 'Kafeteria'], ['Halls & seminar rooms', 'Dewan & bilik seminar'], ['Prayer rooms', 'Surau'], ['Toilets', 'Tandas'], ['Parking', 'Tempat letak kereta'], ['Outer campus', 'Kampus luar']];

  var MS = {}, EN = {};
  CAT.forEach(function (p) { MS[p[0]] = p[1]; EN[p[1]] = p[0]; });
  PAIRS.forEach(function (p) { MS[p[0]] = p[1]; });
  EN.Surau = 'Prayer rooms';

  var DIR = { 'North': 'Utara', 'North-east': 'Timur laut', 'East': 'Timur', 'South-east': 'Tenggara', 'South': 'Selatan', 'South-west': 'Barat daya', 'West': 'Barat', 'North-west': 'Barat laut' };
  var TURN = { 'Turn left': 'Belok kiri', 'Turn right': 'Belok kanan', 'Continue straight': 'Terus lurus', 'Bear left': 'Serong kiri', 'Bear right': 'Serong kanan',
    'Turn sharp left': 'Belok tajam ke kiri', 'Turn sharp right': 'Belok tajam ke kanan', 'Make a U-turn': 'Buat pusingan U', 'Continue': 'Teruskan' };
  var D = '(North-east|South-east|South-west|North-west|North|East|South|West)';
  var RULES = [   /* ayat yang mengandungi nama atau nombor */
    [/^You are at: (.+)$/, function (m) { return 'Anda berada di: ' + m[1]; }],
    [/^📍 You are at: (.+)$/, function (m) { return '📍 Anda berada di: ' + m[1]; }],
    [/^(.+) updated$/, function (m) { return m[1] + ' dikemas kini'; }],
    [new RegExp('^Head ' + D + '(?: onto (.+))?$'), function (m) { return 'Menuju ke ' + DIR[m[1]] + (m[2] ? ' di ' + m[2] : ''); }],
    [new RegExp('^(' + Object.keys(TURN).join('|') + ')(?: onto (.+))?$'), function (m) { return TURN[m[1]] + (m[2] ? ' ke ' + m[2] : ''); }],
    [/^(.+) · about (\d+) min walking$/, function (m) { return m[1] + ' · kira-kira ' + m[2] + ' min berjalan'; }],
    [new RegExp('^(.+) straight line · ' + D + '$'), function (m) { return m[1] + ' garis lurus · ' + DIR[m[2]]; }],
    [/^Routing service unavailable\..*Estimate: (\d+) min walking \(straight line\)\.$/, function (m) { return 'Perkhidmatan laluan tidak tersedia. Garisan putus-putus hanya menunjukkan arah dan jarak, bukan laluan berjalan. Anggaran: ' + m[1] + ' min berjalan (garis lurus).'; }],
    [/^(\d+)% correct · (\d+) attempts$/, function (m) { return m[1] + '% betul · ' + m[2] + ' percubaan'; }],
    [/^- · (\d+) attempts$/, function (m) { return '- · ' + m[1] + ' percubaan'; }],
    [/^(\d+) respondents$/, function (m) { return m[1] + ' responden'; }]
  ];

  var lang = 'en';
  try { if (localStorage.getItem('mpk_lang') === 'ms') lang = 'ms'; } catch (e) { /* abaikan */ }

  function tr(src) {
    var key = src.replace(/\s+/g, ' ').trim();
    if (!key) return src;
    var has = Object.prototype.hasOwnProperty, out = null;
    if (lang === 'en') { if (has.call(EN, key)) out = EN[key]; }
    else if (has.call(MS, key)) out = MS[key];
    else for (var i = 0; i < RULES.length; i++) { var m = key.match(RULES[i][0]); if (m) { out = RULES[i][1](m); break; } }
    if (out === null) return src;
    return src.match(/^\s*/)[0] + out + src.match(/\s*$/)[0];
  }

  /* nama tempat yang ditaip pengguna dibiarkan */
  function isUserText(el) {
    if (!el || !el.closest) return false;
    if (el.closest('script,style,textarea,code,.nm,.pin-label,#card h2,#tFound,#qrLoc')) return true;
    return el.tagName === 'OPTION' && el.parentNode.id === 'from' && el.value !== 'gps';
  }
  var ATTRS = ['placeholder', 'title', 'aria-label'];
  function doText(n) {
    if (isUserText(n.parentNode)) return;
    var p = n.parentNode;
    if (p && p.tagName === 'OPTION' && !p.hasAttribute('value')) p.value = n.nodeValue;   /* nilai disimpan kekal Inggeris */
    if (n.__out !== n.nodeValue) n.__src = n.nodeValue;
    var v = tr(n.__src);
    n.__out = v;
    if (n.nodeValue !== v) n.nodeValue = v;
  }
  function doAttrs(el) {
    if (el.classList.contains('leaflet-marker-icon')) return;
    ATTRS.forEach(function (a) {
      var cur = el.getAttribute(a); if (cur === null) return;
      var mem = el.__a || (el.__a = {});
      if (!mem[a] || mem[a].out !== cur) mem[a] = { src: cur };
      var v = tr(mem[a].src);
      mem[a].out = v;
      if (cur !== v) el.setAttribute(a, v);
    });
  }
  function walk(n) {
    if (n.nodeType === 3) { doText(n); return; }
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(n.tagName)) return;
    doAttrs(n);
    for (var c = n.firstChild; c; c = c.nextSibling) walk(c);
  }
  function paint() {
    document.documentElement.lang = lang;
    walk(document.body);
    var b = document.querySelectorAll('[data-lang]');
    for (var i = 0; i < b.length; i++) b[i].setAttribute('aria-pressed', String(b[i].getAttribute('data-lang') === lang));
  }
  new MutationObserver(function (list) {
    list.forEach(function (m) {
      if (m.type === 'characterData') doText(m.target);
      else if (m.type === 'attributes') doAttrs(m.target);
      else for (var i = 0; i < m.addedNodes.length; i++) walk(m.addedNodes[i]);
    });
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-lang]'); if (!b) return;
    lang = b.getAttribute('data-lang');
    try { localStorage.setItem('mpk_lang', lang); } catch (err) { /* abaikan */ }
    paint();
  });
  window.MPK_T = tr;
  paint();
})();
