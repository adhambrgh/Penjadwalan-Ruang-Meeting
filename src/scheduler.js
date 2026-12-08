const OPEN_MINUTE = 8 * 60;
const CLOSE_MINUTE = 17 * 60;

export function toMinutes(hhmm) {
  const m = /^(\d{2}):(\d{2})$/.exec(hhmm);
  if (!m) throw new Error(`Format waktu tidak valid: ${hhmm}`);
  const h = Number(m[1]);
  const i = Number(m[2]);
  if (h > 23 || i > 59) throw new Error(`Format waktu tidak valid: ${hhmm}`);
  return h * 60 + i;
}

export function toHHMM(minutes) {
  const h = Math.floor(minutes / 60);
  const i = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(i).padStart(2, '0')}`;
}

export function detectConflicts(bookings) {
  const conflicts = [];
  for (let a = 0; a < bookings.length; a++) {
    for (let b = a + 1; b < bookings.length; b++) {
      const x = bookings[a];
      const y = bookings[b];
      if (x.ruang !== y.ruang) continue;
      const xMulai = toMinutes(x.mulai);
      const xSelesai = toMinutes(x.selesai);
      const yMulai = toMinutes(y.mulai);
      const ySelesai = toMinutes(y.selesai);
      if (xMulai < ySelesai && yMulai < xSelesai) {
        const pair = [x.id, y.id].sort();
        conflicts.push(pair);
      }
    }
  }
  return conflicts.sort((p, q) => p[0].localeCompare(q[0]) || p[1].localeCompare(q[1]));
}

export function findAvailableSlot(bookings, ruang, durasi) {
  if (!Number.isFinite(durasi) || durasi <= 0) {
    throw new Error('Durasi tidak valid');
  }

  const rooms = new Set(bookings.map((b) => b.ruang));
  if (!rooms.has(ruang)) {
    throw new Error('Ruang tidak dikenal');
  }

  const intervals = bookings
    .filter((b) => b.ruang === ruang)
    .map((b) => [toMinutes(b.mulai), toMinutes(b.selesai)])
    .sort((p, q) => p[0] - q[0]);

  const merged = [];
  for (const [mulai, selesai] of intervals) {
    const last = merged[merged.length - 1];
    if (last && mulai < last[1]) {
      last[1] = Math.max(last[1], selesai);
    } else {
      merged.push([mulai, selesai]);
    }
  }

  let cursor = OPEN_MINUTE;
  for (const [mulai, selesai] of merged) {
    if (mulai - cursor >= durasi) {
      return { mulai: toHHMM(cursor), selesai: toHHMM(cursor + durasi) };
    }
    cursor = Math.max(cursor, selesai);
  }
  if (CLOSE_MINUTE - cursor >= durasi) {
    return { mulai: toHHMM(cursor), selesai: toHHMM(cursor + durasi) };
  }

  throw new Error('Ruangan penuh');
}
