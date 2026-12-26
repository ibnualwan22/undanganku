// Decides what time of day the guest sees at each stop of Karpet Sadu.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export function hourOf(value, timeZone = 'Asia/Jakarta') {
  const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(value)).split(':').map(Number);
  return h + m / 60;
}
// Events keep their own hour; the terrace is always at night and time never runs backwards.
export function hoursFor(keys, events, timeZone) {
  const fixed = { cerita: 16.6, hadir: 18.3, ucapan: 20, hadiah: 20.4, penutup: 21.5 }, first = events[0] ? clamp(hourOf(events[0].start, timeZone), 6.4, 20) : 9;
  let now = 0;
  return keys.map((key, i) => {
    let h = fixed[key];
    if (key.startsWith('acara-')) h = clamp(hourOf(events[+key.slice(6)].start, timeZone), 6.4, 20.5);
    else if (key.startsWith('galeri-')) h = 17 + .1 * key.slice(7);
    else if (key === 'hitung') h = now + .8;
    else if (h === undefined) { const morning = Math.min(8.2, first); h = morning + (first - morning) * Math.min(1, i / 4); }
    return now = Math.max(now, h);
  });
}
export const isNight = hour => hour >= 18.1;
