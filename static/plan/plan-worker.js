/* Anlık planı telefonda hesaplar: uygulamanın kendi Python kodu, sayfayı dondurmadan arka planda çalışır. */
const PY = 'https://cdn.jsdelivr.net/pyodide/v0.29.3/full/';
const ready = (async () => {
    const { loadPyodide } = await import(`${PY}pyodide.mjs`);
    const [py, code] = await Promise.all([
        loadPyodide({ indexURL: PY, packages: ['pandas', 'tzdata'] }),
        fetch(`kod.json${self.location.search}`).then(r => { if (!r.ok) throw new Error(`kod ${r.status}`); return r.json(); }),
    ]);
    for (const [path, text] of Object.entries(code)) {
        const full = `/uygulama/${path}`;
        py.FS.mkdirTree(full.slice(0, full.lastIndexOf('/')));
        py.FS.writeFile(full, text);
    }
    py.globals.set('SITE', new URL('../../', self.location.href).href);
    py.runPython("import sys; sys.path.insert(0, '/uygulama'); import tarayici_ortak; tarayici_ortak.SITE = SITE; import tarayici_plan");
    return py.globals.get('tarayici_plan') ?? py.pyimport('tarayici_plan');
})();
ready.then(() => postMessage({ type: 'hazir' }), e => postMessage({ type: 'yuklenemedi', error: String(e) }));
self.onmessage = async ({ data: feed }) => {
    try {
        const mod = await ready;
        mod.ortak.set_feed(JSON.stringify(feed));
        postMessage({ type: 'sonuc', data: JSON.parse(mod.hesapla()) });
    } catch (e) {
        postMessage({ type: 'hata', error: String(e).slice(-400) });
    }
};
