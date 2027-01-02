document.addEventListener('DOMContentLoaded', () => {
    // =========================================================================
    // STRICT 4-COLOR THEME CONSTANTS (Black, White, Red, Gold Yellow ONLY)
    // =========================================================================
    const THEME = {
        bgPage: '#050505',
        bgChart: '#0a0a0a',
        bgCard: '#0d0d0d',
        bgElevated: '#151515',
        border: '#242424',
        borderStrong: '#333333',
        grid: '#1a1a1a',
        white: '#ffffff',
        secondary: '#d4d4d4',
        muted: '#8a8a8a',
        gold: '#d4af37',
        goldBright: '#f5c542',
        goldFillTop: 'rgba(245, 197, 66, 0.24)',
        goldFillBottom: 'rgba(245, 197, 66, 0.0)',
        red: '#dc2626',
        redBright: '#ef4444'
    };

    // =========================================================================
    // HELPERS
    // =========================================================================
    function escapeHtml(value) {
        if (value === null || value === undefined) return '';
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function cleanLabel(text) {
        if (!text) return '';
        return String(text)
            .replace(/[🔵🟢🟣🟡🔴💀🤖⚡🛡️📐🏆📊🏛️🎯🔥🧲📅☀️⏱️🎙️🗽🪤]+/gu, '')
            .replace(/\s{2,}/g, ' ')
            .trim();
    }

    function fmtPrice(val, prefix = '') {
        const num = Number(val);
        if (val === null || val === undefined || !Number.isFinite(num) || num <= 0) {
            return '--';
        }
        return `${prefix}${num.toFixed(2)}`;
    }

    function fmtSigned(val, decimals = 2, suffix = '') {
        const num = Number(val);
        if (val === null || val === undefined || !Number.isFinite(num)) return '--';
        const sign = num > 0 ? '+' : '';
        return `${sign}${num.toFixed(decimals)}${suffix}`;
    }

    function normalizeSentimentClass(badgeOrColor) {
        const str = String(badgeOrColor || '').toUpperCase();
        if (str.includes('BULL') || str.includes('YÜKSEL') || str.includes('POZİTİF') || str.includes('F5C542') || str.includes('D4AF37')) {
            return 'badge-gold';
        }
        if (str.includes('BEAR') || str.includes('DÜŞÜŞ') || str.includes('NEGATİF') || str.includes('EF4444') || str.includes('DC2626')) {
            return 'badge-red';
        }
        return 'badge-white';
    }

    // =========================================================================
    // DOM REFERENCES
    // =========================================================================
    const el = {
        // Header
        headerPrice: document.getElementById('header-price'),
        headerChange: document.getElementById('header-change'),
        headerHigh: document.getElementById('header-high'),
        headerLow: document.getElementById('header-low'),
        headerDxyVal: document.getElementById('header-dxy-val'),
        headerDxyChg: document.getElementById('header-dxy-chg'),
        headerVixVal: document.getElementById('header-vix-val'),
        headerVixChg: document.getElementById('header-vix-chg'),
        lblOpen: document.getElementById('lbl-open'),
        signalTrackNote: document.getElementById('signal-track-note'),
        lpTrackNote: document.getElementById('lp-track-note'),
        btVerdict: document.getElementById('bt-verdict'),
        btVerdictDesc: document.getElementById('bt-verdict-desc'),
        btVerdictBanner: document.getElementById('bt-verdict-banner'),
        headerUs10yVal: document.getElementById('header-us10y-val'),
        turkeyClock: document.getElementById('turkey-clock'),
        headerKillzonePill: document.getElementById('header-killzone-pill'),
        headerKillzone: document.getElementById('header-killzone'),
        connDot: document.getElementById('conn-dot'),
        connLabel: document.getElementById('conn-label'),

        // MTF Strip
        mtfOverallBadge: document.getElementById('mtf-overall-badge'),
        mtfSummaryMeta: document.getElementById('mtf-summary-meta'),
        mtfCardsContainer: document.getElementById('mtf-cards-container'),

        // Live Instant Trade Plan
        livePlanCard: document.getElementById('live-plan-card'),
        lpMetaSubtitle: document.getElementById('lp-meta-subtitle'),
        lpUpdatedAt: document.getElementById('lp-updated-at'),
        btnRefreshLivePlan: document.getElementById('btn-refresh-live-plan'),
        lpNewsGuard: document.getElementById('lp-news-guard'),
        lpNewsGuardText: document.getElementById('lp-news-guard-text'),
        lpNewsGuardBadge: document.getElementById('lp-news-guard-badge'),
        lpActionBadge: document.getElementById('lp-action-badge'),
        lpVerdictHeadline: document.getElementById('lp-verdict-headline'),
        lpVerdictSub: document.getElementById('lp-verdict-sub'),
        lpConfidenceScore: document.getElementById('lp-confidence-score'),
        lpConfidenceBar: document.getElementById('lp-confidence-bar'),
        lpGradeBadge: document.getElementById('lp-grade-badge'),
        lpLotAdvice: document.getElementById('lp-lot-advice'),
        lpSpotPrice: document.getElementById('lp-spot-price'),
        lpEntryZone: document.getElementById('lp-entry-zone'),
        lpEntryIdeal: document.getElementById('lp-entry-ideal'),
        lpStopLoss: document.getElementById('lp-stop-loss'),
        lpRiskDollars: document.getElementById('lp-risk-dollars'),
        lpBeTrigger: document.getElementById('lp-be-trigger'),
        lpBeDistance: document.getElementById('lp-be-distance'),
        lpTp1: document.getElementById('lp-tp1'),
        lpTp1Dist: document.getElementById('lp-tp1-dist'),
        lpTp2: document.getElementById('lp-tp2'),
        lpTp2Dist: document.getElementById('lp-tp2-dist'),
        lpRrRatio: document.getElementById('lp-rr-ratio'),
        lpRrSub: document.getElementById('lp-rr-sub'),
        lpFactorsList: document.getElementById('lp-factors-list'),
        lpDirectionBadge: document.getElementById('lp-direction-badge'),
        lpReasonsList: document.getElementById('lp-reasons-list'),
        lpInvalidationBox: document.getElementById('lp-invalidation-box'),

        // ICT Radar
        ictKillzoneBadge: document.getElementById('ict-killzone-badge'),
        ictPo3Badge: document.getElementById('ict-po3-badge'),
        ictBiasBadge: document.getElementById('ict-bias-badge'),
        ictScoreVal: document.getElementById('ict-score-val'),
        ictZoneLabel: document.getElementById('ict-zone-label'),
        ictRangeLow: document.getElementById('ict-range-low'),
        ictEqVal: document.getElementById('ict-eq-val'),
        ictRangeHigh: document.getElementById('ict-range-high'),
        ictPriceMarker: document.getElementById('ict-price-marker'),
        ictOteBull: document.getElementById('ict-ote-bull'),
        ictOteBear: document.getElementById('ict-ote-bear'),
        ictSweepVal: document.getElementById('ict-sweep-val'),
        ictMssVal: document.getElementById('ict-mss-val'),
        ictModelVal: document.getElementById('ict-model-val'),
        ictKzAdvice: document.getElementById('ict-kz-advice'),
        ictPdArraysList: document.getElementById('ict-pd-arrays-list'),

        // Daily Asia Session & Signal
        sessionSyncBadge: document.getElementById('session-sync-badge'),
        sessionMacroWind: document.getElementById('session-macro-wind'),
        valOpen: document.getElementById('val-open-price'),
        valHigh: document.getElementById('val-high-price'),
        valLow: document.getElementById('val-low-price'),
        valRange: document.getElementById('val-range-value'),
        badgeRangeCat: document.getElementById('badge-range-cat'),
        signalBox: document.getElementById('signal-box'),
        signalDirection: document.getElementById('signal-direction'),
        signalTypePill: document.getElementById('signal-type-pill'),
        signalTimeBadge: document.getElementById('signal-time-badge'),
        valSigEntry: document.getElementById('val-sig-entry'),
        valSigTp: document.getElementById('val-sig-tp'),
        valSigSl: document.getElementById('val-sig-sl'),
        valSigBe: document.getElementById('val-sig-be'),
        signalDescBox: document.getElementById('signal-desc-box'),

        // Liquidity Tab
        liqTotalBsl: document.getElementById('liq-total-bsl'),
        liqTotalSsl: document.getElementById('liq-total-ssl'),
        liqClosestBsl: document.getElementById('liq-closest-bsl'),
        liqClosestSsl: document.getElementById('liq-closest-ssl'),
        liqSpotPrice: document.getElementById('liq-spot-price'),
        liqUpdatedAt: document.getElementById('liq-updated-at'),
        liqMagneticBanner: document.getElementById('liq-magnetic-banner'),
        liqMagneticBias: document.getElementById('liq-magnetic-bias'),
        liqMagneticDesc: document.getElementById('liq-magnetic-desc'),
        liqLiveBadge: document.getElementById('liq-live-badge'),
        liqBarsContainer: document.getElementById('liquidity-bars-container'),
        liqPoolsList: document.getElementById('liquidity-pools-list'),

        // Backtest Tab
        backtestDaysSelect: document.getElementById('backtest-days-select'),
        backtestStrategySelect: document.getElementById('backtest-strategy-select'),
        btnRunBacktest: document.getElementById('btn-run-backtest'),
        btnCompareStrategies: document.getElementById('btn-compare-strategies'),
        backtestMetaText: document.getElementById('backtest-meta-text'),
        comparisonContainer: document.getElementById('strategy-comparison-container'),
        comparisonTbody: document.getElementById('comparison-tbody'),
        btnCloseComparison: document.getElementById('btn-close-comparison'),
        btTotalTrades: document.getElementById('bt-total-trades'),
        btWinRate: document.getElementById('bt-win-rate'),
        btWinLoss: document.getElementById('bt-win-loss'),
        btTotalPnl: document.getElementById('bt-total-pnl'),
        btProfitFactor: document.getElementById('bt-profit-factor'),
        equityStrategyBadge: document.getElementById('equity-strategy-badge'),
        backtestTableBody: document.getElementById('backtest-table-body'),

        // Calendar & News Tab
        btnRefreshCalendar: document.getElementById('btn-refresh-calendar'),
        calendarSourceMeta: document.getElementById('calendar-source-meta'),
        calendarStatusWrap: document.getElementById('calendar-status-wrap'),
        calendarStatusMsg: document.getElementById('calendar-status-msg'),
        calendarTableBody: document.getElementById('calendar-table-body'),
        btnRefreshNews: document.getElementById('btn-refresh-news'),
        newsSourceMeta: document.getElementById('news-source-meta'),
        newsStatusMsg: document.getElementById('news-status-msg'),
        newsFeedList: document.getElementById('news-feed-list'),

        // Trade Chart Modal
        tradeModal: document.getElementById('trade-chart-modal'),
        btnCloseModal: document.getElementById('btn-close-modal'),
        modalTitle: document.getElementById('modal-trade-title'),
        modalBadge: document.getElementById('modal-trade-badge'),
        mValOpen: document.getElementById('m-val-open'),
        mValRange: document.getElementById('m-val-range'),
        mValEntry: document.getElementById('m-val-entry'),
        mValExit: document.getElementById('m-val-exit'),
        mValPnl: document.getElementById('m-val-pnl'),
        mValReason: document.getElementById('m-val-reason'),
        modalChartContainer: document.getElementById('modal-lw-chart-container'),
        modalObvContainer: document.getElementById('modal-lw-obv-container'),

        // Telegram Modal
        btnOpenTg: document.getElementById('btn-open-telegram'),
        tgModal: document.getElementById('telegram-modal'),
        btnCloseTg: document.getElementById('btn-close-tg-modal'),
        tgForm: document.getElementById('tg-config-form'),
        tgBotToken: document.getElementById('tg-bot-token'),
        tgChatId: document.getElementById('tg-chat-id'),
        tgEnabled: document.getElementById('tg-enabled'),
        btnAutoChatId: document.getElementById('btn-auto-chat-id'),
        btnTestTg: document.getElementById('btn-test-tg'),
        tgBadgeStatus: document.getElementById('telegram-badge-status'),
        tgStatusMsg: document.getElementById('tg-status-msg')
    };

    // Runtime state
    let cachedTrades = [];
    let activeStrategyKey = '';
    let strategiesPromise = null;
    let backtestLoaded = false;
    let calendarLoaded = false;
    let equityChartInstance = null;
    let lwChartInstance = null;
    let lwObvInstance = null;
    let backtestInterval = '5m';
    let liqCentered = false;

    // =========================================================================
    // 1. TRADINGVIEW LIVE CHART (config.TICKER)
    // =========================================================================
    function initTradingViewWidget() {
        if (typeof TradingView === 'undefined' || !document.getElementById('tradingview_chart')) {
            return;
        }
        new TradingView.widget({
            autosize: true,
            symbol: document.body.dataset.ticker,
            interval: '15',
            timezone: 'Europe/Istanbul',
            theme: 'dark',
            style: '1',
            locale: 'tr',
            toolbar_bg: THEME.bgCard,
            enable_publishing: false,
            hide_side_toolbar: false,
            allow_symbol_change: true,
            details: false,
            hotlist: false,
            calendar: false,
            studies: ['STD;Relative_Strength_Index', 'STD;Average_True_Range'],
            overrides: {
                'paneProperties.background': THEME.bgChart,
                'paneProperties.vertGridProperties.color': THEME.grid,
                'paneProperties.horzGridProperties.color': THEME.grid,
                'mainSeriesProperties.candleStyle.upColor': THEME.goldBright,
                'mainSeriesProperties.candleStyle.downColor': THEME.redBright,
                'mainSeriesProperties.candleStyle.borderUpColor': THEME.goldBright,
                'mainSeriesProperties.candleStyle.borderDownColor': THEME.redBright,
                'mainSeriesProperties.candleStyle.wickUpColor': THEME.goldBright,
                'mainSeriesProperties.candleStyle.wickDownColor': THEME.redBright
            },
            container_id: 'tradingview_chart'
        });
    }

    // =========================================================================
    // 2. ISTANBUL CLOCK (UTC+3) & KILLZONE PILL
    // =========================================================================
    function updateClock() {
        const now = new Date();
        const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
        const istanbul = new Date(utcMs + 3 * 3600000);
        const h = String(istanbul.getHours()).padStart(2, '0');
        const m = String(istanbul.getMinutes()).padStart(2, '0');
        const s = String(istanbul.getSeconds()).padStart(2, '0');
        if (el.turkeyClock) {
            el.turkeyClock.textContent = `${h}:${m}:${s}`;
        }
    }

    function updateKillzonePill(kz) {
        if (!kz || !el.headerKillzone || !el.headerKillzonePill) return;
        const shortLabel = cleanLabel(kz.label || kz.active_zone || 'Killzone').split('•')[0].trim();
        el.headerKillzone.textContent = shortLabel;
        el.headerKillzonePill.className = kz.is_killzone ? 'pill pill-gold' : 'pill';
    }

    // =========================================================================
    // 3. TOP BAR: LIVE PRICE, DAILY H/L, MACRO & SESSION STATE
    // =========================================================================
    function updateLivePriceUI(live) {
        if (!live) return;
        const priceNum = Number(live.price);
        if (el.headerPrice) {
            el.headerPrice.textContent = (live.price !== null && live.price !== undefined && Number.isFinite(priceNum) && priceNum > 0)
                ? priceNum.toFixed(2)
                : '--';
        }

        if (el.headerChange) {
            const chgPct = Number(live.change_pct);
            const chgAbs = Number(live.change_abs);
            if (Number.isFinite(chgPct) && Number.isFinite(chgAbs)) {
                const sign = chgPct >= 0 ? '+' : '';
                el.headerChange.textContent = `${sign}${chgAbs.toFixed(2)} (${sign}${chgPct.toFixed(2)}%)`;
                el.headerChange.className = chgPct >= 0 ? 'spot-change up' : 'spot-change down';
            } else {
                el.headerChange.textContent = '--';
                el.headerChange.className = 'spot-change';
            }
        }

        const dayHigh = live.high ?? live.day_high ?? live.high_24h;
        const dayLow = live.low ?? live.day_low ?? live.low_24h;
        if (el.headerHigh) el.headerHigh.textContent = fmtPrice(dayHigh);
        if (el.headerLow) el.headerLow.textContent = fmtPrice(dayLow);
    }

    function updateMacroUI(macro) {
        if (!macro) return;

        if (el.headerDxyVal) {
            const dxy = Number(macro.dxy_price);
            el.headerDxyVal.textContent = (macro.dxy_price !== null && macro.dxy_price !== undefined && Number.isFinite(dxy) && dxy > 0)
                ? dxy.toFixed(2)
                : '--';
        }
        if (el.headerDxyChg) {
            const dxyChg = Number(macro.dxy_change_pct);
            if (macro.dxy_price !== null && macro.dxy_price !== undefined && Number.isFinite(dxyChg)) {
                const sign = dxyChg >= 0 ? '+' : '';
                el.headerDxyChg.textContent = `${sign}${dxyChg.toFixed(2)}%`;
                // Dolar düşüşü Nasdaq için destek (altın), yükselişi baskı (kırmızı)
                el.headerDxyChg.className = dxyChg <= -0.05
                    ? 'font-mono text-gold'
                    : (dxyChg >= 0.05 ? 'font-mono text-red' : 'font-mono text-muted');
            } else {
                el.headerDxyChg.textContent = '';
            }
        }
        if (el.headerVixVal) {
            const vix = Number(macro.vix_price);
            const vChg = Number(macro.vix_change_pct);
            const ok = macro.vix_price !== null && macro.vix_price !== undefined && vix > 0;
            el.headerVixVal.textContent = ok ? vix.toFixed(2) : '--';
            el.headerVixChg.textContent = ok && Number.isFinite(vChg) ? `${vChg >= 0 ? '+' : ''}${vChg.toFixed(1)}%` : '';
            el.headerVixChg.className = vChg <= -1 ? 'font-mono text-gold' : (vChg >= 1 ? 'font-mono text-red' : 'font-mono text-muted');
        }
        if (el.headerUs10yVal) {
            const us10y = Number(macro.us10y_yield);
            el.headerUs10yVal.textContent = (macro.us10y_yield !== null && macro.us10y_yield !== undefined && Number.isFinite(us10y) && us10y > 0)
                ? `${us10y.toFixed(2)}%`
                : '--';
        }

        if (el.sessionMacroWind) {
            const label = cleanLabel(macro.wind_label || macro.wind_badge || 'Makro Dengeli');
            el.sessionMacroWind.textContent = label || 'Makro Dengeli';
            if (macro.wind_type === 'BULLISH_WIND') {
                el.sessionMacroWind.className = 'badge badge-gold';
            } else if (macro.wind_type === 'BEARISH_PRESSURE') {
                el.sessionMacroWind.className = 'badge badge-red';
            } else {
                el.sessionMacroWind.className = 'badge badge-white';
            }
        }
    }

    function updateStrategyStateUI(state) {
        if (!state) return;

        if (el.valOpen) el.valOpen.textContent = fmtPrice(state.open_price);
        if (el.valHigh) el.valHigh.textContent = fmtPrice(state.high_price);
        if (el.valLow) el.valLow.textContent = fmtPrice(state.low_price);

        const rVal = Number(state.range_value);
        if (el.valRange) {
            el.valRange.textContent = (state.range_value !== null && state.range_value !== undefined && Number.isFinite(rVal) && rVal > 0)
                ? `${rVal.toFixed(1)} puan`
                : '--';
        }

        if (el.badgeRangeCat) el.badgeRangeCat.textContent = state.range_note || 'Bekleniyor';
        if (el.lblOpen && state.open_label) el.lblOpen.textContent = `${state.open_label} Açılış`;

        if (el.sessionSyncBadge) {
            const dayTxt = state.date ? state.date.split('-').reverse().slice(0, 2).join('.') : '';
            el.sessionSyncBadge.textContent = !state.session_synced ? 'ABD AÇILIŞI'
                : (state.is_today ? `${state.box_label} • BUGÜN` : `SON SEANS ${dayTxt} • ${state.box_label}`);
            el.sessionSyncBadge.className = state.is_today ? 'badge badge-gold' : 'badge badge-muted';
        }

        if (el.signalTrackNote) el.signalTrackNote.textContent = state.track_note || '';

        renderActiveSignal(state.active_signal, state);
    }

    function renderActiveSignal(sig, state) {
        if (!el.signalBox) return;

        if (!sig || !sig.direction || sig.direction === 'NEUTRAL') {
            el.signalBox.className = 'signal-box';
            const waiting = !sig || sig.signal_type === 'WAITING';
            el.signalDirection.textContent = waiting ? 'Sinyal Bekleniyor' : 'İşlem Yok';
            el.signalDirection.className = 'signal-title text-white';
            el.signalTypePill.textContent = 'Açılış kutusu kırılımı izleniyor';
            el.signalTimeBadge.textContent = waiting ? 'BEKLEMEDE' : 'PAS';
            el.signalTimeBadge.className = 'badge badge-muted font-mono';
            el.valSigEntry.textContent = '--';
            el.valSigTp.textContent = '--';
            el.valSigSl.textContent = '--';
            el.valSigBe.textContent = '--';
            el.signalDescBox.textContent = cleanLabel(sig && sig.description) || 'ABD açılışı bekleniyor.';
            return;
        }

        const isLong = sig.direction === 'BULLISH' || sig.direction === 'LONG';
        el.signalBox.className = isLong ? 'signal-box long' : 'signal-box short';
        const past = state && !state.is_today;
        el.signalDirection.textContent = (isLong ? 'LONG / ALIŞ' : 'SHORT / SATIŞ') + (past ? ' • SON SEANS' : ' SİNYALİ');
        el.signalDirection.className = isLong ? 'signal-title text-gold-bright' : 'signal-title text-red';
        el.signalTypePill.textContent = cleanLabel(sig.signal_type ? sig.signal_type.replace(/_/g, ' ') : 'Seans Sinyali');
        el.signalTimeBadge.textContent = `${sig.entry_time_str || '--'} TR`;
        el.signalTimeBadge.className = isLong ? 'badge badge-gold font-mono' : 'badge badge-red font-mono';

        const entryP = sig.signal_price ?? (state ? state.signal_price : null);
        const tpP = sig.tp_price;
        const slP = sig.sl_price;
        const beP = sig.be_trigger_price;

        el.valSigEntry.textContent = fmtPrice(entryP);
        el.valSigTp.textContent = fmtPrice(tpP);
        el.valSigSl.textContent = fmtPrice(slP);
        el.valSigBe.textContent = fmtPrice(beP);
        el.signalDescBox.textContent = cleanLabel(`${sig.description || ''} ${sig.exit_note || ''}`);
    }

    async function loadStatus() {
        try {
            const res = await fetch('/api/status');
            if (!res.ok) return;
            const data = await res.json();
            if (data.live) updateLivePriceUI(data.live);
            if (data.macro) updateMacroUI(data.macro);
            if (data.state) updateStrategyStateUI(data.state);
            if (data.killzone) updateKillzonePill(data.killzone);
        } catch (err) {
            console.error('Status fetch error:', err);
        }
    }

    // =========================================================================
    // 4. REAL MULTI-TIMEFRAME STRIP (GET /api/mtf)
    // =========================================================================
    async function loadMTF() {
        if (!el.mtfCardsContainer) return;
        try {
            const res = await fetch('/api/mtf');
            const data = await res.json();
            if (!data || !data.success || !Array.isArray(data.timeframes) || data.timeframes.length === 0) {
                el.mtfCardsContainer.innerHTML = '<div class="empty-state">Çoklu zaman dilimi verisi şu an alınamadı.</div>';
                return;
            }

            if (el.mtfOverallBadge) {
                const overall = data.overall_bias || 'YATAY';
                el.mtfOverallBadge.textContent = `GENEL: ${overall}`;
                if (data.overall_code === 'BULLISH') {
                    el.mtfOverallBadge.className = 'badge badge-gold';
                } else if (data.overall_code === 'BEARISH') {
                    el.mtfOverallBadge.className = 'badge badge-red';
                } else {
                    el.mtfOverallBadge.className = 'badge badge-white';
                }
            }

            if (el.mtfSummaryMeta) {
                const src = data.source || 'Canlı';
                const upd = data.updated_at ? ` • ${data.updated_at} TR` : '';
                el.mtfSummaryMeta.textContent = `${data.bullish_count ?? 0} Yükseliş / ${data.bearish_count ?? 0} Düşüş • ${src}${upd}`;
            }

            el.mtfCardsContainer.innerHTML = data.timeframes.map(item => {
                const code = String(item.trend_code || 'NEUTRAL').toUpperCase();
                const cardCls = code === 'BULLISH' ? 'mtf-card bullish' : (code === 'BEARISH' ? 'mtf-card bearish' : 'mtf-card neutral');
                const badgeCls = code === 'BULLISH' ? 'badge badge-gold' : (code === 'BEARISH' ? 'badge badge-red' : 'badge badge-white');
                const chgNum = Number(item.change_pct);
                const chgCls = Number.isFinite(chgNum)
                    ? (chgNum > 0 ? 'text-gold' : (chgNum < 0 ? 'text-red' : 'text-muted'))
                    : 'text-muted';
                const chgText = Number.isFinite(chgNum) ? fmtSigned(chgNum, 2, '%') : '--';

                const rsiVal = Number.isFinite(Number(item.rsi)) ? Number(item.rsi).toFixed(1) : '--';
                const ema20 = fmtPrice(item.ema20);
                const ema200 = fmtPrice(item.ema200);

                return `
                    <div class="${cardCls}">
                        <div class="mtf-head">
                            <span class="mtf-tf">${escapeHtml(item.tf)}</span>
                            <span class="${badgeCls}">${escapeHtml(item.trend || 'YATAY')}</span>
                        </div>
                        <div class="flex-between">
                            <span class="mtf-price">${fmtPrice(item.close)}</span>
                            <span class="font-mono ${chgCls}" style="font-size:11px; font-weight:700;">${chgText}</span>
                        </div>
                        <div class="mtf-meta">
                            <div class="mtf-row"><span>RSI(14)</span><strong>${rsiVal}</strong></div>
                            <div class="mtf-row"><span>EMA20</span><strong>${ema20}</strong></div>
                            <div class="mtf-row"><span>EMA200</span><strong>${ema200}</strong></div>
                        </div>
                    </div>
                `;
            }).join('');
        } catch (err) {
            console.error('MTF load error:', err);
            el.mtfCardsContainer.innerHTML = '<div class="empty-state">MTF verisi yüklenirken bağlantı hatası oluştu.</div>';
        }
    }

    // =========================================================================
    // 4B. LIVE INSTANT TRADE PLAN (GET /api/live-plan — 10s AUTO REFRESH)
    // =========================================================================
    async function loadLivePlan(isManual = false) {
        if (!el.livePlanCard) return;

        const refreshIcon = el.btnRefreshLivePlan ? el.btnRefreshLivePlan.querySelector('i') : null;
        if (isManual && el.btnRefreshLivePlan) {
            el.btnRefreshLivePlan.disabled = true;
            if (refreshIcon) refreshIcon.classList.add('fa-spin');
        }

        try {
            const res = await fetch('/api/live-plan');
            const data = await res.json();
            if (!data || !data.success) {
                if (el.lpVerdictHeadline) {
                    el.lpVerdictHeadline.textContent = 'Anlık işlem planı şu an alınamadı.';
                }
                return;
            }

            const action = String(data.action || 'NO_TRADE').toUpperCase();
            const direction = String(data.direction || 'NEUTRAL').toUpperCase();
            const score = Math.max(0, Math.min(100, Math.round(Number(data.confidence_score || 0))));
            const grade = String(data.grade || 'PAS').toUpperCase();
            const ng = data.news_guard || {};
            const wl = data.watch_levels || {};

            // Card border accent
            let cardCls = 'card live-plan-card';
            if (action === 'LONG') cardCls += ' lp-long';
            else if (action === 'SHORT') cardCls += ' lp-short';
            else if (action === 'WAIT_LIMIT_LONG') cardCls += ' lp-limit-long';
            else if (action === 'WAIT_LIMIT_SHORT') cardCls += ' lp-limit-short';
            el.livePlanCard.className = cardCls;

            // Header subtitle & timestamp
            if (el.lpMetaSubtitle) {
                const src = cleanLabel(data.spot_source || 'TradingView');
                const basis = Number(data.futures_basis);
                const basisTxt = Number.isFinite(basis) ? ` • Vadeli farkı: ${fmtSigned(-basis, 1)} puan` : '';
                el.lpMetaSubtitle.textContent = `${src}${basisTxt} • 4-Faktör Canlı Confluence`;
            }
            if (el.lpUpdatedAt) {
                el.lpUpdatedAt.textContent = `${data.updated_at || '--:--'} TR ${data.live_calc ? '• 10s oto' : 'hesabı'}`;
                el.lpUpdatedAt.className = data.is_live === false
                    ? 'badge badge-muted font-mono'
                    : 'badge badge-gold font-mono';
            }

            // News Guard Warning Bar
            if (el.lpNewsGuard) {
                if (ng.active) {
                    el.lpNewsGuard.classList.remove('hidden');
                    if (el.lpNewsGuardText) {
                        const evParts = [];
                        if (ng.event_title) evParts.push(cleanLabel(ng.event_title));
                        if (ng.message_tr) evParts.push(cleanLabel(ng.message_tr));
                        el.lpNewsGuardText.textContent = evParts.join(' — ') || 'Yüksek etkili USD verisi nedeniyle yeni işlem durduruldu.';
                    }
                    if (el.lpNewsGuardBadge) {
                        const mins = ng.minutes_to_event;
                        el.lpNewsGuardBadge.textContent = (mins !== null && mins !== undefined && Number.isFinite(Number(mins)))
                            ? `${ng.event_time || ''} (${Number(mins) >= 0 ? `${Math.round(Number(mins))} dk` : 'YAYINLANDI'})`.trim()
                            : (ng.event_time || 'YÜKSEK ETKİ');
                    }
                } else {
                    el.lpNewsGuard.classList.add('hidden');
                }
            }

            // Verdict Action Badge
            if (el.lpActionBadge) {
                let badgeCls = 'lp-action-badge action-wait';
                let fallbackLabel = 'BEKLE — İŞLEM YOK';
                if (action === 'LONG') {
                    badgeCls = 'lp-action-badge action-long';
                    fallbackLabel = 'CANLI ALIM (LONG)';
                } else if (action === 'SHORT') {
                    badgeCls = 'lp-action-badge action-short';
                    fallbackLabel = 'CANLI SATIŞ (SHORT)';
                } else if (action === 'WAIT_LIMIT_LONG') {
                    badgeCls = 'lp-action-badge action-limit-long';
                    fallbackLabel = 'LİMİT PUSU (LONG)';
                } else if (action === 'WAIT_LIMIT_SHORT') {
                    badgeCls = 'lp-action-badge action-limit-short';
                    fallbackLabel = 'LİMİT PUSU (SHORT)';
                }
                el.lpActionBadge.className = badgeCls;
                el.lpActionBadge.textContent = cleanLabel(data.action_label_tr || fallbackLabel);
            }

            // Verdict Headline & Sub
            if (el.lpVerdictHeadline) {
                if (action === 'NO_TRADE' && (wl.long_breakout || wl.short_breakdown)) {
                    el.lpVerdictHeadline.textContent = `İzleme Kırılımı: Long > ${fmtPrice(wl.long_breakout)} | Short < ${fmtPrice(wl.short_breakdown)}`;
                } else {
                    el.lpVerdictHeadline.textContent = cleanLabel(data.entry_anchor_label || 'Nasdaq Yapısal Plan');
                }
            }
            if (el.lpVerdictSub) {
                const kzTxt = cleanLabel(data.killzone_label || 'Aktif Seans');
                const atr1 = Number(data.atr_1h);
                const atr4 = Number(data.atr_4h);
                const atrPart = Number.isFinite(atr1) && atr1 > 0
                    ? ` • 1H ATR ${atr1.toFixed(0)}${Number.isFinite(atr4) && atr4 > 0 ? ` / 4H ${atr4.toFixed(0)}` : ''}`
                    : '';
                el.lpVerdictSub.textContent = `${kzTxt}${atrPart}`;
            }

            // Hero Metrics: Confidence, Grade, Lot, Spot
            if (el.lpConfidenceScore) {
                el.lpConfidenceScore.textContent = `${score}/100`;
                el.lpConfidenceScore.className = score >= 68
                    ? (direction === 'SHORT' ? 'lp-metric-val text-red' : 'lp-metric-val text-gold-bright')
                    : (score >= 50 ? 'lp-metric-val text-white' : 'lp-metric-val text-muted');
            }
            if (el.lpConfidenceBar) {
                el.lpConfidenceBar.style.width = `${score}%`;
                el.lpConfidenceBar.className = direction === 'SHORT' || ng.active || score < 45
                    ? 'lp-score-fill fill-red'
                    : (direction === 'NEUTRAL' && score < 68 ? 'lp-score-fill fill-white' : 'lp-score-fill');
            }
            if (el.lpGradeBadge) {
                el.lpGradeBadge.textContent = grade;
                el.lpGradeBadge.className = (grade === 'A+' || grade === 'A')
                    ? (direction === 'SHORT' ? 'badge badge-red font-mono' : 'badge badge-gold font-mono')
                    : (grade === 'B' ? 'badge badge-white font-mono' : 'badge badge-muted font-mono');
            }
            if (el.lpLotAdvice) {
                el.lpLotAdvice.textContent = cleanLabel(data.lot_advice || '--');
                el.lpLotAdvice.className = action === 'NO_TRADE'
                    ? 'lp-metric-val text-muted'
                    : 'lp-metric-val text-white';
            }
            if (el.lpSpotPrice) {
                el.lpSpotPrice.textContent = fmtPrice(data.spot_price);
            }

            // Actionable Levels Grid
            if (el.lpEntryZone) {
                el.lpEntryZone.textContent = (data.entry_zone_low && data.entry_zone_high)
                    ? `${fmtPrice(data.entry_zone_low)} – ${fmtPrice(data.entry_zone_high)}`
                    : fmtPrice(data.entry_ideal);
            }
            if (el.lpEntryIdeal) {
                el.lpEntryIdeal.textContent = data.entry_ideal ? `İdeal: ${fmtPrice(data.entry_ideal)}` : 'Referans Bölge';
            }
            if (el.lpStopLoss) {
                el.lpStopLoss.textContent = fmtPrice(data.stop_loss);
            }
            if (el.lpRiskDollars) {
                const risk = Number(data.risk_dollars);
                el.lpRiskDollars.textContent = Number.isFinite(risk) && risk > 0
                    ? `-${Math.abs(risk).toFixed(1)} puan`
                    : 'Risk: --';
            }
            if (el.lpBeTrigger) {
                el.lpBeTrigger.textContent = fmtPrice(data.be_trigger);
            }
            if (el.lpBeDistance) {
                const beDist = Number(data.be_distance);
                el.lpBeDistance.textContent = Number.isFinite(beDist) && beDist > 0
                    ? `+${Math.abs(beDist).toFixed(1)} puan tetik`
                    : 'Risksiz geçiş';
            }
            if (el.lpTp1) {
                el.lpTp1.textContent = fmtPrice(data.tp1);
            }
            if (el.lpTp1Dist) {
                const d1 = Number(data.tp1_distance);
                el.lpTp1Dist.textContent = Number.isFinite(d1) && d1 > 0
                    ? `+${Math.abs(d1).toFixed(1)} puan`
                    : '--';
            }
            if (el.lpTp2) {
                el.lpTp2.textContent = fmtPrice(data.tp2);
            }
            if (el.lpTp2Dist) {
                const d2 = Number(data.tp2_distance);
                el.lpTp2Dist.textContent = Number.isFinite(d2) && d2 > 0
                    ? `+${Math.abs(d2).toFixed(1)} puan`
                    : '--';
            }
            if (el.lpRrRatio) {
                const rr = Number(data.rr_ratio);
                el.lpRrRatio.textContent = Number.isFinite(rr) && rr > 0 ? `1 : ${rr.toFixed(2)}` : '--';
                el.lpRrRatio.className = Number.isFinite(rr) && rr >= 1.6
                    ? 'lp-level-val text-gold-bright'
                    : (Number.isFinite(rr) && rr > 0 ? 'lp-level-val text-white' : 'lp-level-val text-muted');
            }
            if (el.lpRrSub) {
                if (wl.nearest_bsl || wl.nearest_ssl) {
                    el.lpRrSub.textContent = `BSL ${fmtPrice(wl.nearest_bsl)} / SSL ${fmtPrice(wl.nearest_ssl)}`;
                } else {
                    el.lpRrSub.textContent = 'ATR Uyarlı R:R';
                }
            }

            if (el.lpTrackNote) el.lpTrackNote.textContent = data.track_note || '';

            // 4 Confluence Factor Bars
            if (el.lpFactorsList) {
                const factors = Array.isArray(data.factors) ? data.factors : [];
                if (factors.length === 0) {
                    el.lpFactorsList.innerHTML = '<div class="empty-state">Confluence faktör verisi bulunamadı.</div>';
                } else {
                    el.lpFactorsList.innerHTML = factors.map(f => {
                        const fScore = Number(f.score || 0);
                        const fMax = Math.max(1, Number(f.max_score || 25));
                        const pct = Math.max(0, Math.min(100, Number.isFinite(Number(f.pct)) ? Number(f.pct) : Math.round((fScore / fMax) * 100)));
                        const bias = String(f.bias || 'NEUTRAL').toUpperCase();
                        const isRiskRed = (f.key === 'news_volatility' && ng.active) || bias === 'BEARISH' || pct < 40;
                        const isBullGold = !isRiskRed && (bias === 'BULLISH' || pct >= 65);
                        const barCls = isRiskRed ? 'bar-red' : (isBullGold ? 'bar-gold' : 'bar-white');
                        const scoreCls = isRiskRed ? 'text-red' : (isBullGold ? 'text-gold-bright' : 'text-white');

                        return `
                            <div class="lp-factor-item">
                                <div class="lp-factor-head">
                                    <span class="lp-factor-name">${escapeHtml(cleanLabel(f.title || f.key))}</span>
                                    <span class="lp-factor-score ${scoreCls}">
                                        ${escapeHtml(cleanLabel(f.status_tr || ''))} • ${fScore}/${fMax}
                                    </span>
                                </div>
                                <div class="lp-factor-track">
                                    <div class="lp-factor-bar ${barCls}" style="width:${pct}%;"></div>
                                </div>
                                <div class="lp-factor-detail">${escapeHtml(cleanLabel(f.detail_tr || ''))}</div>
                            </div>
                        `;
                    }).join('');
                }
            }

            // Direction Badge, Reasons & Invalidation
            if (el.lpDirectionBadge) {
                el.lpDirectionBadge.textContent = direction === 'LONG' ? 'LONG EĞİLİM' : (direction === 'SHORT' ? 'SHORT EĞİLİM' : 'NÖTR');
                el.lpDirectionBadge.className = direction === 'LONG'
                    ? 'badge badge-gold'
                    : (direction === 'SHORT' ? 'badge badge-red' : 'badge badge-muted');
            }
            if (el.lpReasonsList) {
                const reasons = Array.isArray(data.reasons_tr) ? data.reasons_tr.filter(Boolean) : [];
                if (reasons.length === 0) {
                    el.lpReasonsList.innerHTML = '<li><i class="fa-solid fa-angle-right"></i><span>Piyasa konfluansı takip ediliyor.</span></li>';
                } else {
                    el.lpReasonsList.innerHTML = reasons.map(r => `
                        <li>
                            <i class="fa-solid fa-angle-right"></i>
                            <span>${escapeHtml(cleanLabel(r))}</span>
                        </li>
                    `).join('');
                }
            }
            if (el.lpInvalidationBox) {
                const inv = cleanLabel(data.invalidation_tr || 'Yapısal geçersizlik seviyesi takip ediliyor.');
                el.lpInvalidationBox.innerHTML = `<strong>Geçersizlik:</strong> ${escapeHtml(inv)}`;
            }
        } catch (err) {
            console.error('Live plan error:', err);
            if (el.lpVerdictHeadline) {
                el.lpVerdictHeadline.textContent = 'Anlık işlem planı bağlantısında hata oluştu.';
            }
        } finally {
            if (isManual && el.btnRefreshLivePlan) {
                el.btnRefreshLivePlan.disabled = false;
                if (refreshIcon) refreshIcon.classList.remove('fa-spin');
            }
        }
    }

    // =========================================================================
    // 5. ICT SMART MONEY RADAR (GET /api/ict/analysis)
    // =========================================================================
    async function loadICTRadar() {
        try {
            const res = await fetch('/api/ict/analysis');
            const data = await res.json();
            if (!data || !data.success) return;

            const kz = data.killzone || {};
            const dr = data.dealing_range || {};
            const st = data.structure || {};
            const f15 = data.fvgs_15m || {};
            const ob15 = data.order_blocks_15m || {};

            updateKillzonePill(kz);

            if (el.ictKillzoneBadge) {
                el.ictKillzoneBadge.textContent = cleanLabel(kz.label || 'Killzone');
                el.ictKillzoneBadge.className = kz.is_killzone ? 'badge badge-gold' : 'badge badge-white';
            }
            if (el.ictPo3Badge) {
                el.ictPo3Badge.textContent = `PO3: ${kz.po3_phase || '--'}`;
            }
            if (el.ictBiasBadge) {
                const bias = data.ict_bias || 'NEUTRAL';
                el.ictBiasBadge.textContent = `BIAS: ${bias}`;
                el.ictBiasBadge.className = bias === 'BULLISH'
                    ? 'badge badge-gold'
                    : (bias === 'BEARISH' ? 'badge badge-red' : 'badge badge-white');
            }
            if (el.ictScoreVal) {
                el.ictScoreVal.textContent = `${data.ict_score ?? 50}/100`;
            }

            // Dealing Range & OTE
            if (el.ictZoneLabel) {
                const zone = dr.zone || 'EQUILIBRIUM';
                el.ictZoneLabel.textContent = `${zone} (%${dr.position_pct ?? 50})`;
                el.ictZoneLabel.className = zone === 'DISCOUNT'
                    ? 'badge badge-gold font-mono'
                    : (zone === 'PREMIUM' ? 'badge badge-red font-mono' : 'badge badge-white font-mono');
            }
            if (el.ictRangeLow) el.ictRangeLow.textContent = fmtPrice(dr.range_low);
            if (el.ictEqVal) el.ictEqVal.textContent = fmtPrice(dr.equilibrium);
            if (el.ictRangeHigh) el.ictRangeHigh.textContent = fmtPrice(dr.range_high);
            if (el.ictPriceMarker && Number.isFinite(Number(dr.position_pct))) {
                const clamped = Math.max(2, Math.min(98, Number(dr.position_pct)));
                el.ictPriceMarker.style.left = `${clamped}%`;
            }
            if (el.ictOteBull) {
                el.ictOteBull.textContent = (dr.ote_bull_bottom !== undefined && dr.ote_bull_top !== undefined)
                    ? `${fmtPrice(dr.ote_bull_bottom)} – ${fmtPrice(dr.ote_bull_top)}`
                    : '--';
            }
            if (el.ictOteBear) {
                el.ictOteBear.textContent = (dr.ote_bear_bottom !== undefined && dr.ote_bear_top !== undefined)
                    ? `${fmtPrice(dr.ote_bear_bottom)} – ${fmtPrice(dr.ote_bear_top)}`
                    : '--';
            }

            // Market Structure
            if (el.ictSweepVal) {
                el.ictSweepVal.textContent = st.last_sweep
                    ? `${st.last_sweep.type} @ ${fmtPrice(st.last_sweep.level)} (${st.last_sweep.time})`
                    : 'Taze Sweep Yok';
            }
            if (el.ictMssVal) {
                el.ictMssVal.textContent = st.last_mss
                    ? `${st.last_mss.type} @ ${fmtPrice(st.last_mss.broken_level)} (${st.last_mss.time})`
                    : 'MSS Bekleniyor';
                el.ictMssVal.className = st.last_mss
                    ? (st.last_mss.direction === 'BULLISH' ? 'kv-val text-gold' : 'kv-val text-red')
                    : 'kv-val text-secondary';
            }
            if (el.ictModelVal) {
                const mdl = st.ict_2022_model || 'NONE';
                el.ictModelVal.textContent = mdl;
                el.ictModelVal.className = mdl === 'BULLISH_2022'
                    ? 'kv-val text-gold'
                    : (mdl === 'BEARISH_2022' ? 'kv-val text-red' : 'kv-val text-muted');
            }
            if (el.ictKzAdvice) {
                el.ictKzAdvice.textContent = kz.advice || '';
            }

            // Active 15M FVG & Order Blocks
            if (el.ictPdArraysList) {
                const rows = [];
                (f15.active_bullish || []).slice(0, 2).forEach(f => {
                    rows.push({
                        cls: 'bull',
                        type: `15M Bull FVG (${f.status})`,
                        zone: `${fmtPrice(f.low)} – ${fmtPrice(f.high)}`,
                        meta: `${f.time} • ${Number(f.size || 0).toFixed(1)} puan`
                    });
                });
                (f15.active_bearish || []).slice(0, 2).forEach(f => {
                    rows.push({
                        cls: 'bear',
                        type: `15M Bear FVG (${f.status})`,
                        zone: `${fmtPrice(f.low)} – ${fmtPrice(f.high)}`,
                        meta: `${f.time} • ${Number(f.size || 0).toFixed(1)} puan`
                    });
                });
                (ob15.bullish_obs || []).slice(0, 2).forEach(ob => {
                    rows.push({
                        cls: 'bull',
                        type: '15M Bullish OB',
                        zone: `${fmtPrice(ob.low)} – ${fmtPrice(ob.high)}`,
                        meta: ob.time || ''
                    });
                });
                (ob15.bearish_obs || []).slice(0, 2).forEach(ob => {
                    rows.push({
                        cls: 'bear',
                        type: '15M Bearish OB',
                        zone: `${fmtPrice(ob.low)} – ${fmtPrice(ob.high)}`,
                        meta: ob.time || ''
                    });
                });

                if (rows.length === 0) {
                    el.ictPdArraysList.innerHTML = '<div class="empty-state">Şu an aktif 15M FVG veya Order Block tespit edilmedi.</div>';
                } else {
                    el.ictPdArraysList.innerHTML = rows.map(r => `
                        <div class="pd-row ${r.cls}">
                            <div>
                                <div class="pd-type ${r.cls === 'bull' ? 'text-gold' : 'text-red'}">${escapeHtml(r.type)}</div>
                                <div class="pd-meta">${escapeHtml(r.meta)}</div>
                            </div>
                            <div class="pd-zone">${escapeHtml(r.zone)}</div>
                        </div>
                    `).join('');
                }
            }
        } catch (err) {
            console.error('ICT radar error:', err);
        }
    }

    // =========================================================================
    // 6. TAB 2: LIQUIDITY HEATMAP (GET /api/liquidity-heatmap)
    // =========================================================================
    async function loadLiquidityHeatmap() {
        try {
            const res = await fetch('/api/liquidity-heatmap');
            const data = await res.json();
            if (!data || !data.success) return;

            if (el.liqTotalBsl) el.liqTotalBsl.textContent = `${Number(data.total_up_k || 0).toFixed(0)} bin sözleşme`;
            if (el.liqTotalSsl) el.liqTotalSsl.textContent = `${Number(data.total_down_k || 0).toFixed(0)} bin sözleşme`;

            if (el.liqClosestBsl) {
                const cb = data.closest_bsl;
                el.liqClosestBsl.textContent = cb && cb.price
                    ? `En yakın üst seviye: ${fmtPrice(cb.price)} (+${Math.abs(Number(cb.distance || 0)).toFixed(0)} puan)`
                    : 'En yakın BSL: --';
            }
            if (el.liqClosestSsl) {
                const cs = data.closest_ssl;
                el.liqClosestSsl.textContent = cs && cs.price
                    ? `En yakın alt seviye: ${fmtPrice(cs.price)} (-${Math.abs(Number(cs.distance || 0)).toFixed(0)} puan)`
                    : 'En yakın SSL: --';
            }
            if (el.liqSpotPrice) el.liqSpotPrice.textContent = fmtPrice(data.current_price);
            if (el.liqUpdatedAt) el.liqUpdatedAt.textContent = data.updated_at ? `Güncelleme: ${data.updated_at} TR` : 'Canlı';

            if (el.liqLiveBadge) {
                el.liqLiveBadge.textContent = data.is_live === false ? 'SON KAPANIŞ' : 'CANLI';
                el.liqLiveBadge.className = data.is_live === false ? 'badge badge-muted' : 'badge badge-gold';
            }

            const biasText = cleanLabel(data.magnetic_bias || 'DENGEDE');
            const isBslMagnet = Number(data.total_up_k || 0) > Number(data.total_down_k || 0) * 1.15;
            const isSslMagnet = Number(data.total_down_k || 0) > Number(data.total_up_k || 0) * 1.15;

            if (el.liqMagneticBias) {
                el.liqMagneticBias.textContent = biasText;
                el.liqMagneticBias.className = isBslMagnet
                    ? 'text-bold text-red'
                    : (isSslMagnet ? 'text-bold text-gold' : 'text-bold text-white');
            }
            if (el.liqMagneticDesc) {
                el.liqMagneticDesc.textContent = cleanLabel(data.magnetic_desc || '');
            }
            if (el.liqMagneticBanner) {
                el.liqMagneticBanner.className = isBslMagnet
                    ? 'liq-banner bias-bear'
                    : (isSslMagnet ? 'liq-banner bias-bull' : 'liq-banner');
            }

            // Depth Bars
            if (el.liqBarsContainer && Array.isArray(data.heatmap_bars)) {
                const maxVol = Math.max(0.1, ...data.heatmap_bars.map(b => Number(b.volume_k || 0)));
                el.liqBarsContainer.innerHTML = data.heatmap_bars.map(b => {
                    const vol = Number(b.volume_k || 0);
                    const pct = Math.min(100, Math.max(1, (vol / maxVol) * 100));
                    if (b.is_current) {
                        return `
                            <div class="liq-bar-row is-spot">
                                <span class="liq-price">${fmtPrice(b.price)}</span>
                                <span class="text-gold-bright text-center" style="font-size:10.5px; letter-spacing:0.06em;">ANLIK FİYAT KADEMESİ</span>
                                <span class="liq-vol text-white">${vol.toFixed(1)}K</span>
                            </div>
                        `;
                    }
                    const isBsl = b.type === 'BSL';
                    return `
                        <div class="liq-bar-row">
                            <span class="liq-price ${isBsl ? 'text-red' : 'text-gold'}">${fmtPrice(b.price)}</span>
                            <div class="liq-track">
                                <div class="liq-fill ${isBsl ? 'liq-fill-bsl' : 'liq-fill-ssl'}" style="width:${pct.toFixed(1)}%;"></div>
                            </div>
                            <span class="liq-vol">${vol.toFixed(1)}K</span>
                        </div>
                    `;
                }).join('');
            }

            // İlk açılışta listeyi anlık fiyata ortala
            const spotRow = el.liqBarsContainer?.querySelector('.is-spot');
            if (spotRow && !liqCentered && el.liqBarsContainer.clientHeight > 0) {
                const box = el.liqBarsContainer;
                box.scrollTop += spotRow.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight / 2;
                liqCentered = true;
            }

            // Structural Pools
            if (el.liqPoolsList && Array.isArray(data.key_pools)) {
                if (data.key_pools.length === 0) {
                    el.liqPoolsList.innerHTML = '<div class="empty-state">Yapısal likidite havuzu bulunamadı.</div>';
                } else {
                    el.liqPoolsList.innerHTML = data.key_pools.map(p => {
                        const isBsl = p.type === 'BSL';
                        const dist = Number(p.distance || 0);
                        const distSign = dist >= 0 ? '+' : '';
                        const subName = cleanLabel((p.name || '').split('&')[0]);
                        return `
                            <div class="liq-pool-card ${isBsl ? 'bsl' : 'ssl'}">
                                <div>
                                    <div class="flex flex-center gap-sm" style="justify-content:flex-start;">
                                        <span class="badge ${isBsl ? 'badge-red' : 'badge-gold'}">${escapeHtml(p.leverage || (isBsl ? 'BSL' : 'SSL'))}</span>
                                        <span class="liq-pool-name">${escapeHtml(cleanLabel(p.tag || p.type))}</span>
                                    </div>
                                    <div class="liq-pool-sub">${escapeHtml(subName)}</div>
                                </div>
                                <div class="liq-pool-right">
                                    <div class="text-white text-bold">${fmtPrice(p.price)}</div>
                                    <div style="font-size:11px;">
                                        <span class="text-secondary">${Number(p.touches || 0)} temas</span>
                                        <span class="${isBsl ? 'text-red' : 'text-gold'}">(${distSign}${dist.toFixed(0)} puan)</span>
                                    </div>
                                </div>
                            </div>
                        `;
                    }).join('');
                }
            }
        } catch (err) {
            console.error('Liquidity heatmap error:', err);
        }
    }

    // =========================================================================
    // 7. TAB 3: BACKTEST, STRATEGY LEADERBOARD & HONEST EQUITY CURVE
    // =========================================================================
    async function loadStrategies() {
        if (!el.backtestStrategySelect) return '';
        try {
            const res = await fetch('/api/strategies');
            const data = await res.json();
            if (!data || !data.success || !data.strategies) return activeStrategyKey;

            const entries = Object.entries(data.strategies);
            if (entries.length === 0) return activeStrategyKey;

            const preferred = (data.active_strategy && data.strategies[data.active_strategy])
                ? data.active_strategy
                : entries[0][0];
            activeStrategyKey = preferred;

            el.backtestStrategySelect.innerHTML = entries.map(([key, prof]) => {
                const label = cleanLabel(prof.name || key);
                const selectedAttr = key === preferred ? ' selected' : '';
                return `<option value="${escapeHtml(key)}"${selectedAttr}>${escapeHtml(label)}</option>`;
            }).join('');

            el.backtestStrategySelect.value = preferred;
            return preferred;
        } catch (err) {
            console.error('Strategies load error:', err);
            return activeStrategyKey;
        }
    }

    function renderEquityCurve(trades, strategyLabel) {
        const canvas = document.getElementById('backtest-equity-chart');
        if (!canvas || typeof Chart === 'undefined') return;

        const ctx = canvas.getContext('2d');
        if (equityChartInstance) {
            equityChartInstance.destroy();
            equityChartInstance = null;
        }

        const chrono = [...(trades || [])].reverse();
        const labels = [];
        const equityData = [];
        let cumulative = 0;

        chrono.forEach(t => {
            if (t.result === 'FILTERED' || t.result === 'SKIPPED') return;
            labels.push(t.date || '');
            cumulative += Number(t.pnl_points || 0);
            equityData.push(Number(cumulative.toFixed(2)));
        });

        const grad = ctx.createLinearGradient(0, 0, 0, 260);
        grad.addColorStop(0, THEME.goldFillTop);
        grad.addColorStop(1, THEME.goldFillBottom);

        equityChartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels,
                datasets: [
                    {
                        label: strategyLabel || 'Strateji Kümülatif PnL',
                        data: equityData,
                        borderColor: THEME.goldBright,
                        backgroundColor: grad,
                        fill: true,
                        tension: 0.25,
                        borderWidth: 2.5,
                        pointRadius: 2.5,
                        pointHoverRadius: 5,
                        pointBackgroundColor: THEME.goldBright,
                        pointBorderColor: THEME.bgPage
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: { mode: 'index', intersect: false },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: THEME.bgCard,
                        titleColor: THEME.white,
                        bodyColor: THEME.goldBright,
                        borderColor: THEME.borderStrong,
                        borderWidth: 1,
                        padding: 10,
                        callbacks: {
                            label(context) {
                                const val = context.parsed.y;
                                return `Net PnL: ${val >= 0 ? '+' : ''}${val} puan`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: { color: THEME.grid },
                        ticks: { color: THEME.muted, maxTicksLimit: 10, font: { size: 10 } }
                    },
                    y: {
                        grid: { color: THEME.grid },
                        ticks: {
                            color: THEME.secondary,
                            font: { size: 11 },
                            callback(v) {
                                return `${v >= 0 ? '+' : ''}${v} puan`;
                            }
                        }
                    }
                }
            }
        });
    }

    async function runBacktest(daysOverride = null, strategyOverride = null) {
        if (!el.btnRunBacktest) return;

        if (!strategyOverride && (!el.backtestStrategySelect?.value) && strategiesPromise) {
            await strategiesPromise;
        }

        const days = daysOverride || parseInt(el.backtestDaysSelect?.value || '730', 10) || 730;
        const stratKey = strategyOverride || el.backtestStrategySelect?.value || activeStrategyKey;
        if (!stratKey) return;
        if (el.backtestStrategySelect && strategyOverride) {
            el.backtestStrategySelect.value = strategyOverride;
        }

        el.btnRunBacktest.disabled = true;
        el.btnRunBacktest.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> <span>Hesaplanıyor...</span>';
        if (el.backtestMetaText) {
            el.backtestMetaText.textContent = `${stratKey.toUpperCase()} (${days} gün) simüle ediliyor...`;
        }

        try {
            const res = await fetch(`/api/backtest?days=${encodeURIComponent(days)}&strategy=${encodeURIComponent(stratKey)}`);
            const data = await res.json();

            if (!data || data.success === false || !Array.isArray(data.trades)) {
                if (el.backtestMetaText) {
                    el.backtestMetaText.textContent = `Backtest hatası: ${data?.error || 'Veri alınamadı'}`;
                }
                return;
            }

            backtestLoaded = true;
            cachedTrades = data.trades;
            backtestInterval = data.interval || '5m';

            const stratName = cleanLabel(data.strategy_name || stratKey);
            if (el.backtestMetaText) {
                el.backtestMetaText.textContent = `${stratName} — ${cleanLabel(data.strategy_description || '')} Dönem: ${data.period_label}, ${data.interval === '1h' ? 'saatlik mum (yaklaşık ölçüm)' : '5 dakikalık mum'}.`;
            }
            if (el.equityStrategyBadge) {
                el.equityStrategyBadge.textContent = `${stratName} (${days}G)`;
            }

            if (el.btTotalTrades) el.btTotalTrades.textContent = String(data.total_trades ?? 0);
            if (el.btWinRate) el.btWinRate.textContent = `%${Number(data.win_rate ?? 0).toFixed(1)}`;
            if (el.btWinLoss) {
                el.btWinLoss.textContent = `${data.total_wins ?? 0}W / ${data.total_losses ?? 0}L / ${data.total_be ?? 0}BE`;
            }

            const totalPnl = Number(data.total_pnl_points ?? 0);
            if (el.btTotalPnl) {
                el.btTotalPnl.textContent = `${fmtSigned(totalPnl, 1)} puan`;
                el.btTotalPnl.className = totalPnl >= 0 ? 'kpi-value text-gold' : 'kpi-value text-red';
            }

            const pf = Number(data.profit_factor ?? 0);
            if (el.btProfitFactor) {
                el.btProfitFactor.textContent = pf >= 99 ? '∞' : pf.toFixed(2);
                el.btProfitFactor.className = pf >= 1.5 ? 'kpi-value text-gold' : (pf < 1 ? 'kpi-value text-red' : 'kpi-value text-white');
            }

            if (el.btVerdict) {
                const ci = data.avg_ci || [];
                const titles = { SMALL_SAMPLE: 'VERİ AZ, KARAR VERİLEMEZ', POSITIVE: 'GEÇMİŞTE ARTIDA', NEGATIVE: 'GEÇMİŞTE ZARARDA', NO_EDGE: 'KANITLANMIŞ AVANTAJ YOK' };
                el.btVerdict.textContent = titles[data.verdict] || data.verdict;
                el.btVerdict.className = `text-bold ${data.verdict === 'POSITIVE' ? 'text-gold' : (data.verdict === 'NEGATIVE' ? 'text-red' : 'text-white')}`;
                const ciTxt = ci[0] !== null && ci[0] !== undefined ? ` (%95 güven aralığı ${fmtSigned(ci[0], 1)} … ${fmtSigned(ci[1], 1)})` : '';
                el.btVerdictDesc.textContent = `${data.verdict_tr} İşlem başı ortalama ${fmtSigned(data.avg_pnl, 1)} puan${ciTxt}. En büyük düşüş ${Number(data.max_drawdown || 0).toFixed(0)} puan. İşlem başı ${data.cost_points} puan masraf düşüldü.`;
            }

            // Render single honest Gold equity curve
            renderEquityCurve(cachedTrades, stratName);

            // Render Trade History Table
            if (el.backtestTableBody) {
                if (cachedTrades.length === 0) {
                    el.backtestTableBody.innerHTML = '<tr><td colspan="8" class="text-center text-muted">Seçili dönemde işlem bulunamadı.</td></tr>';
                } else {
                    el.backtestTableBody.innerHTML = cachedTrades.map(t => {
                        const isLong = t.direction === 'BULLISH' || t.direction === 'LONG';
                        const isShort = t.direction === 'BEARISH' || t.direction === 'SHORT';
                        const dirHtml = isLong
                            ? '<span class="badge badge-gold">LONG</span>'
                            : (isShort ? '<span class="badge badge-red">SHORT</span>' : '<span class="badge badge-muted">FİLTRE</span>');

                        let resHtml = '<span class="badge badge-muted">ATLANDI</span>';
                        if (t.result === 'WIN') {
                            resHtml = '<span class="badge badge-win">WIN</span>';
                        } else if (t.result === 'LOSS') {
                            resHtml = '<span class="badge badge-loss">LOSS</span>';
                        } else if (t.result === 'BE' || (t.eval_label && t.eval_label.includes('Başa Baş'))) {
                            resHtml = '<span class="badge badge-be">BE</span>';
                        } else if (t.result === 'FILTERED') {
                            resHtml = '<span class="badge badge-muted">FİLTRELENDİ</span>';
                        }

                        const pnl = Number(t.pnl_points || 0);
                        const pnlCls = pnl > 0 ? 'text-gold text-bold' : (pnl < 0 ? 'text-red text-bold' : 'text-secondary');

                        return `
                            <tr>
                                <td class="font-mono text-white text-bold">${escapeHtml(t.date)}</td>
                                <td class="font-mono">${fmtPrice(t.open_price)} <span class="text-muted">(${Number(t.range_value || 0).toFixed(0)} puan)</span></td>
                                <td class="font-mono">${escapeHtml(t.entry_time || '--')} • ${fmtPrice(t.signal_price)}</td>
                                <td>${dirHtml}</td>
                                <td>${resHtml}</td>
                                <td class="font-mono">${escapeHtml(t.exit_time || '--')} • ${fmtPrice(t.target_price)}</td>
                                <td class="font-mono ${pnlCls}">${fmtSigned(pnl, 2, ' puan')}</td>
                                <td>
                                    <button class="btn btn-outline btn-sm btn-inspect-trade" type="button" data-date="${escapeHtml(t.date)}">
                                        <i class="fa-solid fa-chart-line text-gold"></i> Grafikte Gör
                                    </button>
                                </td>
                            </tr>
                        `;
                    }).join('');
                }
            }
        } catch (err) {
            console.error('Backtest error:', err);
            if (el.backtestMetaText) el.backtestMetaText.textContent = 'Backtest sırasında bir hata oluştu.';
        } finally {
            el.btnRunBacktest.disabled = false;
            el.btnRunBacktest.innerHTML = '<i class="fa-solid fa-play"></i> <span>Çalıştır</span>';
        }
    }

    async function runComparison() {
        if (!el.btnCompareStrategies) return;
        const days = parseInt(el.backtestDaysSelect?.value || '730', 10) || 730;

        el.btnCompareStrategies.disabled = true;
        el.btnCompareStrategies.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> <span>Karşılaştırılıyor...</span>';

        try {
            const res = await fetch(`/api/backtest/compare?days=${encodeURIComponent(days)}`);
            const data = await res.json();
            if (!data || !data.results) return;

            if (el.comparisonContainer) el.comparisonContainer.classList.remove('hidden');

            const ranking = data.ranking || Object.keys(data.results);
            const activeKey = el.backtestStrategySelect?.value || activeStrategyKey || (ranking[0] || '');

            if (el.comparisonTbody) {
                el.comparisonTbody.innerHTML = ranking.map((key, idx) => {
                    const item = data.results[key];
                    const pnl = Number(item.total_pnl_points || 0);
                    const wr = Number(item.win_rate || 0);
                    const pf = Number(item.profit_factor || 0);
                    const highlight = (idx === 0 || key === activeKey) ? 'row-highlight' : '';

                    return `
                        <tr class="${highlight}">
                            <td class="font-mono text-gold text-bold">#${idx + 1}</td>
                            <td>
                                <div class="text-white text-bold">${escapeHtml(cleanLabel(item.strategy_name || key))}</div>
                                <div class="card-subtitle">${escapeHtml(cleanLabel(item.strategy_description || ''))}</div>
                            </td>
                            <td class="font-mono ${wr >= 60 ? 'text-gold text-bold' : (wr < 50 ? 'text-red text-bold' : 'text-white')}">%${wr.toFixed(1)}</td>
                            <td class="font-mono ${pnl >= 0 ? 'text-gold text-bold' : 'text-red text-bold'}">${fmtSigned(pnl, 1, ' puan')}</td>
                            <td class="font-mono text-white">${pf >= 99 ? '∞' : pf.toFixed(2)}</td>
                            <td class="font-mono text-secondary">${item.total_wins ?? 0}W / ${item.total_losses ?? 0}L / ${item.total_be ?? 0}BE</td>
                            <td>
                                <button class="btn btn-outline btn-sm btn-select-strat" type="button" data-strat="${escapeHtml(key)}">
                                    İncele
                                </button>
                            </td>
                        </tr>
                    `;
                }).join('');
            }
        } catch (err) {
            console.error('Comparison error:', err);
        } finally {
            el.btnCompareStrategies.disabled = false;
            el.btnCompareStrategies.innerHTML = '<i class="fa-solid fa-ranking-star text-gold"></i> <span>3 Stratejiyi Karşılaştır</span>';
        }
    }

    // =========================================================================
    // 8. INTRADAY TRADE CHART MODAL (LIGHTWEIGHT CHARTS — GOLD/RED/BLACK)
    // =========================================================================
    function destroyModalCharts() {
        if (lwChartInstance) {
            try { lwChartInstance.remove(); } catch (_) {}
            lwChartInstance = null;
        }
        if (lwObvInstance) {
            try { lwObvInstance.remove(); } catch (_) {}
            lwObvInstance = null;
        }
    }

    function closeTradeModal() {
        if (el.tradeModal) el.tradeModal.classList.remove('open');
        destroyModalCharts();
    }

    async function openTradeChartModal(trade) {
        if (!el.tradeModal || !trade) return;

        el.tradeModal.classList.add('open');

        if (el.modalTitle) {
            el.modalTitle.innerHTML = `<i class="fa-solid fa-chart-line"></i> <span>${escapeHtml(trade.date)} Gün İçi İşlem Analizi (${escapeHtml(trade.entry_time || '--')})</span>`;
        }
        if (el.modalBadge) {
            el.modalBadge.textContent = `${trade.direction || '-'} • ${trade.result || '-'}`;
            el.modalBadge.className = trade.result === 'WIN'
                ? 'badge badge-win'
                : (trade.result === 'LOSS' ? 'badge badge-loss' : 'badge badge-be');
        }

        if (el.mValOpen) el.mValOpen.textContent = fmtPrice(trade.open_price);
        if (el.mValRange) {
            el.mValRange.textContent = `${Number(trade.range_value || 0).toFixed(2)} puan (${fmtPrice(trade.low_price)}–${fmtPrice(trade.high_price)})`;
        }
        if (el.mValEntry) el.mValEntry.textContent = `${trade.entry_time || '--'} (${fmtPrice(trade.signal_price)})`;
        if (el.mValExit) el.mValExit.textContent = `${trade.exit_time || '--'} (${fmtPrice(trade.target_price)})`;

        const pnl = Number(trade.pnl_points || 0);
        if (el.mValPnl) {
            el.mValPnl.textContent = `${fmtSigned(pnl, 2, ' puan')}`;
            el.mValPnl.className = pnl > 0 ? 'font-mono text-gold text-bold' : (pnl < 0 ? 'font-mono text-red text-bold' : 'font-mono text-white text-bold');
        }

        if (el.mValReason) {
            el.mValReason.innerHTML = `
                <div class="plan-summary">
                    <div class="kpi-label text-gold mb-sm">Giriş Gerekçesi</div>
                    <div>${escapeHtml(cleanLabel(trade.entry_reason_detail || trade.description || 'Strateji kurallarına uygun giriş.'))}</div>
                </div>
                <div class="plan-summary" style="border-left-color:${THEME.redBright};">
                    <div class="kpi-label text-red mb-sm">Çıkış &amp; Sonuç</div>
                    <div>${escapeHtml(cleanLabel(trade.exit_reason_detail || trade.eval_label || 'İşlem sonuçlandı.'))}</div>
                </div>
            `;
        }

        if (el.modalChartContainer) {
            el.modalChartContainer.innerHTML = '<div class="empty-state">Mum grafiği yükleniyor...</div>';
        }
        if (el.modalObvContainer) el.modalObvContainer.innerHTML = '';

        await new Promise(resolve => setTimeout(resolve, 60));

        try {
            const res = await fetch(`/api/trade/chart-data?date=${encodeURIComponent(trade.date)}&interval=${backtestInterval}`);
            const data = await res.json();

            if (!data.success || !Array.isArray(data.candles) || data.candles.length === 0) {
                if (el.modalChartContainer) {
                    el.modalChartContainer.innerHTML = `<div class="empty-state text-red">${escapeHtml(data.error || 'Grafik verisi bulunamadı.')}</div>`;
                }
                return;
            }

            if (typeof LightweightCharts === 'undefined') {
                if (el.modalChartContainer) {
                    el.modalChartContainer.innerHTML = '<div class="empty-state text-red">Grafik kütüphanesi yüklenemedi.</div>';
                }
                return;
            }

            destroyModalCharts();
            el.modalChartContainer.innerHTML = '';
            if (el.modalObvContainer) el.modalObvContainer.innerHTML = '';

            const width = Math.max(320, el.modalChartContainer.clientWidth || 880);

            lwChartInstance = LightweightCharts.createChart(el.modalChartContainer, {
                width,
                height: 290,
                layout: {
                    background: { color: THEME.bgChart },
                    textColor: THEME.secondary
                },
                grid: {
                    vertLines: { color: THEME.grid },
                    horzLines: { color: THEME.grid }
                },
                timeScale: {
                    timeVisible: true,
                    secondsVisible: false,
                    borderColor: THEME.border
                },
                rightPriceScale: {
                    borderColor: THEME.border
                },
                crosshair: {
                    mode: LightweightCharts.CrosshairMode.Normal
                }
            });

            const candleOpts = {
                upColor: THEME.goldBright,
                downColor: THEME.redBright,
                borderUpColor: THEME.goldBright,
                borderDownColor: THEME.redBright,
                wickUpColor: THEME.goldBright,
                wickDownColor: THEME.redBright
            };

            const candleSeries = typeof lwChartInstance.addCandlestickSeries === 'function'
                ? lwChartInstance.addCandlestickSeries(candleOpts)
                : lwChartInstance.addSeries(LightweightCharts.CandlestickSeries, candleOpts);

            candleSeries.setData(data.candles);

            if (data.open_price) {
                candleSeries.createPriceLine({
                    price: data.open_price,
                    color: THEME.white,
                    lineWidth: 1,
                    lineStyle: LightweightCharts.LineStyle.Dashed,
                    axisLabelVisible: true,
                    title: `${data.open_label} Açılış`
                });
            }
            if (data.box_high) {
                candleSeries.createPriceLine({
                    price: data.box_high,
                    color: THEME.gold,
                    lineWidth: 1,
                    lineStyle: LightweightCharts.LineStyle.Dotted,
                    axisLabelVisible: true,
                    title: 'Kutu Tepe'
                });
            }
            if (data.box_low) {
                candleSeries.createPriceLine({
                    price: data.box_low,
                    color: THEME.red,
                    lineWidth: 1,
                    lineStyle: LightweightCharts.LineStyle.Dotted,
                    axisLabelVisible: true,
                    title: 'Kutu Dip'
                });
            }

            // Entry & Exit markers
            const markers = [];
            const findCandleByTime = (hhmm) => data.candles.find(c => {
                const d = new Date(c.time * 1000);
                const hh = String(d.getUTCHours()).padStart(2, '0');
                const mm = String(d.getUTCMinutes()).padStart(2, '0');
                return `${hh}:${mm}` === hhmm;
            });

            const entryCandle = findCandleByTime(trade.entry_time || '--') || data.candles[0];
            if (entryCandle && (trade.direction === 'BULLISH' || trade.direction === 'BEARISH')) {
                const isBull = trade.direction === 'BULLISH';
                markers.push({
                    time: entryCandle.time,
                    position: isBull ? 'belowBar' : 'aboveBar',
                    color: isBull ? THEME.goldBright : THEME.redBright,
                    shape: isBull ? 'arrowUp' : 'arrowDown',
                    text: `${trade.entry_time || '--'} Giriş ${Number(trade.signal_price || 0).toFixed(2)}`
                });
            }

            const exitCandle = findCandleByTime(trade.exit_time || '--') || data.candles[data.candles.length - 1];
            if (exitCandle && (!entryCandle || exitCandle.time !== entryCandle.time)) {
                const isWin = trade.result === 'WIN';
                const isLoss = trade.result === 'LOSS';
                markers.push({
                    time: exitCandle.time,
                    position: trade.direction === 'BULLISH' ? 'aboveBar' : 'belowBar',
                    color: isWin ? THEME.goldBright : (isLoss ? THEME.redBright : THEME.white),
                    shape: 'circle',
                    text: `${trade.exit_time || ''} ${trade.result || 'Çıkış'} ${Number(trade.target_price || 0).toFixed(2)}`
                });
            }

            markers.sort((a, b) => a.time - b.time);
            if (markers.length > 0 && typeof candleSeries.setMarkers === 'function') {
                candleSeries.setMarkers(markers);
            }

            // OBV Pane
            let obvSeries = null;
            if (el.modalObvContainer && Array.isArray(data.obv_data) && data.obv_data.length > 0) {
                lwObvInstance = LightweightCharts.createChart(el.modalObvContainer, {
                    width,
                    height: 135,
                    layout: {
                        background: { color: THEME.bgChart },
                        textColor: THEME.muted
                    },
                    grid: {
                        vertLines: { color: THEME.grid },
                        horzLines: { color: THEME.grid }
                    },
                    timeScale: {
                        timeVisible: true,
                        secondsVisible: false,
                        borderColor: THEME.border
                    },
                    rightPriceScale: {
                        borderColor: THEME.border
                    }
                });

                const obvOpts = {
                    color: THEME.gold,
                    lineWidth: 2,
                    title: 'OBV',
                    priceLineVisible: false
                };
                obvSeries = typeof lwObvInstance.addLineSeries === 'function'
                    ? lwObvInstance.addLineSeries(obvOpts)
                    : lwObvInstance.addSeries(LightweightCharts.LineSeries, obvOpts);

                obvSeries.setData(data.obv_data);

                lwChartInstance.timeScale().subscribeVisibleLogicalRangeChange(range => {
                    if (range && lwObvInstance) lwObvInstance.timeScale().setVisibleLogicalRange(range);
                });
                lwObvInstance.timeScale().subscribeVisibleLogicalRangeChange(range => {
                    if (range && lwChartInstance) lwChartInstance.timeScale().setVisibleLogicalRange(range);
                });
                lwObvInstance.timeScale().fitContent();
            }

            // Hover Strip
            const hTime = document.getElementById('hover-time');
            const hOpen = document.getElementById('hover-open');
            const hHigh = document.getElementById('hover-high');
            const hLow = document.getElementById('hover-low');
            const hClose = document.getElementById('hover-close');
            const hObv = document.getElementById('hover-obv');

            const onCrosshair = (param) => {
                if (!param || !param.time) return;
                const d = new Date(param.time * 1000);
                if (hTime) {
                    hTime.textContent = `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')} TR`;
                }
                if (param.seriesData && typeof param.seriesData.get === 'function') {
                    const c = param.seriesData.get(candleSeries);
                    if (c) {
                        if (hOpen) hOpen.textContent = fmtPrice(c.open);
                        if (hHigh) hHigh.textContent = fmtPrice(c.high);
                        if (hLow) hLow.textContent = fmtPrice(c.low);
                        if (hClose) hClose.textContent = fmtPrice(c.close);
                    }
                    if (obvSeries) {
                        const o = param.seriesData.get(obvSeries);
                        if (o && hObv) hObv.textContent = `${Number(o.value).toFixed(1)}`;
                    }
                }
            };

            lwChartInstance.subscribeCrosshairMove(onCrosshair);
            if (lwObvInstance) lwObvInstance.subscribeCrosshairMove(onCrosshair);
            lwChartInstance.timeScale().fitContent();
        } catch (err) {
            console.error('Modal chart error:', err);
            if (el.modalChartContainer) {
                el.modalChartContainer.innerHTML = `<div class="empty-state text-red">Grafik çizilemedi: ${escapeHtml(err.message)}</div>`;
            }
        }
    }

    // =========================================================================
    // 9. TAB 4: ECONOMIC CALENDAR & LIVE NEWS
    // =========================================================================
    async function loadEconomicCalendar() {
        if (!el.calendarTableBody) return;
        try {
            const res = await fetch('/api/economic-calendar');
            const data = await res.json();

            if (el.calendarSourceMeta) {
                const src = data.source || 'USD Takvim';
                el.calendarSourceMeta.textContent = data.is_live === false
                    ? `${src} • Akış geçici olarak erişilemiyor`
                    : `${src} • Canlı yüksek/orta etkili veriler`;
            }

            if (el.calendarStatusWrap && el.calendarStatusMsg) {
                if (data.status_message) {
                    el.calendarStatusWrap.classList.remove('hidden');
                    el.calendarStatusMsg.textContent = data.status_message;
                    el.calendarStatusMsg.className = 'status-msg err';
                } else {
                    el.calendarStatusWrap.classList.add('hidden');
                }
            }

            const events = Array.isArray(data.all_events) ? data.all_events : [];
            if (events.length === 0) {
                const msg = data.status_message || 'Bu dönem için planlanmış yüksek etkili USD verisi bulunamadı.';
                el.calendarTableBody.innerHTML = `<tr><td colspan="6" class="text-center text-muted">${escapeHtml(msg)}</td></tr>`;
                return;
            }

            el.calendarTableBody.innerHTML = events.map(ev => {
                const isHigh = ev.impact === 'High';
                const isMed = ev.impact === 'Medium';
                const dotCls = isHigh ? 'impact-dot impact-high' : (isMed ? 'impact-dot impact-med' : 'impact-dot impact-low');
                const impText = isHigh ? 'YÜKSEK' : (isMed ? 'ORTA' : 'DÜŞÜK');
                const impCls = isHigh ? 'text-red text-bold' : (isMed ? 'text-gold' : 'text-muted');
                const rowCls = !ev.is_past && isHigh ? 'row-highlight' : '';

                return `
                    <tr class="${rowCls}">
                        <td class="font-mono text-white">${escapeHtml(ev.full_datetime || `${ev.date_str || ''} ${ev.time_str || ''}`)}</td>
                        <td><span class="flex flex-center gap-sm" style="justify-content:flex-start;"><span class="${dotCls}"></span><span class="${impCls}">${impText}</span></span></td>
                        <td class="text-white text-bold">${escapeHtml(ev.title)}</td>
                        <td class="font-mono text-gold">${escapeHtml(ev.forecast || '-')}</td>
                        <td class="font-mono text-muted">${escapeHtml(ev.previous || '-')}</td>
                        <td class="font-mono ${ev.is_past ? 'text-muted' : 'text-white'}">${escapeHtml(ev.status_text || '')}</td>
                    </tr>
                `;
            }).join('');
        } catch (err) {
            console.error('Economic calendar error:', err);
            el.calendarTableBody.innerHTML = '<tr><td colspan="6" class="text-center text-red">Ekonomik takvim servisine ulaşılamadı.</td></tr>';
        }
    }

    async function loadLiveNews() {
        if (!el.newsFeedList) return;
        try {
            const res = await fetch('/api/news');
            const data = await res.json();

            if (el.newsSourceMeta) {
                const src = data.source || 'RSS';
                el.newsSourceMeta.textContent = data.is_live === false
                    ? `${src} • Akış geçici olarak erişilemiyor`
                    : `${src} • ${data.count ?? (data.news ? data.news.length : 0)} canlı haber`;
            }

            if (el.newsStatusMsg) {
                if (data.status_message) {
                    el.newsStatusMsg.classList.remove('hidden');
                    el.newsStatusMsg.textContent = data.status_message;
                    el.newsStatusMsg.className = 'status-msg err mb-sm';
                } else {
                    el.newsStatusMsg.classList.add('hidden');
                }
            }

            const items = Array.isArray(data.news) ? data.news : [];
            if (items.length === 0) {
                const msg = data.status_message || 'Canlı haber akışı şu an boş veya geçici olarak erişilemiyor.';
                el.newsFeedList.innerHTML = `<div class="empty-state"><i class="fa-regular fa-newspaper"></i><span>${escapeHtml(msg)}</span></div>`;
                return;
            }

            el.newsFeedList.innerHTML = items.map(n => {
                const badgeCls = normalizeSentimentClass(n.sentiment_badge || n.sentiment_color);
                const badgeTxt = cleanLabel(n.sentiment_badge || 'NÖTR') || 'NÖTR';
                const safeHref = (n.link && /^https?:\/\//i.test(n.link)) ? n.link : '#';
                return `
                    <a class="news-item" href="${escapeHtml(safeHref)}" target="_blank" rel="noopener noreferrer">
                        <div class="news-meta">
                            <span>${escapeHtml(n.source || 'Haber')}${n.tag ? ` • ${escapeHtml(cleanLabel(n.tag))}` : ''}</span>
                            <span class="badge ${badgeCls}">${escapeHtml(badgeTxt)}</span>
                        </div>
                        <div class="news-title">${escapeHtml(n.title)}</div>
                        ${n.description ? `<div class="card-subtitle">${escapeHtml(n.description)}</div>` : ''}
                        <div class="news-meta">
                            <span><i class="fa-regular fa-clock"></i> ${escapeHtml(n.pub_date || '')}</span>
                            <span class="text-gold">Habere Git <i class="fa-solid fa-arrow-up-right-from-square"></i></span>
                        </div>
                    </a>
                `;
            }).join('');
        } catch (err) {
            console.error('News feed error:', err);
            el.newsFeedList.innerHTML = '<div class="empty-state text-red">Haber servisine ulaşılamadı.</div>';
        }
    }

    // =========================================================================
    // 10. COMPACT TELEGRAM SETTINGS MODAL
    // =========================================================================
    function showTgStatus(msg, isOk = true) {
        if (!el.tgStatusMsg) return;
        el.tgStatusMsg.textContent = msg;
        el.tgStatusMsg.className = isOk ? 'status-msg ok' : 'status-msg err';
    }

    async function loadTelegramStatus() {
        try {
            const res = await fetch('/api/telegram/status');
            const data = await res.json();
            if (el.tgBotToken && data.bot_token) el.tgBotToken.value = data.bot_token;
            if (el.tgChatId && data.chat_id) el.tgChatId.value = data.chat_id;
            if (el.tgEnabled) el.tgEnabled.checked = Boolean(data.enabled);
            if (el.tgBadgeStatus) {
                const active = Boolean(data.enabled && data.has_token);
                el.tgBadgeStatus.textContent = active ? 'AKTİF' : 'KAPALI';
                el.tgBadgeStatus.className = active ? 'badge badge-gold' : 'badge badge-muted';
            }
        } catch (err) {
            console.error('Telegram status error:', err);
        }
    }

    // =========================================================================
    // 11. EVENT LISTENERS (TABS, BACKTEST, MODALS, TELEGRAM)
    // =========================================================================
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.dataset.tab;
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));

            btn.classList.add('active');
            const panel = document.getElementById(targetId);
            if (panel) panel.classList.add('active');

            if (targetId === 'tab-liquidity') {
                loadLiquidityHeatmap();
            } else if (targetId === 'tab-backtest') {
                if (!backtestLoaded) {
                    runBacktest();
                } else if (equityChartInstance) {
                    equityChartInstance.resize();
                }
            } else if (targetId === 'tab-calendar') {
                if (!calendarLoaded) {
                    calendarLoaded = true;
                    loadEconomicCalendar();
                    loadLiveNews();
                }
            }
        });
    });

    if (el.btnRefreshLivePlan) {
        el.btnRefreshLivePlan.addEventListener('click', () => loadLivePlan(true));
    }

    if (el.btnRunBacktest) {
        el.btnRunBacktest.addEventListener('click', () => runBacktest());
    }
    if (el.btnCompareStrategies) {
        el.btnCompareStrategies.addEventListener('click', () => runComparison());
    }
    if (el.btnCloseComparison) {
        el.btnCloseComparison.addEventListener('click', () => {
            if (el.comparisonContainer) el.comparisonContainer.classList.add('hidden');
        });
    }

    if (el.btnRefreshCalendar) {
        el.btnRefreshCalendar.addEventListener('click', () => loadEconomicCalendar());
    }
    if (el.btnRefreshNews) {
        el.btnRefreshNews.addEventListener('click', () => loadLiveNews());
    }

    // Event delegation for Backtest table & Comparison table buttons
    document.body.addEventListener('click', (e) => {
        const inspectBtn = e.target.closest('.btn-inspect-trade');
        if (inspectBtn) {
            e.preventDefault();
            const dateStr = inspectBtn.dataset.date;
            const found = cachedTrades.find(t => t.date === dateStr);
            if (found) openTradeChartModal(found);
            return;
        }

        const selectStratBtn = e.target.closest('.btn-select-strat');
        if (selectStratBtn) {
            e.preventDefault();
            const strat = selectStratBtn.dataset.strat;
            if (strat) runBacktest(null, strat);
        }
    });

    // Trade modal closing
    if (el.btnCloseModal) el.btnCloseModal.addEventListener('click', closeTradeModal);
    if (el.tradeModal) {
        el.tradeModal.addEventListener('click', (e) => {
            if (e.target === el.tradeModal) closeTradeModal();
        });
    }

    // Telegram modal actions
    if (el.btnOpenTg) {
        el.btnOpenTg.addEventListener('click', () => {
            if (el.tgStatusMsg) el.tgStatusMsg.className = 'status-msg hidden';
            loadTelegramStatus();
            if (el.tgModal) el.tgModal.classList.add('open');
        });
    }
    if (el.btnCloseTg) {
        el.btnCloseTg.addEventListener('click', () => {
            if (el.tgModal) el.tgModal.classList.remove('open');
        });
    }
    if (el.tgModal) {
        el.tgModal.addEventListener('click', (e) => {
            if (e.target === el.tgModal) el.tgModal.classList.remove('open');
        });
    }

    if (el.btnAutoChatId) {
        el.btnAutoChatId.addEventListener('click', async () => {
            const token = (el.tgBotToken?.value || '').trim();
            if (!token) {
                showTgStatus('Önce Bot Token alanını doldurun.', false);
                return;
            }
            el.btnAutoChatId.disabled = true;
            try {
                const res = await fetch('/api/telegram/auto-chat-id', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ bot_token: token })
                });
                const data = await res.json();
                if (data.success && data.chat_id) {
                    if (el.tgChatId) el.tgChatId.value = data.chat_id;
                    showTgStatus(`Chat ID bulundu: ${data.chat_id}`, true);
                } else {
                    showTgStatus(data.error || 'Chat ID bulunamadı. Botunuza /start gönderin.', false);
                }
            } catch (err) {
                showTgStatus(`Bağlantı hatası: ${err.message}`, false);
            } finally {
                el.btnAutoChatId.disabled = false;
            }
        });
    }

    if (el.tgForm) {
        el.tgForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                const res = await fetch('/api/telegram/save', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        bot_token: (el.tgBotToken?.value || '').trim(),
                        chat_id: (el.tgChatId?.value || '').trim(),
                        enabled: Boolean(el.tgEnabled?.checked)
                    })
                });
                const data = await res.json();
                if (data.success) {
                    showTgStatus('Telegram ayarları kaydedildi.', true);
                    loadTelegramStatus();
                } else {
                    showTgStatus(data.error || 'Ayarlar kaydedilemedi.', false);
                }
            } catch (err) {
                showTgStatus(`Hata: ${err.message}`, false);
            }
        });
    }

    if (el.btnTestTg) {
        el.btnTestTg.addEventListener('click', async () => {
            el.btnTestTg.disabled = true;
            try {
                const res = await fetch('/api/telegram/test', { method: 'POST' });
                const data = await res.json();
                if (data.success) {
                    showTgStatus('Test mesajı başarıyla gönderildi.', true);
                } else {
                    showTgStatus(data.error || 'Test mesajı gönderilemedi.', false);
                }
            } catch (err) {
                showTgStatus(`Hata: ${err.message}`, false);
            } finally {
                el.btnTestTg.disabled = false;
            }
        });
    }

    // Escape key closes open modals
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeTradeModal();
            if (el.tgModal) el.tgModal.classList.remove('open');
        }
    });

    // =========================================================================
    // 12. SOCKET.IO LIVE STREAMING
    // =========================================================================
    if (typeof io !== 'undefined') {
        const socket = io();
        socket.on('connect', () => {
            if (el.connDot) el.connDot.classList.remove('offline');
            if (el.connLabel) el.connLabel.textContent = 'Canlı';
        });
        socket.on('disconnect', () => {
            if (el.connDot) el.connDot.classList.add('offline');
            if (el.connLabel) el.connLabel.textContent = 'Kesildi';
        });
        socket.on('initial_state', (payload) => {
            if (!payload) return;
            if (payload.live) updateLivePriceUI(payload.live);
            if (payload.macro) updateMacroUI(payload.macro);
            if (payload.state) updateStrategyStateUI(payload.state);
            if (payload.killzone) updateKillzonePill(payload.killzone);
        });
        socket.on('price_tick', (payload) => {
            if (!payload) return;
            if (payload.live) updateLivePriceUI(payload.live);
            if (payload.macro) updateMacroUI(payload.macro);
            if (payload.state) updateStrategyStateUI(payload.state);
            if (payload.killzone) updateKillzonePill(payload.killzone);
        });
        socket.on('session_event', (payload) => {
            if (payload && payload.state) updateStrategyStateUI(payload.state);
        });
    }

    // =========================================================================
    // 13. INITIAL BOOTSTRAP & POLLING
    // =========================================================================
    updateClock();
    setInterval(updateClock, 1000);

    initTradingViewWidget();
    loadStatus();
    loadMTF();
    loadLivePlan();
    loadICTRadar();
    loadLiquidityHeatmap();
    strategiesPromise = loadStrategies();
    loadTelegramStatus();

    setInterval(loadStatus, 15000);
    setInterval(loadMTF, 30000);
    setInterval(() => loadLivePlan(false), 10000);
    setInterval(loadICTRadar, 30000);
    setInterval(loadLiquidityHeatmap, 15000);
});
