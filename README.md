# MyPolyKKMap

Sistem Navigasi Kampus Pintar untuk Politeknik Kota Kinabalu (DTA40274 Hospitality Project, Kumpulan JPH22).

Teknologi: HTML, CSS, JavaScript, [Leaflet](https://leafletjs.com/), peta [OpenStreetMap](https://www.openstreetmap.org/), laluan jalan kaki daripada routing.openstreetmap.de dan [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator). Tiada pelayan atau pangkalan data diperlukan.

## Fungsi

| Fungsi (rujuk bahagian 3C penyelia) | Dalam sistem |
|---|---|
| Paparan lokasi | Penanda berwarna bagi setiap bangunan dan kemudahan |
| Carian lokasi | Kotak carian dan tapisan kategori |
| Panduan arah | Laluan jalan kaki, jarak, masa dan langkah. Jika perkhidmatan laluan gagal, arah kompas dan jarak garis lurus dipaparkan |
| Navigasi interaktif | Tidak disediakan. Dinyatakan sebagai had sistem |
| Kod QR | Jenis "Anda di sini" (dilekatkan di lokasi) dan "Tuju ke sini" (brosur/kongsi). Muat turun PNG atau cetak semua |
| Maklumat kemudahan | Penanda mesra OKU, tandas, tempat letak kereta, surau |
| Ujian kebolehgunaan | Tab Ujian: pemasa tugasan, ketepatan, maklum balas 5 soalan, ringkasan dan eksport CSV |

## Langkah 1: tentukur koordinat (wajib)

Koordinat dalam `js/data.js` ialah **anggaran**. Sebelum pembentangan:

1. Buka `index.html`, tab **Peta**, tekan **Tetapkan lokasi kampus** (atau lungsur ke **Alat pasukan projek**).
2. **Langkah 1:** seret dan zum peta sehingga tengah peta berada di Politeknik Kota Kinabalu (No. 4, Jalan Politeknik, KKIP Barat), kemudian tekan **Pindahkan ke tengah peta sekarang**. Atau tampal koordinat daripada Google Maps (klik kanan pada politeknik, klik nombor koordinat).
3. **Langkah 2:** hidupkan **Mod penyelaras** dan seret setiap penanda ke bangunan sebenar. Guna lapisan **Satelit** dan zum maksimum, serta pemerhatian di kampus.
4. **Langkah 3:** tekan **Jana JSON koordinat**, salin, dan ganti nilai `lat` / `lng` dalam `js/data.js`.
5. Ubah `verified: false` kepada `true` bagi lokasi yang telah disahkan.
6. Semak nama jabatan, bilik kuliah dan makmal bertanda **CONTOH**, tambah atau buang mengikut keadaan sebenar. Ganti koordinat Bangunan Harum'mas.

Pelarasan sementara disimpan dalam pelayar yang sama sahaja. Fail `data.js` ialah sumber kekal.

## Langkah 2: terbitkan

Pilih salah satu:

- **GitHub Pages**: muat naik folder ini ke repositori, Settings > Pages > Deploy from branch.
- **Netlify Drop**: seret folder ke https://app.netlify.com/drop.
- **Google Sites**: terbitkan dengan salah satu cara di atas, kemudian sisipkan (Embed) alamat laman.

Peta, GPS dan kod QR memerlukan alamat **https**. Membuka `index.html` terus daripada komputer berfungsi untuk ujian, tetapi GPS mungkin disekat.

## Langkah 3: jana kod QR

1. Tab **Kod QR**, masukkan alamat laman yang telah diterbitkan.
2. Pilih lokasi dan jenis kod. Muat turun PNG, atau **Cetak semua kod QR**.
3. Lekatkan kod "Anda di sini" di pintu masuk utama, kaunter pertanyaan, lobi pentadbiran, papan kenyataan dan kawasan pendaftaran pelajar baharu.
4. Uji setiap kod dengan telefon sebenar.

Format pautan: `alamat#at=ID` (titik mula) dan `alamat#loc=ID` (destinasi). Kedua-duanya boleh digabungkan: `alamat#loc=perpustakaan&at=pintu-utama`.

## Langkah 4: ujian kebolehgunaan

Tab **Ujian** menyokong cadangan penyelia: minta peserta mencari Perpustakaan, Jabatan Pelancongan dan Hospitaliti dan Dewan Raflesia, rekod masa, kemudian bandingkan keadaan **dengan** dan **tanpa** MyPolyKKMap. Ulangi untuk setiap kumpulan (pelajar baharu, pelajar senior, staf, pelawat). Eksport CSV untuk analisis kekerapan, peratusan dan min dalam Bab 4.

Data disimpan dalam pelayar peranti yang digunakan. Gunakan satu peranti untuk seluruh sesi ujian, atau eksport CSV selepas setiap sesi.

## Struktur

```
index.html      halaman utama
css/style.css   gaya (mod cerah dan gelap)
js/data.js      senarai lokasi, kategori dan tugasan ujian
js/app.js       peta, carian, laluan, QR, ujian
```

## Peta jadi kosong atau "Access blocked"?

Pelayan jubin rasmi OpenStreetMap menyekat permintaan yang tiada alamat laman (Referer), iaitu apabila `index.html` dibuka terus dari komputer (alamat bermula `file://`). Sebab itu:

- Dibuka dari fail setempat: lapisan lalai ialah **Peta jalan (Esri)**, tanpa kunci API.
- Dibuka melalui `http://` atau `https://`: lapisan lalai ialah **OpenStreetMap**.

Untuk melihat OpenStreetMap semasa membangun, jalankan pelayan setempat dalam folder ini: `python -m http.server 8000`, kemudian buka `http://localhost:8000`. Lapisan lain (OpenTopoMap, Satelit) boleh dipilih melalui ikon lapisan di penjuru kanan atas peta. Satelit berguna semasa menentukur koordinat. Selepas laman diterbitkan di https, OpenStreetMap berfungsi seperti biasa.

Nota: CARTO tidak digunakan kerana kini memerlukan kunci API.

## Atribusi

Data peta: penyumbang OpenStreetMap (ODbL). Lapisan Esri dan satelit: Esri. OpenTopoMap: CC-BY-SA. Semua sesuai untuk trafik rendah projek pelajar. Jika penggunaan meningkat, gunakan penyedia jubin sendiri.

## Kemas kini v1.1: pengurusan lokasi, tab baharu dan pemasangan

- **Tentang** kini ada 3 tab: Ringkasan, Cara pasang, Alat pasukan. **Ujian** ada 3 tab: Ujian baharu, Keputusan, Rekod.
- **Pengurusan lokasi**: Tentang > Alat pasukan, PIN demo 1234 (tukar `MPK_ADMIN_PIN` dalam `js/data.js`). Admin boleh ubah nama, keterangan, kategori, Mesra OKU dan koordinat (atau ketik pada peta), tambah dan padam lokasi. ID tidak boleh diubah kerana ada dalam kod QR.
- **Menerbitkan perubahan**: suntingan disimpan dalam pelayar admin sahaja. Tekan **Jana locations.json**, kemudian ganti fail `locations.json` di hosting (letak di sebelah `index.html`). Aplikasi memuatkan fail ini semasa bermula; jika tiada, ia guna `js/data.js`.
- **Pasang (PWA)**: `manifest.webmanifest`, `sw.js` dan folder `icons/` disediakan. Leaflet dan pustaka QR disimpan dalam `libs/` supaya antara muka berfungsi tanpa internet. Jubin peta dan laluan tetap perlu internet. PWA hanya berfungsi di alamat https.
- Tetapkan alamat hosting akhir SEBELUM mencetak kod QR.

- **Kategori tersuai**: dalam Pengurusan lokasi, pilih `+ Tambah kategori baharu...` pada senarai Kategori, isi nama, huruf dan warna. `locations.json` kini mengandungi `categories` dan `locations`; fail lama (senarai lokasi sahaja) masih diterima.

- **Putar peta**: dua jari (telefon), Shift + roda tetikus (komputer), atau butang putar. Butang kompas memulihkan arah utara. Pemalam leaflet-rotate berlesen GPL-3.0.

- **Reka bentuk mesra klien**: carian "Nak ke mana?", butang bulat ikon pada peta, kad lokasi dengan Tunjuk Jalan dan Saya di Sini, Ujian dalam tab Menu, label Melayu yang mudah.

- **English version**: the whole app interface, place data and QR poster text are in English. Saved places and types you created earlier keep the language they were typed in.

- **360° view**: the place card opens Google Street View at the place's position in a new tab (no key needed). It shows imagery only where Google has coverage.

- **In-app 360° view**: paste a Google Maps key (Maps Embed API) in Admin > Save > Technical settings. With a key, the 360° view opens in a sliding window inside the app. Without a key it opens Street View in a new tab. The key is saved in the backup data so every user gets it after you upload.
