const API_BASES = [
  "http://localhost:5000/api/v1",
  "http://127.0.0.1:5000/api/v1",
];
let activeApiBase = API_BASES[0];
const SEASON = 2026;
const app = document.querySelector("#app");

const countryNamesTr = {
  Argentina: "Arjantin",
  Australia: "Avustralya",
  Austria: "Avusturya",
  Belgium: "Belçika",
  Brazil: "Brezilya",
  Bulgaria: "Bulgaristan",
  Canada: "Kanada",
  China: "Çin",
  Denmark: "Danimarka",
  Estonia: "Estonya",
  Finland: "Finlandiya",
  France: "Fransa",
  Germany: "Almanya",
  Italy: "İtalya",
  Japan: "Japonya",
  Mexico: "Meksika",
  Monaco: "Monako",
  Netherlands: "Hollanda",
  "New Zealand": "Yeni Zelanda",
  Spain: "İspanya",
  Sweden: "İsveç",
  Switzerland: "İsviçre",
  Thailand: "Tayland",
  UK: "Birleşik Krallık",
  "United Kingdom": "Birleşik Krallık",
  USA: "Amerika Birleşik Devletleri",
  "United States": "Amerika Birleşik Devletleri",
  "United States of America": "Amerika Birleşik Devletleri",
};

function translateCountry(country) {
  if (!country) return "";
  return countryNamesTr[country] || country;
}

const sessionLabels = {
  practice_1: "Antrenman 1",
  practice_2: "Antrenman 2",
  practice_3: "Antrenman 3",
  sprint_qualifying: "Sprint Sıralama",
  sprint: "Sprint",
  qualifying: "Sıralama",
  race: "Yarış",
};

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function formatDate(value, options = { day: "numeric", month: "short" }) {
  if (!value) return "Tarih açıklanmadı";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return escapeHtml(value);
  return new Intl.DateTimeFormat("tr-TR", options).format(date);
}

function showLoading(message = "Sezon verileri yükleniyor") {
  app.innerHTML = `<div class="loading-state"><span class="spinner"></span><span>${escapeHtml(message)}</span></div>`;
}

function showError(error, retryRoute) {
  const isSeasonNotFound = error.status === 404 && retryRoute === "#/";
  const explanation = isSeasonNotFound
    ? `2026 sezon takvimi API'de bulunamadı. Veritabanının içe aktarıldığını (<code>python -m scripts.import_2026_data</code>) ve backend'in çalıştığını kontrol edin. <code>${escapeHtml(error.message)}</code>`
    : escapeHtml(error.message);

  app.innerHTML = `
    <section class="error-state" role="alert">
      <span class="empty-mark">!</span>
      <h2>${isSeasonNotFound ? "2026 takvim verisi bulunamadı" : "Veriler yüklenemedi"}</h2>
      <p>${explanation}</p>
      <button class="retry-button" type="button" data-retry="${escapeHtml(retryRoute)}">Yeniden dene</button>
    </section>`;
}

async function fetchWithFallback(path) {
  const candidates = [activeApiBase, ...API_BASES.filter((base) => base !== activeApiBase)];
  for (const base of candidates) {
    try {
      const response = await fetch(`${base}${path}`, {
        headers: { Accept: "application/json" },
      });
      activeApiBase = base;
      return response;
    } catch {
      // Try next local host alias (localhost vs 127.0.0.1)
    }
  }
  throw new Error(`API'ye bağlanılamadı (${API_BASES.join(" veya ")}). Backend'in 5000 portunda çalıştığını ve CORS ayarlarını kontrol edin.`);
}

async function request(path) {
  const response = await fetchWithFallback(path);

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error(`API geçerli JSON yanıtı vermedi (HTTP ${response.status}).`);
  }

  if (!response.ok) {
    const error = new Error(payload?.error?.message || `İstek başarısız oldu (HTTP ${response.status}).`);
    error.status = response.status;
    throw error;
  }

  if (!payload || payload.data === null || !Array.isArray(payload.data) && typeof payload.data !== "object") {
    throw new Error("API yanıtında beklenen data alanı bulunamadı.");
  }
  return payload.data;
}

const requestCache = new Map();

function requestCached(path) {
  if (!requestCache.has(path)) {
    const promise = request(path).catch((error) => {
      requestCache.delete(path);
      throw error;
    });
    requestCache.set(path, promise);
  }
  return requestCache.get(path);
}

