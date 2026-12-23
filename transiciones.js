/* Transición entre páginas: las imágenes con data-vt="nombre" se transforman
   en su equivalente de la página de destino. Debe cargarse en <head> sin defer,
   para que pagereveal quede registrado antes del primer render. */
(() => {
  let clicked = null;
  document.addEventListener('click', e => { clicked = e.target.closest('a'); }, true);

  const inViewport = el => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.top < innerHeight;
  };

  // Un nombre solo puede usarse una vez por página: gana la imagen del enlace pulsado.
  function assignNames(transition) {
    const all = [...document.querySelectorAll('[data-vt]')];
    const used = new Set();
    all.forEach(el => { el.style.viewTransitionName = ''; });
    all.filter(inViewport)
      .sort((a, b) => Number(!!clicked?.contains(b)) - Number(!!clicked?.contains(a)))
      .forEach(el => {
        if (used.has(el.dataset.vt)) return;
        used.add(el.dataset.vt);
        el.style.viewTransitionName = el.dataset.vt;
      });
    const clear = () => all.forEach(el => { el.style.viewTransitionName = ''; });
    transition.finished.then(clear, clear);
  }

  addEventListener('pageswap', e => { if (e.viewTransition) assignNames(e.viewTransition); });
  addEventListener('pagereveal', e => {
    clicked = null;
    if (!e.viewTransition) return;
    document.documentElement.classList.add('from-page'); // omite la entrada del hero
    assignNames(e.viewTransition);
  });
})();
