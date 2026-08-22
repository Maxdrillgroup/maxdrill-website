
(() => {
  const demoMarkets = [
    {symbol:"US 100",code:"US100",price:23180.40,change:0.92,high:23310.20,low:22948.10,type:"index",region:"US"},
    {symbol:"US 30",code:"US30",price:44582.00,change:-0.24,high:44840.00,low:44312.00,type:"index",region:"US"},
    {symbol:"S&P 500",code:"SPX500",price:6389.20,change:0.41,high:6420.50,low:6334.90,type:"index",region:"US"},
    {symbol:"GERMANY 40",code:"GER40",price:24318.30,change:0.57,high:24402.10,low:24148.70,type:"index",region:"EU"},
    {symbol:"GOLD",code:"XAU/USD",price:3451.80,change:0.73,high:3470.20,low:3418.60,type:"commodity",region:"GLOBAL"},
    {symbol:"WTI OIL",code:"USOIL",price:67.84,change:-1.12,high:69.02,low:67.41,type:"commodity",region:"GLOBAL"},
    {symbol:"EUR/USD",code:"EURUSD",price:1.1628,change:0.17,high:1.1661,low:1.1589,type:"forex",region:"GLOBAL"},
    {symbol:"GBP/USD",code:"GBPUSD",price:1.3452,change:-0.14,high:1.3504,low:1.3418,type:"forex",region:"GLOBAL"},
    {symbol:"USD/JPY",code:"USDJPY",price:149.32,change:0.38,high:149.88,low:148.51,type:"forex",region:"GLOBAL"},
    {symbol:"BITCOIN",code:"BTC/USD",price:118420.00,change:2.14,high:119860.00,low:115330.00,type:"crypto",region:"GLOBAL"}
  ];

  const localizedNews = {
    "en-US": [
      ["Central banks remain the key macro focus","Rate expectations continue to shape currencies, gold, and index valuations.","MACRO"],
      ["Technology shares lead selective index strength","Large-cap technology remains influential while broader participation is mixed.","INDICES"],
      ["Gold holds firm as investors assess real yields","Precious metals remain sensitive to rates, inflation expectations, and geopolitical risk.","METALS"],
      ["Oil traders monitor supply and inventory signals","Energy markets balance production guidance, inventories, and demand expectations.","ENERGY"],
      ["Currency markets trade around policy divergence","FX volatility remains linked to central-bank communication and economic data.","FOREX"],
      ["Crypto liquidity remains uneven across the week","Continuous markets require weekend, spread, and venue-specific risk controls.","CRYPTO"]
    ],
    "de-DE": [
      ["Zentralbanken bleiben der wichtigste Makrofokus","Zinserwartungen prägen weiterhin Währungen, Gold und Indexbewertungen.","MAKRO"],
      ["Technologiewerte führen die selektive Indexstärke an","Large-Cap-Technologie bleibt einflussreich, während die Marktbreite gemischt ist.","INDIZES"],
      ["Gold bleibt stabil bei der Bewertung realer Renditen","Edelmetalle reagieren weiterhin sensibel auf Zinsen, Inflationserwartungen und geopolitische Risiken.","METALLE"],
      ["Ölhändler beobachten Angebot und Lagerbestände","Energiemärkte wägen Produktionssignale, Lagerdaten und Nachfrageerwartungen ab.","ENERGIE"],
      ["Devisenmärkte handeln die geldpolitische Divergenz","FX-Volatilität bleibt mit Zentralbankkommunikation und Konjunkturdaten verbunden.","FOREX"],
      ["Krypto-Liquidität bleibt im Wochenverlauf ungleichmäßig","Kontinuierliche Märkte benötigen Wochenend-, Spread- und handelsplatzspezifische Risikokontrollen.","KRYPTO"]
    ],
    "fr-FR": [
      ["Les banques centrales restent au cœur du contexte macro","Les anticipations de taux continuent d’influencer devises, or et valorisation des indices.","MACRO"],
      ["La technologie soutient une hausse sélective des indices","Les grandes capitalisations technologiques restent influentes tandis que la participation demeure contrastée.","INDICES"],
      ["L’or reste ferme face aux rendements réels","Les métaux précieux restent sensibles aux taux, à l’inflation anticipée et au risque géopolitique.","MÉTAUX"],
      ["Le pétrole surveille l’offre et les stocks","Les marchés de l’énergie évaluent production, inventaires et perspectives de demande.","ÉNERGIE"],
      ["Les devises réagissent à la divergence monétaire","La volatilité FX reste liée aux banques centrales et aux données économiques.","FOREX"],
      ["La liquidité crypto reste inégale au fil de la semaine","Les marchés continus nécessitent des contrôles spécifiques au week-end, aux spreads et aux plateformes.","CRYPTO"]
    ]
  };

  let locale = localStorage.getItem("maxdrill_locale") || "en-US";
  let dictionary = {};
  let markets = demoMarkets.map(item => ({...item}));
  let mode = "DEMO";

  function formatNumber(value, market) {
    const options = market.price < 10
      ? {minimumFractionDigits:4, maximumFractionDigits:4}
      : market.price >= 1000
        ? {maximumFractionDigits:2}
        : {minimumFractionDigits:2, maximumFractionDigits:2};
    return value.toLocaleString(locale, options);
  }
  const percent = value => `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
  const signClass = value => value >= 0 ? "up" : "down";

  function marketOpen(market) {
    if (market.type === "crypto") return true;
    const now = new Date();
    const day = now.getUTCDay();
    const hour = now.getUTCHours() + now.getUTCMinutes() / 60;
    if (day === 0 || day === 6) return false;
    if (market.type === "forex" || market.type === "commodity") return true;
    if (market.region === "EU") return hour >= 7 && hour < 15.5;
    if (market.region === "US") return hour >= 13.5 && hour < 20;
    return false;
  }

  function renderTicker() {
    const row = markets.map(m => `
      <span class="ticker-item">
        <b>${m.symbol}</b><span>${formatNumber(m.price,m)}</span>
        <em class="${signClass(m.change)}">${percent(m.change)}</em>
      </span>`).join("");
    document.querySelectorAll("[data-market-ticker]").forEach(el => el.innerHTML = row + row);
  }

  function renderCards() {
    const container = document.querySelector("[data-market-grid]");
    if (!container) return;
    container.innerHTML = markets.map(m => {
      const open = marketOpen(m);
      return `<article class="market-card">
        <div class="market-card-top"><div><span class="market-code">${m.code}</span><h3>${m.symbol}</h3></div>
        <span class="status ${open ? "open" : "closed"}">${open ? dictionary.market_open : dictionary.market_closed}</span></div>
        <div class="market-price">${formatNumber(m.price,m)}</div>
        <div class="market-change ${signClass(m.change)}">${m.change >= 0 ? "▲" : "▼"} ${percent(m.change)}</div>
        <div class="market-range">
          <span>${dictionary.market_low} <b>${formatNumber(m.low,m)}</b></span>
          <span>${dictionary.market_high} <b>${formatNumber(m.high,m)}</b></span>
        </div>
        <div class="spark ${signClass(m.change)}"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
      </article>`;
    }).join("");
  }

  function renderMovers() {
    const sorted = [...markets].sort((a,b) => b.change-a.change);
    const gain = document.querySelector("[data-gainers]");
    const lose = document.querySelector("[data-losers]");
    if (gain) gain.innerHTML = sorted.slice(0,4).map(m => `<li><span>${m.symbol}</span><b class="up">${percent(m.change)}</b></li>`).join("");
    if (lose) lose.innerHTML = sorted.slice(-4).reverse().map(m => `<li><span>${m.symbol}</span><b class="down">${percent(m.change)}</b></li>`).join("");
  }

  function renderNews() {
    const container = document.querySelector("[data-news-grid]");
    if (!container) return;
    const items = localizedNews[locale] || localizedNews["en-US"];
    container.innerHTML = items.map((item,index) => `
      <article class="news-card">
        <div><span class="news-label">${item[2]}</span><span class="news-demo" style="float:right">${dictionary.news_demo}</span></div>
        <h3>${item[0]}</h3><p>${item[1]}</p>
        <div class="news-meta"><span>${dictionary.demo_news_source || "MAXDRILL DEMO NEWS"}</span><span>${12 + index * 7} min</span></div>
      </article>`).join("");
  }

  function updateStamp() {
    document.querySelectorAll("[data-market-time]").forEach(el => {
      el.textContent = new Date().toLocaleString(locale, {dateStyle:"medium", timeStyle:"short"});
    });
    document.querySelectorAll("[data-feed-mode]").forEach(el => {
      el.textContent = mode === "DEMO" ? dictionary.feed_demo : dictionary.feed_live;
      el.classList.toggle("live", mode !== "DEMO");
    });
  }

  function applyDemoMovement() {
    markets = markets.map((m,index) => {
      const wave = Math.sin(Date.now()/26000 + index*1.7) * 0.00045;
      const next = m.price * (1 + wave);
      return {...m, price:next};
    });
  }

  async function tryLiveData() {
    try {
      const response = await fetch("/api/markets", {headers:{accept:"application/json"},cache:"no-store"});
      if (response.ok) {
        const payload = await response.json();
        if (Array.isArray(payload.markets) && payload.markets.length) {
          markets = payload.markets;
          mode = payload.mode || "LIVE";
        }
      }
    } catch (_) {}
  }

  async function renderAll() {
    await tryLiveData();
    if (mode === "DEMO") applyDemoMovement();
    renderTicker(); renderCards(); renderMovers(); renderNews(); updateStamp();
  }

  window.addEventListener("maxdrill:localechange", event => {
    locale = event.detail.locale;
    dictionary = event.detail.dictionary;
    renderAll();
  });

  (async () => {
    try {
      const response = await fetch(`locales/${locale}.json`, {cache:"no-store"});
      dictionary = await response.json();
      await renderAll();
    } catch (error) {
      console.error(error);
    }
  })();

  setInterval(() => {
    if (mode === "DEMO") {
      applyDemoMovement();
      renderTicker(); renderCards(); renderMovers(); updateStamp();
    } else {
      renderAll();
    }
  }, 20000);
})();