async function mapWithConcurrency(items, limit, worker) {
  const results = new Array(items.length);
  let index = 0;
  async function run() {
    while (index < items.length) {
      const current = index++;
      results[current] = await worker(items[current], current);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
  return results;
}

function updateNavigation(route) {
  let activeNav = "calendar";
  if (route.startsWith("/drivers")) activeNav = "drivers";
  else if (route.startsWith("/teams")) activeNav = "teams";
  else if (route.startsWith("/qualifying")) activeNav = "qualifying";
  else if (route.startsWith("/practice")) activeNav = "practice";

  document.querySelectorAll("[data-nav]").forEach((link) => {
    const active = link.dataset.nav === activeNav;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

function parseRoute() {
  const [path = "/", query = ""] = location.hash.slice(1).split("?");
  return { path: path || "/", params: new URLSearchParams(query) };
}

const countryFlagCodes = {
  Australia: "au",
  Austria: "at",
  Azerbaijan: "az",
  Bahrain: "bh",
  Belgium: "be",
  Brazil: "br",
  Canada: "ca",
  China: "cn",
  Hungary: "hu",
  Italy: "it",
  Japan: "jp",
  Malaysia: "my",
  Mexico: "mx",
  Monaco: "mc",
  Netherlands: "nl",
  Qatar: "qa",
  "Saudi Arabia": "sa",
  Singapore: "sg",
  Spain: "es",
  UK: "gb",
  "United Arab Emirates": "ae",
  "United Kingdom": "gb",
  USA: "us",
  "United States": "us",
  "United States of America": "us",
};

function renderCountryFlag(country) {
  const code = countryFlagCodes[country];
  if (!code) return `<span class="race-flag-placeholder" aria-hidden="true"></span>`;
  return `<img class="race-flag" src="https://flagcdn.com/w80/${code}.png" alt="${escapeHtml(translateCountry(country))} bayrağı" loading="lazy">`;
}

function renderSearchToolbar({ placeholder, count, label }) {
  return `
    <div class="search-toolbar" data-search-toolbar>
      <div class="search-input-wrap">
        <span class="search-icon" aria-hidden="true">⌕</span>
        <input class="search-input" type="search" placeholder="${escapeHtml(placeholder)}" aria-label="${escapeHtml(label)}" data-search-input autocomplete="off">
      </div>
      <button class="search-clear" type="button" data-search-clear>Temizle</button>
      <span class="search-count" data-search-count aria-live="polite">${count} sonuç</span>
    </div>`;
}

function renderSearchEmpty(message) {
  return `<div class="empty-state search-empty is-hidden" data-search-empty><span class="empty-mark">?</span><h2>Sonuç bulunamadı</h2><p>${escapeHtml(message)}</p></div>`;
}

function bindCardSearch({ listSelector, cardSelector, titleSelector, extraAttr = null, emptyMessage }) {
  const input = app.querySelector("[data-search-input]");
  const clearButton = app.querySelector("[data-search-clear]");
  const countEl = app.querySelector("[data-search-count]");
  const emptyEl = app.querySelector("[data-search-empty]");
  const listEl = app.querySelector(listSelector);
  if (!input || !clearButton || !countEl || !emptyEl || !listEl) return;

  const cards = [...listEl.querySelectorAll(cardSelector)];

  function normalizeSearch(value) {
    return (value || "").replace(/\s+/g, "").toLocaleLowerCase("tr-TR");
  }

  function applyFilter() {
    const query = normalizeSearch(input.value);
    let visibleCount = 0;

    cards.forEach((card) => {
      const titleEl = card.querySelector(titleSelector);
      const titleText = normalizeSearch(titleEl?.textContent);
      const extraText = extraAttr ? normalizeSearch(card.getAttribute(extraAttr)) : "";
      const matches = !query || titleText.includes(query) || (extraText && extraText.includes(query));
      card.classList.toggle("is-hidden", !matches);
      if (matches) visibleCount += 1;
    });

    countEl.textContent = `${visibleCount} sonuç`;
    emptyEl.classList.toggle("is-hidden", visibleCount > 0);
  }

  input.addEventListener("input", applyFilter);
  clearButton.addEventListener("click", () => {
    input.value = "";
    applyFilter();
    input.focus();
  });

  if (emptyMessage) {
    emptyEl.querySelector("p").textContent = emptyMessage;
  }
}

function renderCalendar(races) {
  const cards = races.map((race) => `
    <a class="race-card" href="#/grand-prix/${encodeURIComponent(race.id)}" data-search-country="${escapeHtml(translateCountry(race.country))}">
      <div class="race-round"><strong>${String(race.round).padStart(2, "0")}</strong></div>
      ${renderCountryFlag(race.country)}
      <div>
        <h2 class="race-name">${escapeHtml(race.name)}</h2>
        <p class="race-location">${escapeHtml([race.circuit_name, translateCountry(race.country)].filter(Boolean).join(" · ") || "Konum açıklanmadı")}</p>
      </div>
      <div class="race-date">${formatDate(race.start_date)}<span>${race.end_date ? `— ${formatDate(race.end_date)}` : "Yarış hafta sonu"}</span></div>
      <span class="race-arrow" aria-hidden="true">→</span>
    </a>`).join("");

  app.innerHTML = `
    <section class="hero">
      <div>
        <p class="eyebrow">Formula 1 · ${SEASON}</p>
        <h1>Yarış takvimi<span style="color:var(--red)">.</span></h1>
        <p class="page-intro">Sezonun her durağı, her seansı ve podyuma giden mücadele. Hafta sonunu seç, pistte neler olduğunu keşfet.</p>
      </div>
      <div class="hero-count"><strong>${String(races.length).padStart(2, "0")}</strong><span>Grand Prix</span></div>
    </section>
    <div class="section-heading"><h2>${SEASON} sezonu</h2><span class="section-meta">${races.length} YARIŞ HAFTA SONU</span></div>
    ${races.length
      ? `${renderSearchToolbar({ placeholder: "Grand Prix ara...", count: races.length, label: "Grand Prix ara" })}<div class="race-list">${cards}</div>${renderSearchEmpty("Aramanızla eşleşen Grand Prix bulunamadı.")}`
      : `<div class="empty-state"><span class="empty-mark">—</span><h2>Takvimde yarış bulunamadı</h2><p>Backend henüz ${SEASON} sezonu için Grand Prix kaydı sunmuyor.</p></div>`}`;
  if (races.length) {
    bindCardSearch({
      listSelector: ".race-list",
      cardSelector: ".race-card",
      titleSelector: ".race-name",
      extraAttr: "data-search-country",
    });
  }
}

function formatPosition(position) {
  return typeof position === "number" ? String(position).padStart(2, "0") : "—";
}

function formatResultDetail(result) {
  if (result.time) return result.time;
  if (result.status && result.status !== "Finished") return result.status;
  if (result.gap) return result.gap;
  return result.status || "—";
}

function resultTable(results) {
  if (!results.length) return `<div class="empty-state"><span class="empty-mark">—</span><h2>Sonuç henüz yok</h2><p>Bu seans için sonuç kaydı bulunmuyor.</p></div>`;
  const rows = results.map((result) => {
    const isTopThree = typeof result.position === "number" && result.position <= 3;
    return `
    <tr>
      <td class="position ${isTopThree ? "top-three" : ""}">${formatPosition(result.position)}</td>
      <td><a class="driver-link" href="#/drivers/${encodeURIComponent(result.driver_id)}">${escapeHtml(result.driver_name)}</a><span class="driver-code">${escapeHtml(result.driver_code)}</span></td>
      <td class="team-label">${escapeHtml(result.team_name || "—")}</td>
      <td class="points">${escapeHtml(formatResultDetail(result))}</td>
      <td class="points">${escapeHtml(result.points ?? "—")}</td>
    </tr>`;
  }).join("");
  return `<div class="table-wrap"><table class="results-table">
    <thead><tr><th>Sıra</th><th>Pilot</th><th>Takım</th><th>Süre / Durum</th><th>Puan</th></tr></thead>
    <tbody>${rows}</tbody>
  </table></div>`;
}

async function renderGrandPrix(id, selectedSessionId) {
  showLoading("Grand Prix seansları yükleniyor");
  try {
    const [races, sessions] = await Promise.all([
      request(`/seasons/${SEASON}/grand-prix`),
      request(`/grand-prix/${encodeURIComponent(id)}/sessions`),
    ]);
    const race = races.find((item) => String(item.id) === id);
    if (!race) throw new Error(`Bu Grand Prix, ${SEASON} sezon takviminde bulunamadı.`);
    if (!sessions.length) {
      app.innerHTML = `<a class="back-link" href="#/">← Takvime dön</a><section class="detail-hero"><p class="eyebrow">Round ${String(race.round).padStart(2, "0")}</p><h1>${escapeHtml(race.name)}</h1><p class="detail-subtitle">${escapeHtml([race.circuit_name, race.country].filter(Boolean).join(" · "))}</p></section><div class="empty-state"><span class="empty-mark">—</span><h2>Seans verisi bulunamadı</h2><p>Bu Grand Prix için backend henüz seans kaydı sunmuyor.</p></div>`;
      return;
    }

    const activeSession = sessions.find((session) => session.id === selectedSessionId) || sessions[0];
    app.innerHTML = `
      <a class="back-link" href="#/">← Takvime dön</a>
      <section class="detail-hero"><p class="eyebrow">Round ${String(race.round).padStart(2, "0")} · ${SEASON}</p><h1>${escapeHtml(race.name)}</h1><p class="detail-subtitle">${escapeHtml([race.circuit_name, race.country].filter(Boolean).join(" · ") || "Grand Prix")}${race.start_date ? ` &nbsp;·&nbsp; ${formatDate(race.start_date, { day: "numeric", month: "long", year: "numeric" })}` : ""}</p></section>
      <div class="section-heading"><h2>Hafta sonu seansları</h2><span class="section-meta">${sessions.length} SEANS</span></div>
      <div class="session-tabs" role="tablist" aria-label="Grand Prix seansları">${sessions.map((session) => `<button class="session-tab ${session.id === activeSession.id ? "active" : ""}" type="button" role="tab" aria-selected="${session.id === activeSession.id}" data-session="${escapeHtml(session.id)}">${escapeHtml(sessionLabels[session.session_type] || session.session_type)}</button>`).join("")}</div>
      <section id="session-results" class="result-panel" aria-live="polite"></section>`;
    await loadSessionResults(activeSession, race, id);
  } catch (error) {
    showError(error, `#/grand-prix/${encodeURIComponent(id)}`);
  }
}

async function loadSessionResults(session, race, grandPrixId) {
  const panel = document.querySelector("#session-results");
  if (!panel) return;
  panel.innerHTML = `<div class="loading-state"><span class="spinner"></span><span>Seans sonuçları yükleniyor</span></div>`;
  try {
    const results = await request(`/sessions/${encodeURIComponent(session.id)}/results`);
    if (!document.querySelector("#session-results")) return;
    panel.innerHTML = `<div class="result-panel-heading"><h2>${escapeHtml(sessionLabels[session.session_type] || session.session_type)}</h2><span>${session.starts_at ? formatDate(session.starts_at, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : escapeHtml(race.name)}</span></div>${resultTable(results)}`;
  } catch (error) {
    showError(error, `#/grand-prix/${encodeURIComponent(grandPrixId)}?session=${encodeURIComponent(session.id)}`);
  }
}

const driverFallbackSvg = `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
  <circle cx="24" cy="17" r="8.5" stroke="currentColor" stroke-width="2.2"/>
  <path d="M9 40c1.8-7 7.6-11 15-11s13.2 4 15 11" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
</svg>`;

function driverPortrait(driver) {
  const imageUrl = driver.image_url || driver.headshot_url || driver.photo_url || `media/${encodeURIComponent(driver.id)}.png`;
  return `<img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(driver.name)}" loading="lazy" data-driver-avatar>`;
}

function renderDrivers(drivers) {
  const cards = drivers.map((driver) => `
    <a class="driver-card" href="#/drivers/${encodeURIComponent(driver.id)}">
      <div class="driver-media">
        <div class="driver-avatar">${driverPortrait(driver)}</div>
        <span class="driver-number">${escapeHtml(driver.driver_number ?? "—")}</span>
      </div>
      <div class="driver-info">
        <h2>${escapeHtml(driver.name)}</h2>
        <p>${escapeHtml([driver.code, translateCountry(driver.nationality)].filter(Boolean).join(" · "))}</p>
      </div>
      <span class="driver-card-arrow" aria-hidden="true">↗</span>
    </a>`).join("");
  app.innerHTML = `
    <section class="hero">
      <div><p class="eyebrow">Grid · ${SEASON}</p><h1>Pilotlar<span style="color:var(--red)">.</span></h1><p class="page-intro">Sezonun grid'ini tanı. Her pilotun takımını ve hafta sonu hafta sonu performansını incele.</p></div>
      <div class="hero-count"><strong>${String(drivers.length).padStart(2, "0")}</strong><span>pilot</span></div>
    </section>
    ${drivers.length
      ? `${renderSearchToolbar({ placeholder: "Pilot ara...", count: drivers.length, label: "Pilot ara" })}<div class="driver-grid">${cards}</div>${renderSearchEmpty("Aramanızla eşleşen pilot bulunamadı.")}`
      : `<div class="empty-state"><span class="empty-mark">—</span><h2>Pilot verisi bulunamadı</h2><p>Backend henüz ${SEASON} sezonu için pilot listesi sunmuyor.</p></div>`}`;
  if (drivers.length) {
    bindCardSearch({
      listSelector: ".driver-grid",
      cardSelector: ".driver-card",
      titleSelector: ".driver-info h2",
    });
  }
}

function buildDriverBiography(driver, careerStats, latestTeam, results) {
  if (driver.biography || driver.bio) {
    return driver.biography || driver.bio;
  }
  const gpCount = new Set(results.map((item) => String(item.grand_prix_id))).size;
  const parts = [];
  const introBits = [driver.name];
  const nationalityTr = translateCountry(driver.nationality);
  if (nationalityTr) introBits.push(`${nationalityTr} uyruklu`);
  introBits.push("Formula 1 pilotudur.");
  parts.push(introBits.join(" "));

  if (driver.id === "antonelli") {
    parts.push("Tarihin en genç F1 şampiyonudur.");
  }

  const seasonBits = [];
  if (driver.driver_number !== null && driver.driver_number !== undefined) {
    seasonBits.push(`${driver.driver_number} numara ile`);
  }
  if (latestTeam) {
    seasonBits.push(`${latestTeam} takımı adına`);
  }
  if (seasonBits.length) {
    parts.push(`${SEASON} sezonunda ${seasonBits.join(" ")} piste çıkmaktadır.`);
  }

  if (careerStats) {
    const { titles = 0, podiums = 0, poles = 0 } = careerStats;
    if (titles > 0 || podiums > 0 || poles > 0) {
      parts.push(`Kariyerinde ${titles} dünya şampiyonluğu, ${podiums} podyum ve ${poles} pole pozisyonu bulunmaktadır.`);
    } else {
      parts.push("Kariyer istatistiklerinde henüz dünya şampiyonluğu, podyum veya pole pozisyonu kaydı bulunmamaktadır.");
    }
  }

  if (gpCount > 0) {
    parts.push(`${SEASON} sezonunda ${gpCount} Grand Prix hafta sonunda toplam ${results.length} seansta yer almıştır.`);
  }
  return parts.join(" ");
}

function renderDriverProfile(profile, careerStats = null) {
  const driver = profile.driver;
  if (!driver) throw new Error("Pilot profilinde driver alanı bulunamadı.");
  const results = Array.isArray(profile.results) ? profile.results : [];
  const grouped = new Map();
  results.forEach((result) => {
    const key = String(result.grand_prix_id);
    if (!grouped.has(key)) grouped.set(key, { name: result.grand_prix_name, round: result.round, results: [] });
    grouped.get(key).results.push(result);
  });
  const latestTeam = results.length ? results[results.length - 1].team_name : null;
  const biography = buildDriverBiography(driver, careerStats, latestTeam, results);
  const statsHtml = `
    <section class="profile-stats" aria-label="Kariyer istatistikleri">
      <div class="stat-card">
        <span>Şampiyonluk</span>
        <strong>${careerStats ? escapeHtml(careerStats.titles ?? 0) : "—"}</strong>
      </div>
      <div class="stat-card">
        <span>Podyum</span>
        <strong>${careerStats ? escapeHtml(careerStats.podiums ?? 0) : "—"}</strong>
      </div>
      <div class="stat-card">
        <span>Pole Pozisyonu</span>
        <strong>${careerStats ? escapeHtml(careerStats.poles ?? 0) : "—"}</strong>
      </div>
    </section>`;

  const races = [...grouped.values()].map((race) => `
    <article class="profile-race">
      <div class="profile-race-heading"><span class="profile-race-round">${String(race.round).padStart(2, "0")}</span><h3>${escapeHtml(race.name)}</h3></div>
      <div class="profile-results">${race.results.map((result) => `<div class="profile-result"><span>${escapeHtml(sessionLabels[result.session_type] || result.session_type)}</span><strong>${typeof result.position === "number" ? `P${escapeHtml(result.position)}` : escapeHtml(result.status || "—")}</strong><em>${escapeHtml(result.team_name || "Takım —")}</em></div>`).join("")}</div>
    </article>`).join("");

  app.innerHTML = `
    <a class="back-link" href="#/drivers">← Pilotlara dön</a>
    <section class="profile-top">
      <div class="profile-avatar">${driverPortrait(driver)}</div>
      <span class="profile-number">${escapeHtml(driver.driver_number ?? "—")}</span>
      <div class="profile-identity"><p class="eyebrow">Pilot profili · ${SEASON}</p><h1>${escapeHtml(driver.name)}</h1><p>${escapeHtml([driver.code, translateCountry(driver.nationality)].filter(Boolean).join(" · "))}</p></div>
      <div class="profile-team"><span>Sezon takımı</span><strong>${escapeHtml(latestTeam || "Veri bekleniyor")}</strong></div>
    </section>
    <section class="profile-bio">
      <h2>Biyografi</h2>
      <p>${escapeHtml(biography)}</p>
    </section>
    ${statsHtml}
    <div class="section-heading"><h2>Çıktığı yarışlar ve sezon sonuçları</h2><span class="section-meta">${results.length} SEANS</span></div>
    ${races || `<div class="empty-state"><span class="empty-mark">—</span><h2>Henüz sonuç kaydı yok</h2><p>Bu pilot için ${SEASON} sezonu antrenman, sıralama veya yarış sonucu bulunmuyor.</p></div>`}`;
}

const categoryConfigs = {
  qualifying: {
    eyebrow: "Qualifying",
    title: "Sıralama turları",
    intro: "Sezonun tüm Grand Prix'lerindeki sıralama ve sprint sıralama seansı sonuçları.",
    emptyTitle: "Sıralama sonucu bulunamadı",
    emptyText: "Backend henüz bu sezon için sıralama seansı kaydı sunmuyor.",
    sessionTypes: ["qualifying", "sprint_qualifying"],
    preferredType: "qualifying",
  },
  practice: {
    eyebrow: "Free Practice",
    title: "Antrenman turları",
    intro: "Sezonun tüm Grand Prix'lerindeki antrenman seansları sıralamaları.",
    emptyTitle: "Antrenman sonucu bulunamadı",
    emptyText: "Backend henüz bu sezon için antrenman seansı kaydı sunmuyor.",
    sessionTypes: ["practice_1", "practice_2", "practice_3"],
    preferredType: "practice_1",
  },
};

function renderGpSessionPanel(session, race, results) {
  return `
    <div class="result-panel-heading">
      <h2>${escapeHtml(sessionLabels[session.session_type] || session.session_type)}</h2>
      <span>${session.starts_at ? formatDate(session.starts_at, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : escapeHtml(race.name)}</span>
    </div>
    ${resultTable(results)}`;
}

async function renderCategoryPage(categoryKey) {
  const config = categoryConfigs[categoryKey];
  showLoading(`${config.title} verileri yükleniyor`);

  const races = await requestCached(`/seasons/${SEASON}/grand-prix`);
  const gpEntries = await mapWithConcurrency(races, 6, async (race) => {
    const sessions = await requestCached(`/grand-prix/${encodeURIComponent(race.id)}/sessions`);
    const matching = sessions.filter((session) => config.sessionTypes.includes(session.session_type));
    if (!matching.length) return null;
    const activeSession = matching.find((s) => s.session_type === config.preferredType) || matching[0];
    const results = await requestCached(`/sessions/${encodeURIComponent(activeSession.id)}/results`);
    return { race, matching, activeSession, results };
  });

  const blocks = gpEntries.filter(Boolean);
  const cardsHtml = blocks.map(({ race, matching, activeSession, results }) => {
    const tabs = matching.map((session) => `
      <button class="session-tab ${session.id === activeSession.id ? "active" : ""}"
        type="button"
        role="tab"
        aria-selected="${session.id === activeSession.id}"
        data-gp-session="${escapeHtml(session.id)}"
        data-gp-id="${escapeHtml(race.id)}"
        data-session-type="${escapeHtml(session.session_type)}"
        data-starts-at="${escapeHtml(session.starts_at || "")}"
        data-race-name="${escapeHtml(race.name)}">${escapeHtml(sessionLabels[session.session_type] || session.session_type)}</button>`).join("");

    return `
      <article class="gp-session-block" data-gp-block="${escapeHtml(race.id)}">
        <header class="gp-session-header">
          <div class="gp-session-title">
            <span class="gp-session-round">R${String(race.round).padStart(2, "0")}</span>
            <div>
              <h2><a class="driver-link" href="#/grand-prix/${encodeURIComponent(race.id)}">${escapeHtml(race.name)}</a></h2>
              <p>${escapeHtml([race.circuit_name, race.country].filter(Boolean).join(" · "))}</p>
            </div>
          </div>
          <div class="gp-session-tabs" role="tablist" aria-label="${escapeHtml(race.name)} seansları">${tabs}</div>
        </header>
        <div class="gp-session-body" id="gp-panel-${escapeHtml(race.id)}">
          ${renderGpSessionPanel(activeSession, race, results)}
        </div>
      </article>`;
  }).join("");

  app.innerHTML = `
    <section class="hero">
      <div>
        <p class="eyebrow">${config.eyebrow} · ${SEASON}</p>
        <h1>${config.title}<span style="color:var(--red)">.</span></h1>
        <p class="page-intro">${config.intro}</p>
      </div>
      <div class="hero-count"><strong>${String(blocks.length).padStart(2, "0")}</strong><span>Grand Prix</span></div>
    </section>
    ${blocks.length
      ? `<div class="session-group-list">${cardsHtml}</div>`
      : `<div class="empty-state"><span class="empty-mark">—</span><h2>${config.emptyTitle}</h2><p>${config.emptyText}</p></div>`}`;
}

async function switchGpBlockSession(button) {
  const gpId = button.dataset.gpId;
  const sessionId = button.dataset.gpSession;
  const block = document.querySelector(`[data-gp-block="${CSS.escape(gpId)}"]`);
  const panel = document.querySelector(`#gp-panel-${CSS.escape(gpId)}`);
  if (!block || !panel) return;

  block.querySelectorAll("[data-gp-session]").forEach((tab) => {
    const active = tab === button;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });

  panel.innerHTML = `<div class="loading-state"><span class="spinner"></span><span>Seans sonuçları yükleniyor</span></div>`;
  try {
    const results = await requestCached(`/sessions/${encodeURIComponent(sessionId)}/results`);
    panel.innerHTML = renderGpSessionPanel(
      { session_type: button.dataset.sessionType, starts_at: button.dataset.startsAt },
      { name: button.dataset.raceName },
      results
    );
  } catch (error) {
    panel.innerHTML = `<div class="empty-state"><span class="empty-mark">!</span><h2>Sonuçlar yüklenemedi</h2><p>${escapeHtml(error.message)}</p></div>`;
  }
}

const teamFallbackSvg = `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
  <rect x="8" y="12" width="32" height="24" rx="4" stroke="currentColor" stroke-width="2.2"/>
  <path d="M16 24h16M24 18v12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
</svg>`;

function teamPortrait(team) {
  const imageUrl = team.image_url || team.logo_url || `media/${encodeURIComponent(team.id)}.png`;
  return `<img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(team.name)}" loading="lazy" data-team-avatar>`;
}

function renderTeams(teams) {
  const cards = teams.map((team) => `
    <a class="team-card" href="#/teams/${encodeURIComponent(team.id)}">
      <div class="team-avatar">${teamPortrait(team)}</div>
      <div class="team-info">
        <h2>${escapeHtml(team.name)}</h2>
        <p class="team-full-name">${escapeHtml(team.full_name || "")}</p>
        <div class="team-meta">
          <span>${escapeHtml(translateCountry(team.country) || "—")}</span>
          <span>Şampiyonluk: <strong>${escapeHtml(team.constructors_titles ?? 0)}</strong></span>
          <span>Galibiyet: <strong>${escapeHtml(team.wins ?? 0)}</strong></span>
        </div>
      </div>
      <span class="driver-card-arrow" aria-hidden="true">↗</span>
    </a>`).join("");

  app.innerHTML = `
    <section class="hero">
      <div>
        <p class="eyebrow">Constructors · ${SEASON}</p>
        <h1>Takımlar<span style="color:var(--red)">.</span></h1>
        <p class="page-intro">${SEASON} Formula 1 sezonunda mücadele eden takımları, yöneticilerini, pilotlarını ve şampiyonluk geçmişlerini incele.</p>
      </div>
      <div class="hero-count"><strong>${String(teams.length).padStart(2, "0")}</strong><span>takım</span></div>
    </section>
    ${teams.length
      ? `${renderSearchToolbar({ placeholder: "Takım ara...", count: teams.length, label: "Takım ara" })}<div class="team-grid">${cards}</div>${renderSearchEmpty("Aramanızla eşleşen takım bulunamadı.")}`
      : `<div class="empty-state"><span class="empty-mark">—</span><h2>Takım verisi bulunamadı</h2><p>Backend henüz ${SEASON} sezonu için takım listesi sunmuyor.</p></div>`}`;
  if (teams.length) {
    bindCardSearch({
      listSelector: ".team-grid",
      cardSelector: ".team-card",
      titleSelector: ".team-info h2",
    });
  }
}

function renderTeamProfile(team, championships = null) {
  const managers = Array.isArray(team.managers) ? team.managers : [];
  const drivers = Array.isArray(team.drivers) ? team.drivers : [];
  const history = Array.isArray(championships?.history)
    ? championships.history
    : (Array.isArray(team.championship_history) ? team.championship_history : []);
  const titleYears = Array.isArray(championships?.title_years)
    ? championships.title_years
    : (Array.isArray(team.title_years) ? team.title_years : []);

  const driversHtml = drivers.length
    ? drivers.map((driver) => `
      <a class="info-row" href="#/drivers/${encodeURIComponent(driver.id)}">
        <div>
          <strong>${escapeHtml(driver.name)}</strong>
          <span>${escapeHtml([driver.code, translateCountry(driver.nationality)].filter(Boolean).join(" · "))}</span>
        </div>
        <span class="mono-tag">#${escapeHtml(driver.driver_number ?? "—")}</span>
      </a>`).join("")
    : `<p class="page-intro">Pilot kaydı bulunmuyor.</p>`;

  const managersHtml = managers.length
    ? managers.map((manager) => `
      <div class="info-row">
        <div>
          <strong>${escapeHtml(manager.full_name || manager.name)}</strong>
          <span>${escapeHtml([manager.role, translateCountry(manager.nationality)].filter(Boolean).join(" · "))}</span>
        </div>
        <span class="mono-tag">${escapeHtml(manager.active_from ? `${manager.active_from} - Günümüz` : "")}</span>
      </div>`).join("")
    : `<p class="page-intro">Yönetici kaydı bulunmuyor.</p>`;

  const historyRows = history.map((item) => `
    <tr>
      <td class="points">${escapeHtml(item.year)}</td>
      <td class="position ${item.position === 1 ? "top-three" : ""}">${escapeHtml(item.position_text || item.position || "—")}</td>
      <td class="points">${escapeHtml(item.points ?? "—")}</td>
    </tr>`).join("");

  const titleYearsHtml = titleYears.length
    ? `<div class="title-years">${titleYears.map((year) => `<span class="year-pill">${escapeHtml(year)}</span>`).join("")}</div>`
    : "";

  app.innerHTML = `
    <a class="back-link" href="#/teams">← Takımlara dön</a>
    <section class="profile-top">
      <div class="profile-avatar">${teamPortrait(team)}</div>
      <div class="profile-identity">
        <p class="eyebrow">Takım profili · ${SEASON}</p>
        <h1>${escapeHtml(team.name)}</h1>
        <p>${escapeHtml([team.full_name, translateCountry(team.country)].filter(Boolean).join(" · "))}</p>
      </div>
      <div class="profile-team">
        <span>Merkez</span>
        <strong>${escapeHtml(team.base || "—")}</strong>
      </div>
    </section>
    <section class="team-profile-stats" aria-label="Takım istatistikleri">
      <div class="stat-card"><span>Takımlar Şampiyonluğu</span><strong>${escapeHtml(team.constructors_titles ?? 0)}</strong></div>
      <div class="stat-card"><span>Pilotlar Şampiyonluğu</span><strong>${escapeHtml(team.drivers_titles ?? 0)}</strong></div>
      <div class="stat-card"><span>Galibiyet</span><strong>${escapeHtml(team.wins ?? 0)}</strong></div>
      <div class="stat-card"><span>Pole Pozisyonu</span><strong>${escapeHtml(team.poles ?? 0)}</strong></div>
    </section>
    <div class="team-section-grid">
      <section class="info-panel">
        <h2>Pilotlar (${drivers.length})</h2>
        <div class="info-list">${driversHtml}</div>
      </section>
      <section class="info-panel">
        <h2>Yöneticiler (${managers.length})</h2>
        <div class="info-list">${managersHtml}</div>
      </section>
    </div>
    <section class="profile-bio">
      <h2>Takımlar Şampiyonluğu Geçmişi</h2>
      <p>İlk katılım: <strong>${escapeHtml(team.first_entry ?? "—")}</strong></p>
      ${titleYearsHtml}
    </section>
    ${history.length
      ? `<section class="result-panel"><div class="table-wrap"><table class="results-table"><thead><tr><th>Sezon</th><th>Sıra</th><th>Puan</th></tr></thead><tbody>${historyRows}</tbody></table></div></section>`
      : `<div class="empty-state"><span class="empty-mark">—</span><h2>Şampiyonluk geçmişi bulunamadı</h2><p>Bu takım için geçmiş sezon sıralaması kaydı bulunmuyor.</p></div>`}`;
}

async function route() {
  const { path, params } = parseRoute();
  updateNavigation(path);
  showLoading();

  try {
    if (path === "/") {
      renderCalendar(await requestCached(`/seasons/${SEASON}/grand-prix`));
      return;
    }
    if (path === "/qualifying") {
      await renderCategoryPage("qualifying");
      return;
    }
    if (path === "/practice") {
      await renderCategoryPage("practice");
      return;
    }
    if (path === "/drivers") {
      renderDrivers(await requestCached("/drivers"));
      return;
    }
    if (path === "/teams") {
      renderTeams(await requestCached("/teams"));
      return;
    }
    const teamMatch = path.match(/^\/teams\/([^/]+)$/);
    if (teamMatch) {
      const teamId = encodeURIComponent(decodeURIComponent(teamMatch[1]));
      const [team, championships] = await Promise.all([
        requestCached(`/teams/${teamId}`),
        requestCached(`/teams/${teamId}/championships`).catch(() => null),
      ]);
      renderTeamProfile(team, championships);
      return;
    }
    const grandPrixMatch = path.match(/^\/grand-prix\/([^/]+)$/);
    if (grandPrixMatch) {
      await renderGrandPrix(decodeURIComponent(grandPrixMatch[1]), params.get("session"));
      return;
    }
    const driverMatch = path.match(/^\/drivers\/([^/]+)$/);
    if (driverMatch) {
      const driverId = encodeURIComponent(decodeURIComponent(driverMatch[1]));
      const [profile, careerStats] = await Promise.all([
        requestCached(`/drivers/${driverId}`),
        requestCached(`/drivers/${driverId}/career-stats`).catch(() => null),
      ]);
      renderDriverProfile(profile, careerStats);
      return;
    }
    app.innerHTML = `<div class="empty-state"><span class="empty-mark">?</span><h2>Sayfa bulunamadı</h2><p>İstediğin sayfa mevcut değil.</p><a class="back-link" href="#/">Takvime dön</a></div>`;
  } catch (error) {
    showError(error, `#${path}${location.hash.includes("?") ? `?${location.hash.split("?")[1]}` : ""}`);
  }
}

app.addEventListener("click", (event) => {
  const gpSessionButton = event.target.closest("[data-gp-session]");
  if (gpSessionButton) {
    switchGpBlockSession(gpSessionButton);
    return;
  }

  const sessionButton = event.target.closest("[data-session]");
  if (sessionButton) {
    const sessionId = sessionButton.dataset.session;
    document.querySelectorAll("[data-session]").forEach((button) => {
      const active = button === sessionButton;
      button.classList.toggle("active", active);
      button.setAttribute("aria-selected", String(active));
    });
    const { path } = parseRoute();
    const raceName = document.querySelector(".detail-hero h1")?.textContent || "";
    const session = { id: sessionId, session_type: Object.keys(sessionLabels).find((type) => sessionLabels[type] === sessionButton.textContent) || sessionId };
    loadSessionResults(session, { name: raceName }, path.split("/").at(-1));
    return;
  }

  const retryButton = event.target.closest("[data-retry]");
  if (retryButton) {
    location.hash = retryButton.dataset.retry;
    if (location.hash === retryButton.dataset.retry) route();
  }
});

app.addEventListener("error", (event) => {
  const img = event.target;
  if (img instanceof HTMLImageElement && img.hasAttribute("data-driver-avatar")) {
    img.parentElement.innerHTML = driverFallbackSvg;
  }
  if (img instanceof HTMLImageElement && img.hasAttribute("data-team-avatar")) {
    img.parentElement.innerHTML = teamFallbackSvg;
  }
}, true);

window.addEventListener("hashchange", route);
if (!location.hash) location.hash = "#/";
else route();
