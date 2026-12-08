# Meeting Room Scheduler

Program kecil buat deteksi bentrok pemesanan ruang meeting, sekalian nyari jadwal kosong paling awal. Node.js murni, nggak pakai library apa pun, cukup Node 18 ke atas (gue tes di 24).

## Jalanin

```bash
npm start
```

Atau langsung:

```bash
node src/index.js data.json
```

Path data dikasih lewat argumen, jadi nggak nempel di kode. Hasilnya kira-kira gini:

```json
{
  "bentrok": [["B1", "B2"]],
  "jadwal_kosong": [
    { "ruang": "A", "durasi": 120, "slot": { "mulai": "11:00", "selesai": "13:00" } },
    { "ruang": "B", "durasi": 120, "slot": { "mulai": "09:00", "selesai": "11:00" } }
  ]
}
```

## Test

```bash
npm test
```

Test-nya pakai `node:test` bawaan, bukan framework tambahan. Kalau semua baris hijau berarti aman.

## Kenapa diputusin gini

Beberapa hal yang saya putusin sendiri pas ngerjain:

- Dua pemesanan dianggap bentrok cuma kalau ruangnya sama **dan** waktunya tumpang tindih, dicek pakai `mulaiA < selesaiB && mulaiB < selesaiA`. Yang cuma bersambung (selesai 14:00 dan mulai 14:00) nggak dihitung bentrok.
- Pasangan bentrok diurut dan dijaga unik, biar hasilnya selalu sama tiap dijalanin ulang.
- Pas nyari slot, interval yang bentrok digabung dulu. Jadi B1 (09:00-10:30) sama B2 (10:00-11:00) dianggap satu blok 09:00-11:00, biar slot yang dicari tetap bener walau datanya tumpang tindih.
- Waktu dihitung sebagai menit sejak tengah malam, lalu diformat balik ke `HH:MM`.
- Slot dibatasi jam operasional 08:00-17:00, dan slot harus selesai paling lambat 17:00.
- Ruang yang dianggap valid cuma yang muncul di data. Errornya dipisah: `Ruang tidak dikenal` kalau ruangnya nggak ada, `Durasi tidak valid` kalau durasi bukan angka positif, `Ruangan penuh` kalau nggak ada slot yang muat.
- Data boleh nggak berurutan, di-sort dulu sebelum diproses.

## Skenario uji

- Data contoh dari soal -> bentrok `[["B1", "B2"]]`.
- Ruang A durasi 120 menit -> `11:00-13:00` (B1+B2 digabung jadi satu blok).
- Ruang A durasi 240 menit -> `Ruangan penuh`.
- Data nggak berurutan dengan pemesanan bersambung (13:00-14:00 lalu 14:00-15:00) -> nggak bentrok.
- Ruang `Z` atau durasi `0` -> error terpisah (`Ruang tidak dikenal` / `Durasi tidak valid`).

## Isi folder

`src/scheduler.js` fungsi intinya, `src/index.js` buat jalanin demo, `tests/scheduler.test.js` buat ngetes, `data.json` contoh dari soal, sama README ini.
