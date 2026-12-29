// The order of the adat ceremony in Lamiang: one step per line, "Nama: penjelasan". A couple can change every line, or hide the list.
// Only steps that the sources in docs/lamiang-design.md describe, and that are not tied to one religion. Manyaki Panganten is
// sacred to Kaharingan believers, so a couple who holds it adds it themselves.
export const ADAT = `Lawang Sakepeng: Pesilat dari kedua keluarga memutus tiga benang di gapura.
Mamapas: Pembersihan secara simbolis untuk pengantin dan tempat upacara.
Haluang Hapelek: Wakil kedua keluarga berdialog tentang jalan hadat, syarat-syarat adat perkawinan.
Manasai: Keluarga dan tamu menari bersama dalam satu lingkaran.`;
export const langkah = text => String(text || '').split('\n').map(line => line.trim()).filter(Boolean).slice(0, 8).map(line => { const [, name, about] = line.match(/^([^:]{1,60}):\s*(.*)$/) || [0, line, '']; return { name, about }; });
