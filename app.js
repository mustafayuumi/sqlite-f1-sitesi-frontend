const API_BASE = "http://127.0.0.1:5000/api/v1";
const SEASON = 2026;
const app = document.querySelector("#app");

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
    ? `2026 sezon takvimi API'de bulunamadı. Backend'in 2026 sezonunu desteklediğini kontrol edin. <code>${escapeHtml(error.message)}</code>`
    : escapeHtml(error.message);

  app.innerHTML = `
    <section class="error-state" role="alert">
      <span class="empty-mark">!</span>
      <h2>${isSeasonNotFound ? "2026 takvim verisi bulunamadı" : "Veriler yüklenemedi"}</h2>
      <p>${explanation}</p>
      <button class="retry-button" type="button" data-retry="${escapeHtml(retryRoute)}">Yeniden dene</button>
    </section>`;
}

async function request(path) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: { Accept: "application/json" },
    });
  } catch (error) {
    throw new Error(`API'ye bağlanılamadı (${API_BASE}). Backend'in çalıştığını ve CORS ayarlarını kontrol edin.`);
  }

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

function updateNavigation(route) {
  const driversPage = route.startsWith("/drivers");
  document.querySelectorAll("[data-nav]").forEach((link) => {
    const active = driversPage ? link.dataset.nav === "drivers" : link.dataset.nav === "calendar";
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

function parseRoute() {
  const [path = "/", query = ""] = location.hash.slice(1).split("?");
  return { path: path || "/", params: new URLSearchParams(query) };
}

function renderCalendar(races) {
  const cards = races.map((race) => `
    <a class="race-card" href="#/grand-prix/${encodeURIComponent(race.id)}">
      <div class="race-round"><strong>${String(race.round).padStart(2, "0")}</strong>ROUND</div>
      <div>
        <h2 class="race-name">${escapeHtml(race.name)}</h2>
        <p class="race-location">${escapeHtml([race.circuit_name, race.country].filter(Boolean).join(" · ") || "Konum açıklanmadı")}</p>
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
    ${races.length ? `<div class="race-list">${cards}</div>` : `<div class="empty-state"><span class="empty-mark">—</span><h2>Takvimde yarış bulunamadı</h2><p>Backend henüz ${SEASON} sezonu için Grand Prix kaydı sunmuyor.</p></div>`}`;
}

function resultTable(results) {
  if (!results.length) return `<div class="empty-state"><span class="empty-mark">—</span><h2>Sonuç henüz yok</h2><p>Bu seans için sonuç kaydı bulunmuyor.</p></div>`;
  const rows = results.map((result) => `
    <tr>
      <td class="position ${result.position <= 3 ? "top-three" : ""}">${String(result.position).padStart(2, "0")}</td>
      <td><a class="driver-link" href="#/drivers/${encodeURIComponent(result.driver_id)}">${escapeHtml(result.driver_name)}</a><span class="driver-code">${escapeHtml(result.driver_code)}</span></td>
      <td class="team-label">${escapeHtml(result.team_name || "—")}</td>
      <td class="points">${escapeHtml(result.time || result.status || result.gap || "—")}</td>
      <td class="points">${escapeHtml(result.points ?? "—")}</td>
    </tr>`).join("");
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

function renderDrivers(drivers) {
  const cards = drivers.map((driver) => `
    <a class="driver-card" href="#/drivers/${encodeURIComponent(driver.id)}">
      <span class="driver-number">${escapeHtml(driver.driver_number ?? "—")}</span>
      <div class="driver-info"><h2>${escapeHtml(driver.name)}</h2><p>${escapeHtml(driver.nationality || driver.code)}</p></div>
      <span class="driver-card-arrow" aria-hidden="true">↗</span>
    </a>`).join("");
  app.innerHTML = `
    <section class="hero">
      <div><p class="eyebrow">Grid · ${SEASON}</p><h1>Pilotlar<span style="color:var(--red)">.</span></h1><p class="page-intro">Sezonun grid'ini tanı. Her pilotun takımını ve hafta sonu hafta sonu performansını incele.</p></div>
      <div class="hero-count"><strong>${String(drivers.length).padStart(2, "0")}</strong><span>pilot</span></div>
    </section>
    ${drivers.length ? `<div class="driver-grid">${cards}</div>` : `<div class="empty-state"><span class="empty-mark">—</span><h2>Pilot verisi bulunamadı</h2><p>Backend henüz ${SEASON} sezonu için pilot listesi sunmuyor.</p></div>`}`;
}

function renderDriverProfile(profile) {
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
  const races = [...grouped.values()].map((race) => `
    <article class="profile-race">
      <div class="profile-race-heading"><span class="profile-race-round">${String(race.round).padStart(2, "0")}</span><h3>${escapeHtml(race.name)}</h3></div>
      <div class="profile-results">${race.results.map((result) => `<div class="profile-result"><span>${escapeHtml(sessionLabels[result.session_type] || result.session_type)}</span><strong>P${escapeHtml(result.position)}</strong><em>${escapeHtml(result.team_name || "Takım —")}</em></div>`).join("")}</div>
    </article>`).join("");

  app.innerHTML = `
    <a class="back-link" href="#/drivers">← Pilotlara dön</a>
    <section class="profile-top">
      <span class="profile-number">${escapeHtml(driver.driver_number ?? "—")}</span>
      <div><p class="eyebrow">Pilot profili · ${SEASON}</p><h1>${escapeHtml(driver.name)}</h1><p>${escapeHtml([driver.code, driver.nationality].filter(Boolean).join(" · "))}</p></div>
      <div class="profile-team"><span>Sezon takımı</span><strong>${escapeHtml(latestTeam || "Veri bekleniyor")}</strong></div>
    </section>
    <div class="section-heading"><h2>Sezon sonuçları</h2><span class="section-meta">${results.length} SEANS</span></div>
    ${races || `<div class="empty-state"><span class="empty-mark">—</span><h2>Henüz sonuç kaydı yok</h2><p>Bu pilot için ${SEASON} sezonu antrenman, sıralama veya yarış sonucu bulunmuyor.</p></div>`}`;
}

async function route() {
  const { path, params } = parseRoute();
  updateNavigation(path);
  showLoading();

  try {
    if (path === "/") {
      renderCalendar(await request(`/seasons/${SEASON}/grand-prix`));
      return;
    }
    if (path === "/drivers") {
      renderDrivers(await request("/drivers"));
      return;
    }
    const grandPrixMatch = path.match(/^\/grand-prix\/([^/]+)$/);
    if (grandPrixMatch) {
      await renderGrandPrix(decodeURIComponent(grandPrixMatch[1]), params.get("session"));
      return;
    }
    const driverMatch = path.match(/^\/drivers\/([^/]+)$/);
    if (driverMatch) {
      const profile = await request(`/drivers/${encodeURIComponent(decodeURIComponent(driverMatch[1]))}`);
      renderDriverProfile(profile);
      return;
    }
    app.innerHTML = `<div class="empty-state"><span class="empty-mark">?</span><h2>Sayfa bulunamadı</h2><p>İstediğin sayfa mevcut değil.</p><a class="back-link" href="#/">Takvime dön</a></div>`;
  } catch (error) {
    showError(error, `#${path}${location.hash.includes("?") ? `?${location.hash.split("?")[1]}` : ""}`);
  }
}

app.addEventListener("click", (event) => {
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

window.addEventListener("hashchange", route);
if (!location.hash) location.hash = "#/";
else route();
