# 1. Nama Produk

**EnergiMap**

# 2. Deskripsi Produk

EnergiMap adalah aplikasi berbasis mobile dan web yang membantu pengguna menemukan lokasi SPBU dan stasiun pengisian kendaraan listrik di wilayah Yogyakarta.

Aplikasi ini menyediakan informasi lokasi dalam bentuk daftar dan peta interaktif. Pengguna dapat melihat persebaran SPBU dan charger, mencari lokasi terdekat dari ikon Kota Yogyakarta, menampilkan rute dari posisi pengguna menuju tujuan, serta membuka lokasi langsung melalui Google Maps.

EnergiMap juga dilengkapi fitur pengelolaan data lokasi yang memungkinkan pengguna menambahkan, mengubah, dan menghapus data. Lokasi baru dapat diperoleh melalui GPS perangkat atau dipilih secara manual pada peta. Data lokasi disimpan dan disinkronisasikan secara realtime menggunakan Firebase Realtime Database.

# 3. Komponen Pembangun

- React Native — framework utama pengembangan aplikasi mobile.
- Expo — platform pengembangan dan pengujian aplikasi.
- Expo Router — pengaturan navigasi dan halaman aplikasi.
- Firebase Realtime Database — penyimpanan dan sinkronisasi data lokasi secara realtime.
- React Native Maps — tampilan peta pada aplikasi Android.
- Google Maps API — tampilan peta dan informasi lokasi pada versi web.
- Leaflet — penyedia peta interaktif berbasis web.
- React Native WebView — menampilkan peta HTML dan Leaflet dalam aplikasi.
- Expo Location — mengakses GPS dan lokasi pengguna.
- OSRM Routing API — menghasilkan rute perjalanan menuju lokasi tujuan.
- FontAwesome — menyediakan ikon antarmuka aplikasi.
- TypeScript — bahasa pemrograman yang digunakan dalam pengembangan aplikasi.
- Wikimedia Commons — sumber gambar ikon Kota Yogyakarta.

# 4. Sumber Data

Data lokasi SPBU dan charger kendaraan listrik diperoleh melalui Google Maps, kemudian dimasukkan secara manual menggunakan formulir input pada aplikasi. Data tersebut disimpan dan dikelola melalui Firebase Realtime Database pada node `points/`.

Data peta menggunakan Google Maps dan Leaflet, sedangkan rute perjalanan diperoleh melalui OSRM Routing API untuk membantu pengguna menentukan jalur menuju lokasi tujuan.

# 5. Tangkapan Layar Produk

Beranda

<img width="451" height="981" alt="image" src="https://github.com/user-attachments/assets/a918683d-75d6-427b-aa46-ee38f7254a88" />


Data SPBU & Charger

<img width="455" height="982" alt="image" src="https://github.com/user-attachments/assets/35a05c41-9a28-4dee-a8bc-6bb9d34be73d" />


Peta Persebaran

<img width="447" height="990" alt="image" src="https://github.com/user-attachments/assets/c68bf699-d2ca-4912-ba6c-465179efb97e" />


Peta Google

<img width="457" height="976" alt="image" src="https://github.com/user-attachments/assets/c872122a-754d-4c55-9a4c-9413268864be" />

Form Tambah Lokasi

<img width="452" height="985" alt="image" src="https://github.com/user-attachments/assets/a47e8212-9112-447a-aa12-e202c50d3a89" />
