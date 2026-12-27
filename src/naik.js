// The quietest way for a piece of an adat design to arrive: it rises a little while it becomes clear, in its own colours
// and without changing shape. What hangs from above comes down instead, and a band wider than the screen only rises.
/** Lets `image` inside `holder` rise into place. Resolves when the picture is standing, just before it has come to rest. */
export async function naik(holder, image, duration = 2300) {
  const done = () => { holder.classList.add('jadi'); image.style.opacity = ''; };
  try { if (!image.complete || !image.naturalWidth) await image.decode(); } catch { done(); return; }
  const piece = holder.closest('.k')?.style, hangs = piece && !piece.getPropertyValue('--b') && piece.getPropertyValue('--t'), band = holder.offsetWidth > window.innerWidth;
  const far = (hangs ? -1 : 1) * (band ? 54 : Math.min(44, holder.offsetHeight * .2)), time = duration * .95; image.style.opacity = 1;
  holder.animate([{ opacity: 0, transform: `translateY(${far}px) scale(${band ? 1 : .965})` }, { opacity: 1, offset: .6 }, { opacity: 1, transform: 'none' }], { duration: time, easing: 'cubic-bezier(.25,.62,.25,1)', fill: 'backwards' });
  await new Promise(resolve => setTimeout(resolve, time * .62)); done();
}
