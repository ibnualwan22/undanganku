// Pesta Istana lets the couple choose how the princess on the throne is dressed.
import { TEMPAT } from './istana-atlas.js';

const CHOICES = [['hijab', 'Berhijab', 'putri-hijab'], ['hair', 'Tanpa hijab', 'putri-rambut']], SHEET = [1024, Math.max(...Object.values(TEMPAT).map(([, y, , h]) => y + h))], SCALE = 1.5;
export function brideChoice(data) {
  const chosen = data.brideFigure === 'hair' ? 'hair' : 'hijab';
  return `<fieldset class="bride-choice"><legend>Putri di singgasana</legend><div>${CHOICES.map(([value, label, piece]) => { const [x, y, w, h] = TEMPAT[piece]; return `<label><input type="radio" name="bride-figure" data-field="brideFigure" value="${value}" ${chosen === value ? 'checked' : ''}/><span class="bride-picture" aria-hidden="true" style="width:${w * SCALE}px;height:${h * SCALE}px;background-size:${SHEET[0] * SCALE}px auto;background-position:${-x * SCALE}px ${-y * SCALE}px"></span><strong>${label}</strong></label>`; }).join('')}</div><small>Mempelai pertama tampil sebagai putri, mempelai kedua sebagai pangeran.</small></fieldset>`;
}
