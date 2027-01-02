/* Sunucusuz site katmanı: /api isteklerini hazır dosyalara yönlendirir, canlı fiyatı TradingView'dan alır. */
(() => {
    const realFetch = window.fetch.bind(window);
    const minute = () => Math.floor(Date.now() / 60000);
    const file = async (name) => {
        const r = await realFetch(`data/${name}.json?t=${minute()}`);
        if (!r.ok) throw new Error(`${name}: ${r.status}`);
        return r.json();
    };
    const metaP = file('meta');
    const r2 = (v) => (v === null || v === undefined ? null : Math.round(v * 100) / 100);

    const scan = async (market, tickers, columns) => {
        // text/plain: tarayıcının ön izin (preflight) istemesini önler
        const r = await realFetch(`https://scanner.tradingview.com/${market}/scan`, {
            method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify({ symbols: { tickers }, columns }),
        });
        if (!r.ok) throw new Error(`TradingView ${r.status}`);
        return Object.fromEntries((await r.json()).data.map(x => [x.s, Object.fromEntries(columns.map((c, i) => [c, x.d[i]]))]));
    };
    const cached = (ms, fn) => {
        // Kaynak yanıt vermezse üst üste istek atılmaz, bir süre beklenir
        let at = 0, p = null;
        return () => {
            if (!p || Date.now() - at > ms) { at = Date.now(); p = fn(); p.catch(() => { at = Date.now() + 20000; }); }
            return p;
        };
    };
    const pick = (rows, tickers) => tickers.find(t => rows[t] && Number.isFinite(rows[t].close));

    // --- New York saati, piyasa ve seans
    const nyNow = (d = new Date()) => {
        const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hourCycle: 'h23', weekday: 'short',
            year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(d).map(x => [x.type, x.value]));
        return { wd: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(p.weekday), min: +p.hour * 60 + +p.minute, date: `${p.year}-${p.month}-${p.day}` };
    };
    const marketOpen = ({ wd, min }) => !(wd === 5 || (wd === 6 && min < 1080) || (wd === 4 && min >= 1020)) && !(min >= 1020 && min < 1080);
    const killzone = (meta) => {
        const ny = nyNow();
        if (!marketOpen(ny)) return { ...meta.closed_zone };
        const z = meta.zones.find(([a, b]) => ny.min >= a && ny.min < b);
        return z ? { active_zone: z[2], label: z[3], is_killzone: z[4], po3_phase: z[5], advice: z[6] } : { ...meta.dead_zone };
    };

    // TradingView'dan fiyat, trend ve plan için gereken her şey 10 saniyede tek istekle alınır
    const F = ['close', 'open', 'high', 'low', 'EMA20', 'EMA50', 'EMA200', 'RSI', 'ATR'];
    const cfd = cached(10000, async () => {
        const m = await metaP;
        return scan('cfd', m.tickers, [...new Set(['close', 'change', 'change_abs', 'open', 'high', 'low',
            ...[5, 15, 30, 60, 120, 240].flatMap(f => [`time|${f}`, `close[1]|${f}`]),
            ...m.mtf.flatMap(([, s]) => F.map(f => f + s))])]);
    });
    const live = async () => {
        const m = await metaP, rows = await cfd(), t = pick(rows, m.tickers);
        if (!t) throw new Error('fiyat yok');
        const { close: p, change: c, change_abs: ca, open: o, high: h, low: l } = rows[t], f = (v) => r2(v + m.price_offset);
        return { ticker: t, source: `TradingView ${t}`, price: f(p), change_pct: r2(c), change_abs: r2(ca), open: f(o), high: f(h), low: f(l),
            is_live: true, market_open: marketOpen(nyNow()) };
    };

    const world = cached(60000, () => scan('global', ['TVC:DXY', 'TVC:US10Y', 'TVC:VIX'], ['close', 'change']));
    const macro = async () => {
        const rows = await world();
        const g = (s) => (rows[s] ? [rows[s].close, rows[s].change] : [null, null]);
        const [d, dc] = g('TVC:DXY'), [y, yc] = g('TVC:US10Y'), [v, vc] = g('TVC:VIX');
        let score = 0;
        for (const [chg, lim] of [[vc, 2], [yc, 0.5], [dc, 0.15]]) if (chg !== null) score += chg <= -lim ? 1 : (chg >= lim ? -1 : 0);
        const [type, label] = score > 0 ? ['BULLISH_WIND', "NASDAQ'A MAKRO DESTEK"] : (score < 0 ? ['BEARISH_PRESSURE', "NASDAQ'A MAKRO BASKI"] : ['NEUTRAL', 'MAKRO DENGELİ']);
        return { dxy_price: r2(d), dxy_change_pct: r2(dc), us10y_yield: r2(y), us10y_change_pct: r2(yc), vix_price: r2(v), vix_change_pct: r2(vc),
            is_live: true, wind_type: type, wind_label: label, wind_badge: label };
    };

    // app/price_service.py içindeki _classify_tf_trend ile aynı kural
    const classify = (c, e20, e50, e200, rsi) => {
        let bull = 0, bear = 0;
        const cmp = (a, b) => { if (a > b) bull++; else if (a < b) bear++; };
        cmp(c, e20); cmp(e20, e50); cmp(c, e200);
        if (rsi >= 54) bull++; else if (rsi <= 46) bear++;
        if (bull >= 3 || (c > e20 && e20 > e50 && rsi >= 50)) return ['YÜKSELİŞ', 'BULLISH'];
        if (bear >= 3 || (c < e20 && e20 < e50 && rsi <= 50)) return ['DÜŞÜŞ', 'BEARISH'];
        return ['YATAY', 'NEUTRAL'];
    };
    const mtf = async () => {
        const m = await metaP;
        const rows = await cfd();
        const t = pick(rows, m.tickers), d = rows[t], k = m.price_offset;
        const tfs = m.mtf.map(([tf, sfx]) => {
            const [c, o, , , e20, e50, e200, rsi, atr] = F.map(f => d[f + sfx]);
            const [trend, code] = classify(c, e20, e50, e200, rsi);
            return { tf, close: r2(c + k), change_pct: r2((c - o) / (o + k) * 100), ema20: r2(e20 + k), ema50: r2(e50 + k), ema200: r2(e200 + k),
                rsi: Math.round(rsi * 10) / 10, atr: r2(atr), trend, trend_code: code };
        });
        const n = (x) => tfs.filter(z => z.trend_code === x).length, up = n('BULLISH'), dn = n('BEARISH');
        const code = up > dn ? 'BULLISH' : (dn > up ? 'BEARISH' : 'NEUTRAL');
        return { success: true, symbol: t, source: 'TradingView', is_live: true, overall_code: code, overall_bias: { BULLISH: 'YÜKSELİŞ', BEARISH: 'DÜŞÜŞ', NEUTRAL: 'YATAY' }[code],
            bullish_count: up, bearish_count: dn, neutral_count: n('NEUTRAL'), updated_at: new Date().toLocaleTimeString('tr-TR', { timeZone: 'Europe/Istanbul' }), timeframes: tfs };
    };

    const stamp = (iso) => new Date(iso).toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

    // --- Plan telefonda hesaplanır (plan-worker.js). Hesap hazır olana ya da çalışmazsa hazır dosyadaki plan gösterilir.
    const engine = { worker: null, ready: false, last: null, at: 0, waiting: [], askedAt: 0, retryAt: 0 };
    // Uygulamaya her dönüşte plan beklemeden yeniden hesaplanır
    document.addEventListener('visibilitychange', () => { if (!document.hidden) document.getElementById('btn-refresh-live-plan')?.click(); });
    const fresh = () => engine.last && Date.now() - engine.at < 120000;
    const startEngine = () => {
        if (engine.worker || Date.now() < engine.retryAt || !marketOpen(nyNow())) return;
        const drop = (e) => {
            console.warn('Plan motoru:', e);
            engine.worker?.terminate();
            Object.assign(engine, { worker: null, ready: false, retryAt: Date.now() + 30000 });
            engine.waiting.splice(0).forEach(f => f());
        };
        const v = new URL(document.querySelector('script[src*="site.js"]').src).search;
        engine.worker = new Worker(`static/plan/plan-worker.js${v}`, { type: 'module' });
        engine.worker.onerror = (e) => drop(e.message);
        engine.worker.onmessage = ({ data: d }) => {
            if (d.type === 'yuklenemedi') return drop(d.error);
            if (d.type === 'hazir') {
                engine.ready = true;
                document.getElementById('btn-refresh-live-plan')?.click();
                return;
            }
            if (d.type === 'sonuc') Object.assign(engine, { last: d.data, at: Date.now() });
            else console.warn('Plan hesabı:', d.error);
            engine.waiting.splice(0).forEach(f => f());
        };
    };
    const compute = async () => {
        const [c, g] = await Promise.all([cfd(), world().catch(() => ({}))]);
        await new Promise((done) => {
            // Telefon uygulamayı arka planda dondurduysa yanıtsız kalan istek yenilenir
            if (engine.waiting.push(done) === 1 || Date.now() - engine.askedAt > 15000) {
                engine.askedAt = Date.now();
                engine.worker?.postMessage({ cfd: c, global: g });
            }
            setTimeout(done, 9000);
        });
    };
    const plan = async () => {
        startEngine();
        if (engine.ready && marketOpen(nyNow())) {
            await compute().catch(e => console.warn('Plan verisi:', e.message));
            if (fresh()) return { ...engine.last.plan, live_calc: true };
        }
        const [p, l] = await Promise.all([file('live-plan'), live().catch(() => null)]);
        p.updated_at = stamp(p.generated_at);
        const wait = (label, why) => Object.assign(p, { action: 'NO_TRADE', direction: 'NEUTRAL', grade: 'PAS', lot_advice: '0x Bekle', action_label_tr: label, invalidation_tr: why, is_live: false });
        if (l) p.spot_price = l.price;
        const age = (Date.now() - new Date(p.generated_at)) / 60000;
        if (!marketOpen(nyNow())) return wait('PİYASA KAPALI — BEKLE', 'Piyasa kapalı. Seviyeler son kapanışa göre hesaplandı, açılışta değişir.');
        if (engine.worker && !engine.ready) return wait('PLAN HESAPLANIYOR…', 'Canlı plan hazırlanıyor, birkaç saniye sürer. Aşağıdaki seviyeler önceki hesaptan.');
        if (!p.market_open || age > 60) return wait('PLAN ESKİ — BEKLE', `Plan en son ${p.updated_at} TR'de hesaplandı. Fiyat canlı, ama bu seviyelerle işlem açma.`);
        const sign = p.direction === 'LONG' ? 1 : (p.direction === 'SHORT' ? -1 : 0);
        if (l && sign && (l.price - p.stop_loss) * sign <= 0) return wait('STOP AŞILDI — BEKLE', 'Fiyat planın stop seviyesini geçti; bu plan artık geçersiz.');
        return p;
    };
    const status = async () => {
        const [s, m, l, mc] = await Promise.all([file('status'), metaP, live().catch(() => null), macro().catch(() => null)]);
        if (l) s.live = l;
        if (mc) s.macro = mc;
        s.killzone = killzone(m);
        if (s.state) s.state.is_today = s.state.date === nyNow().date;
        return s;
    };

    const route = async (u) => {
        const q = u.searchParams, path = u.pathname.replace(/^.*\/api\//, '');
        if (path === 'status') return status();
        if (path === 'mtf') return mtf().catch(() => file('mtf'));
        if (path === 'live-plan') return plan();
        if (path === 'ict/analysis' && fresh()) return engine.last.ict;
        if (path === 'liquidity-heatmap' && fresh()) return engine.last.liquidity;
        if (path === 'backtest') return file(`backtest-${q.get('days')}-${q.get('strategy')}`);
        if (path === 'backtest/compare') return file(`compare-${q.get('days')}`);
        if (path === 'trade/chart-data') return file(`chart/${q.get('interval')}-${q.get('date')}`).catch(() => ({ success: false, error: 'Bu günün grafiği yok.' }));
        if (path.startsWith('telegram')) return { enabled: false, has_token: false };
        return file(path.replace(/\//g, '-'));
    };
    window.fetch = (input, init) => {
        const url = typeof input === 'string' ? input : input.url;
        if (!url.startsWith('/api/')) return realFetch(input, init);
        return route(new URL(url, location.origin)).then(o => new Response(JSON.stringify(o), { headers: { 'Content-Type': 'application/json' } }));
    };

    // socket.io yerine: 4 saniyede bir canlı fiyat
    window.io = () => {
        const h = {};
        const tick = async () => {
            if (document.hidden) return;
            try {
                const [m, l, mc] = await Promise.all([metaP, live(), macro().catch(() => null)]);
                h.connect?.();
                h.price_tick?.({ live: l, macro: mc, killzone: killzone(m) });
            } catch (e) { h.disconnect?.(); }
        };
        setTimeout(tick, 50);
        setInterval(tick, 4000);
        document.addEventListener('visibilitychange', tick);
        return { on: (ev, cb) => { h[ev] = cb; } };
    };
})();
