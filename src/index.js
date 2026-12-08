import { readFileSync } from 'node:fs';
import { detectConflicts, findAvailableSlot } from './scheduler.js';

const path = process.argv[2] ?? 'data.json';
const data = JSON.parse(readFileSync(path, 'utf8'));

const rooms = [...new Set(data.map((b) => b.ruang))].sort();
const jadwalKosong = rooms.map((ruang) => {
  try {
    return { ruang, durasi: 120, slot: findAvailableSlot(data, ruang, 120) };
  } catch (err) {
    return { ruang, durasi: 120, slot: null, pesan: err.message };
  }
});

console.log(JSON.stringify({ bentrok: detectConflicts(data), jadwal_kosong: jadwalKosong }, null, 2));
