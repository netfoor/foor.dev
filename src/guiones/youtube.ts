/** El reproductor de YouTube se carga hasta que alguien lo pide. Sin JavaScript queda el enlace. */
for (const enlace of document.querySelectorAll<HTMLAnchorElement>('a[data-youtube]')) {
  enlace.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const marco = document.createElement('iframe');
    marco.src = `https://www.youtube-nocookie.com/embed/${enlace.dataset.youtube}?autoplay=1&rel=0`;
    marco.title = enlace.dataset.titulo ?? '';
    marco.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    marco.referrerPolicy = 'strict-origin-when-cross-origin';
    enlace.replaceWith(marco);
    marco.focus();
  });
}
