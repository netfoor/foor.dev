// Visor de fotos. Sin JavaScript, cada foto abre su archivo grande.
const visor = document.querySelector<HTMLDialogElement>('.visor')!;
const img = visor.querySelector('img')!;
const pie = visor.querySelector('figcaption')!;
const fotos = [...document.querySelectorAll<HTMLAnchorElement>('[data-foto]')];
let actual = 0;

function ver(i: number) {
  actual = (i + fotos.length) % fotos.length;
  const texto = fotos[actual]!.textContent!.trim();
  img.removeAttribute('src');
  img.src = fotos[actual]!.href;
  img.alt = texto;
  pie.textContent = texto;
}
fotos.forEach((a, i) => a.addEventListener('click', (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  ver(i);
  visor.showModal();
}));
visor.addEventListener('click', (e) => {
  const boton = (e.target as Element).closest('button');
  if (boton?.dataset.mover) ver(actual + Number(boton.dataset.mover));
  else if (boton || e.target === visor) visor.close();
});
visor.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') ver(actual + 1);
  if (e.key === 'ArrowLeft') ver(actual - 1);
});
visor.addEventListener('close', () => fotos[actual]!.focus());
