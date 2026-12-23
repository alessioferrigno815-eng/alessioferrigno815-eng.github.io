/* Visualizzatore del curriculum: PDF.js disegna il file originale, anche su smartphone */
(() => {
  const url = 'assets/CV_Alessio_Ferrigno.pdf';
  const dlg = document.getElementById('cv'), box = document.getElementById('pages');
  let pdf, zoom = 1, job = 0;

  async function render() {
    const run = ++job;
    try {
      if (!pdf) {
        box.textContent = 'Caricamento del curriculum…';
        const lib = await import('../vendor/pdf.min.mjs');
        lib.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.mjs';
        pdf = await lib.getDocument({ url, isEvalSupported: false }).promise;
      }
      const list = [];
      for (let n = 1; n <= pdf.numPages; n++) {
        const page = await pdf.getPage(n);
        const scale = (box.clientWidth - 4) / page.getViewport({ scale: 1 }).width * zoom;
        const view = page.getViewport({ scale });
        const dpr = Math.min(devicePixelRatio || 1, 2);
        const c = document.createElement('canvas');
        c.width = view.width * dpr; c.height = view.height * dpr;
        c.style.width = view.width + 'px';
        c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Curriculum, pagina ' + n);
        await page.render({ canvasContext: c.getContext('2d'), viewport: view, transform: [dpr, 0, 0, dpr, 0, 0] }).promise;
        list.push(c);
      }
      if (run === job) box.replaceChildren(...list);
    } catch (err) {
      console.error(err);
      box.innerHTML = `<p>Anteprima non disponibile. <a href="${url}" target="_blank">Apri il PDF</a></p>`;
    }
  }

  document.querySelectorAll('[data-cv]').forEach(b => b.onclick = () => {
    dlg.showModal(); document.body.style.overflow = 'hidden'; zoom = 1; render();
  });
  dlg.addEventListener('close', () => document.body.style.overflow = '');
  document.getElementById('close').onclick = () => { dlg.close(); document.getElementById('home').scrollIntoView(); };
  const setZoom = d => { zoom = Math.min(3, Math.max(.5, zoom + d)); render(); };
  document.getElementById('in').onclick = () => setZoom(.25);
  document.getElementById('out').onclick = () => setZoom(-.25);
})();
