import {
  loadCollection,
  saveCardToCollection
} from "./lib/storage.js";
import {
  buildDailyView,
  buildDrawResult,
  buildHourlyView,
  fetchForecast,
  fetchPlaceName
} from "./lib/weather.js";

const root = document.getElementById("root");

const SUIT_CONFIG = {
  heart: { label: "♥", name: "HEART", color: "#9d2339" },
  diamond: { label: "♦", name: "DIAMOND", color: "#b86a2f" },
  spade: { label: "♠", name: "SPADE", color: "#1f2742" },
  club: { label: "♣", name: "CLUB", color: "#315443" },
  star: { label: "★", name: "STAR", color: "#8d6c2b" },
  flower: { label: "✿", name: "FLOWER", color: "#95607f" },
  tree: { label: "❦", name: "TREE", color: "#44614b" }
};

const DRAW_OVERLAY_DELAY = 180;
const DRAW_ANIMATION_RESET = 900;

const state = {
  collection: loadCollection(),
  location: null,
  locationLabel: "現在地を取得中",
  forecast: null,
  isLoading: true,
  error: "",
  drawnCard: null,
  detailMode: "",
  overlayOpen: false,
  drawingKind: ""
};

function getCurrentLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("この端末では位置情報が利用できません。"));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        resolve({
          latitude: coords.latitude,
          longitude: coords.longitude
        });
      },
      () => reject(new Error("位置情報の取得が許可されていません。")),
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 5 * 60 * 1000
      }
    );
  });
}

function weatherIconSvg(type, className = "") {
  const icons = {
    sun: `
      <circle cx="50" cy="50" r="16"></circle>
      <path d="M50 14v10M50 76v10M14 50h10M76 50h10M24.5 24.5l7 7M68.5 68.5l7 7M24.5 75.5l7-7M68.5 31.5l7-7"></path>
    `,
    "partly-cloudy": `
      <circle cx="38" cy="35" r="12"></circle>
      <path d="M38 15v6M38 49v6M18 35h6M52 35h6M24 21l4 4M48 45l4 4"></path>
      <path d="M34 67c-8 0-14-5-14-12 0-7 6-13 14-13 2 0 4 0 6 1 2-6 8-10 15-10 9 0 17 7 17 16v1c5 1 8 5 8 10 0 6-5 11-12 11H34Z"></path>
    `,
    moon: `
      <path d="M61 16c-13 2-24 14-24 28 0 16 13 29 29 29 8 0 15-3 20-8-3 11-15 19-28 19-17 0-31-14-31-31 0-18 15-33 34-33Z"></path>
      <circle cx="69" cy="27" r="2"></circle>
      <circle cx="79" cy="38" r="1.7"></circle>
    `,
    "moon-cloud": `
      <path d="M59 16c-11 2-21 13-21 26 0 15 12 27 27 27 7 0 13-2 18-6-3 10-14 17-26 17-16 0-29-13-29-29 0-17 14-31 31-31Z"></path>
      <path d="M32 71c-8 0-14-5-14-12 0-7 6-13 14-13 2 0 4 0 6 1 2-6 8-10 15-10 9 0 17 7 17 16v1c5 1 8 5 8 10 0 6-5 11-12 11H32Z"></path>
      <circle cx="73" cy="26" r="1.8"></circle>
    `,
    cloud: `<path d="M29 69c-9 0-16-6-16-14 0-8 7-14 16-14 2 0 4 0 6 1 2-8 10-13 19-13 11 0 20 8 20 19v1c6 1 11 6 11 12 0 7-6 13-14 13H29Z"></path>`,
    mist: `
      <path d="M22 38h56"></path>
      <path d="M16 50h48"></path>
      <path d="M28 62h50"></path>
    `,
    drizzle: `
      <path d="M29 52c-9 0-16-6-16-14 0-8 7-14 16-14 2 0 4 0 6 1 2-8 10-13 19-13 11 0 20 8 20 19v1c6 1 11 6 11 12 0 7-6 13-14 13H29Z"></path>
      <path d="M34 66l-4 10M50 66l-4 10M66 66l-4 10"></path>
    `,
    rain: `
      <path d="M29 52c-9 0-16-6-16-14 0-8 7-14 16-14 2 0 4 0 6 1 2-8 10-13 19-13 11 0 20 8 20 19v1c6 1 11 6 11 12 0 7-6 13-14 13H29Z"></path>
      <path d="M32 67l-5 14M48 67l-5 14M64 67l-5 14"></path>
    `,
    snow: `
      <path d="M29 49c-9 0-16-6-16-14 0-8 7-14 16-14 2 0 4 0 6 1 2-8 10-13 19-13 11 0 20 8 20 19v1c6 1 11 6 11 12 0 7-6 13-14 13H29Z"></path>
      <path d="M34 70h0M50 70h0M66 70h0"></path>
      <path d="M34 65v10M29 70h10M31 67l6 6M37 67l-6 6"></path>
      <path d="M50 65v10M45 70h10M47 67l6 6M53 67l-6 6"></path>
      <path d="M66 65v10M61 70h10M63 67l6 6M69 67l-6 6"></path>
    `,
    thunder: `
      <path d="M29 49c-9 0-16-6-16-14 0-8 7-14 16-14 2 0 4 0 6 1 2-8 10-13 19-13 11 0 20 8 20 19v1c6 1 11 6 11 12 0 7-6 13-14 13H29Z"></path>
      <path d="M51 53 40 72h10l-5 15 17-23H52l7-11Z"></path>
    `,
    unknown: `
      <circle cx="50" cy="50" r="28"></circle>
      <path d="M43 40a8 8 0 1 1 11 8c-4 2-5 4-5 8"></path>
      <circle cx="50" cy="68" r="2"></circle>
    `
  };

  return `
    <svg class="${className}" viewBox="0 0 100 100" role="img" aria-label="weather icon" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
      ${icons[type] ?? icons.unknown}
    </svg>
  `;
}

function emptyState(title, body) {
  return `
    <div class="empty-state">
      <h3>${title}</h3>
      <p>${body}</p>
    </div>
  `;
}

function detailSection(title, caption, content) {
  return `
    <section class="detail-panel">
      <div class="section-heading">
        <h3>${title}</h3>
        <p>${caption}</p>
      </div>
      ${content}
    </section>
  `;
}

function formatTime(date) {
  return date.toLocaleTimeString("ja-JP", {
    hour: "numeric",
    minute: "2-digit"
  });
}

function formatDateTime(date) {
  return date.toLocaleDateString("ja-JP", {
    month: "numeric",
    day: "numeric"
  }) + ` ${formatTime(date)}`;
}

function getCollectionNote() {
  if (!state.collection.length) {
    return "Weekカードのみ、1日1枚コレクションされます";
  }

  const latestWeekCard = state.collection.find((item) => item.kind === "week");
  if (!latestWeekCard) {
    return "Weekカードのみ、1日1枚コレクションされます";
  }

  return `最新追加: ${formatDateTime(new Date(latestWeekCard.createdAt))}`;
}

function renderStatusCard(label, value, note) {
  return `
    <div class="status-card">
      <span class="status-label">${label}</span>
      <strong>${value}</strong>
      <small>${note}</small>
    </div>
  `;
}

function renderPlayingCard(card, options = {}) {
  const { interactive = false, extraClass = "", action = "" } = options;
  const suit = SUIT_CONFIG[card.suit] ?? SUIT_CONFIG.spade;
  const tag = interactive ? "button" : "div";
  const actionAttr = action ? `data-action="${action}"` : "";
  const interactiveAttrs = interactive ? `type="button" ${actionAttr}` : "";
  const ornament = suit.name === "STAR" ? "★" : suit.name === "FLOWER" ? "✿" : suit.name === "TREE" ? "❦" : "❖";
  const rareClass =
    card.suit === "star" || card.suit === "flower" || card.suit === "tree" ? " is-rare" : "";

  return `
    <${tag}
      class="playing-card${interactive ? " is-interactive" : ""}${rareClass}${extraClass ? ` ${extraClass}` : ""}"
      style="--accent:${suit.color}"
      ${interactiveAttrs}
    >
      <span class="corner corner-top">
        <strong>${suit.label}</strong>
        <small>${card.kind === "days" ? "D" : "W"}</small>
      </span>
      <span class="card-content">
        <span class="card-kicker">${suit.name}</span>
        <span class="card-ornament card-ornament-top">${ornament}</span>
        ${weatherIconSvg(card.weatherIcon, "card-weather-icon")}
        <span class="card-title">${card.headline ?? card.weatherLabel}</span>
        <span class="card-meta">${card.targetLabel}</span>
        <span class="card-ornament card-ornament-bottom">${ornament}</span>
      </span>
      <span class="corner corner-bottom">
        <strong>${suit.label}</strong>
        <small>${card.kind === "days" ? "D" : "W"}</small>
      </span>
    </${tag}>
  `;
}

function renderHourlyList() {
  if (!state.forecast) {
    return "";
  }

  const items = buildHourlyView(state.forecast);
  return `
    <div class="forecast-list">
      ${items
        .map(
          (item) => `
            <article class="forecast-item">
              <div class="forecast-main">
                ${weatherIconSvg(item.icon, "inline-weather-icon")}
                <div>
                  <strong>${new Date(item.time).toLocaleTimeString("ja-JP", {
                    hour: "numeric",
                    minute: "2-digit"
                  })}</strong>
                  <p>${item.label}</p>
                </div>
              </div>
              <div class="forecast-metrics">
                <span>${Math.round(item.temperature)}°C</span>
                <span>降水 ${item.precipitationProbability}%</span>
                <span>風速 ${Math.round(item.windSpeed)}km/h</span>
              </div>
            </article>
          `
        )
        .join("")}
    </div>
  `;
}

function renderDailyList() {
  if (!state.forecast) {
    return "";
  }

  const items = buildDailyView(state.forecast);
  return `
    <div class="forecast-list">
      ${items
        .map(
          (item) => `
            <article class="forecast-item">
              <div class="forecast-main">
                ${weatherIconSvg(item.icon, "inline-weather-icon")}
                <div>
                  <strong>${new Date(item.time).toLocaleDateString("ja-JP", {
                    month: "numeric",
                    day: "numeric",
                    weekday: "short"
                  })}</strong>
                  <p>${item.label}</p>
                </div>
              </div>
              <div class="forecast-metrics">
                <span>最高 ${Math.round(item.maxTemp)}°C</span>
                <span>最低 ${Math.round(item.minTemp)}°C</span>
                <span>降水 ${item.precipitationProbability}%</span>
              </div>
            </article>
          `
        )
        .join("")}
    </div>
  `;
}

function renderDetailContent() {
  if (state.detailMode === "hourly") {
    return detailSection(
      "24時間天気",
      "Daysカードのあとに確認できる、現在時刻以降24時間の天気です。",
      renderHourlyList()
    );
  }

  if (state.detailMode === "daily") {
    return detailSection(
      "2週間天気",
      "Weekカードのあとに確認できる、当日を含む14日分の天気です。",
      renderDailyList()
    );
  }

  return emptyState(
    "詳細天気はここに表示されます",
    "ホームに戻ったあと、引いたカードをタップすると Daysカードは24時間、Weekカードは2週間の天気を表示します。"
  );
}

function renderDrawnCardPanel() {
  if (!state.drawnCard) {
    return emptyState(
      "まだカードが引かれていません",
      "DaysカードまたはWeekカードを引くと、ここに最新のカードが表示されます。"
    );
  }

  return `
    <div class="drawn-card-stack">
      ${renderPlayingCard(state.drawnCard, {
        interactive: true,
        action: "open-detail"
      })}
      <div class="draw-summary">
        <div>
          <p class="summary-kicker">${state.drawnCard.title}</p>
          <h3>${state.drawnCard.weatherLabel}</h3>
          <p>${state.drawnCard.summary}</p>
        </div>
        <button type="button" class="ghost-button" data-action="open-detail">
          詳細をみる
        </button>
      </div>
    </div>
  `;
}

function renderOverlay() {
  if (!state.overlayOpen || !state.drawnCard) {
    return "";
  }

  return `
    <div class="fullscreen-card-overlay" data-action="close-overlay">
      <button type="button" class="fullscreen-card-shell" data-action="close-overlay">
        ${renderPlayingCard(state.drawnCard, {
          extraClass: "is-fullscreen"
        })}
        <span class="fullscreen-hint">カードをタップしてホームへ戻る</span>
      </button>
    </div>
  `;
}

function renderCollection() {
  if (!state.collection.length) {
    return emptyState(
      "コレクションはまだ空です",
      "引いたカードは localStorage に保存され、あとから見返せるようになります。"
    );
  }

  return `
    <div class="collection-grid">
      ${state.collection.map((item) => renderPlayingCard(item, { extraClass: "is-compact" })).join("")}
    </div>
  `;
}

function render() {
  const insecureContext =
    window.location.protocol === "file:" ||
    (!window.isSecureContext && window.location.hostname !== "localhost");

  root.innerHTML = `
    <main class="app-shell">
      <section class="hero">
        <div class="hero-copy-block">
          <p class="eyebrow">Elegant Weather Card Experience</p>
          <h1>Weather Trump</h1>
        </div>
        <button type="button" class="secondary-button" data-action="refresh">
          ${state.isLoading ? "更新中..." : "天気を更新"}
        </button>
      </section>

      <section class="status-bar">
        ${renderStatusCard("現在地", state.locationLabel, "都道府県・市区町村を表示")}
        ${renderStatusCard("Daysカード", "制限なし", "何度でもカードを引けます")}
        ${renderStatusCard("コレクション", `${state.collection.length}枚`, getCollectionNote())}
      </section>

      ${
        insecureContext
          ? `
            <section class="banner warning-banner">
              <p>位置情報を利用するため、ブラウザでは http://localhost または HTTPS で開いてください。</p>
            </section>
          `
          : ""
      }

      ${
        state.error
          ? `
            <section class="banner error-banner">
              <p>${state.error}</p>
              <button type="button" class="secondary-button" data-action="refresh">再取得</button>
            </section>
          `
          : ""
      }

      <section class="home-grid">
        <article class="action-card${state.drawingKind === "days" ? " is-drawing" : ""}">
          <div class="deck-visual" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
          </div>
          <div>
            <p class="card-tag">Daysカード</p>
            <h2>引いた時刻から1時間</h2>
            <p>カードの中央には、その時間帯の天気を表すロゴが描かれます。</p>
          </div>
          <div class="action-footer">
            <button
              type="button"
              class="primary-button"
              data-action="draw-days"
              ${!state.forecast || state.isLoading || state.drawingKind ? "disabled" : ""}
            >
              Daysカードを引く
            </button>
            <small>回数制限なく、いつでも引けます。</small>
          </div>
        </article>

        <article class="action-card alt${state.drawingKind === "week" ? " is-drawing" : ""}">
          <div class="deck-visual" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
          </div>
          <div>
            <p class="card-tag">Weekカード</p>
            <h2>引いた日の天気</h2>
            <p>カードの中央には、その日の天気を表すロゴが描かれます。</p>
          </div>
          <div class="action-footer">
            <button
              type="button"
              class="primary-button"
              data-action="draw-week"
              ${!state.forecast || state.isLoading || state.drawingKind ? "disabled" : ""}
            >
              Weekカードを引く
            </button>
            <small>引く回数は無制限です。コレクション追加は1日1枚、Weekカードのみです。</small>
          </div>
        </article>
      </section>

      <section class="result-layout">
        <div class="result-column">
          <div class="section-heading">
            <h2>最新のカード</h2>
            <p>全画面表示のあと、ホームに戻ってからカードをタップすると詳細天気を確認できます。</p>
          </div>
          ${renderDrawnCardPanel()}
        </div>

        <div class="detail-column">
          ${renderDetailContent()}
        </div>
      </section>

      <section class="collection-section">
        <div class="section-heading">
          <h2>コレクション</h2>
          <p>Weekカードだけが対象です。同じ日に何度引いても、コレクションに追加されるのは1枚だけです。</p>
        </div>
        ${renderCollection()}
      </section>

      <footer class="credits">
        <span>Weather data by Open-Meteo</span>
        <span>Location label by OpenStreetMap Nominatim</span>
      </footer>
    </main>
    ${renderOverlay()}
  `;
}

async function refreshForecast() {
  state.isLoading = true;
  state.error = "";
  state.locationLabel = "現在地を取得中";
  render();

  try {
    const nextLocation = await getCurrentLocation();
    state.location = nextLocation;

    const [forecastResult, placeResult] = await Promise.allSettled([
      fetchForecast(nextLocation.latitude, nextLocation.longitude),
      fetchPlaceName(nextLocation.latitude, nextLocation.longitude)
    ]);

    if (forecastResult.status !== "fulfilled") {
      throw forecastResult.reason;
    }

    state.forecast = forecastResult.value;
    state.locationLabel =
      placeResult.status === "fulfilled" && placeResult.value
        ? placeResult.value
        : `${nextLocation.latitude.toFixed(3)}, ${nextLocation.longitude.toFixed(3)}`;
  } catch (error) {
    state.error = error.message;
    state.locationLabel = "取得できませんでした";
  } finally {
    state.isLoading = false;
    render();
  }
}

function drawCard(kind) {
  if (!state.forecast || !state.location || state.drawingKind || state.overlayOpen) {
    render();
    return;
  }

  state.drawingKind = kind;
  render();

  window.setTimeout(() => {
    const card = buildDrawResult(kind, state.forecast, state.location);
    state.drawnCard = card;
    state.detailMode = "";
    state.collection = saveCardToCollection(card);
    state.overlayOpen = true;
    render();
  }, DRAW_OVERLAY_DELAY);

  window.setTimeout(() => {
    state.drawingKind = "";
    render();
  }, DRAW_ANIMATION_RESET);
}

function closeOverlay() {
  state.overlayOpen = false;
  render();
}

root.addEventListener("click", (event) => {
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (!action) {
    return;
  }

  if (action === "refresh") {
    refreshForecast();
    return;
  }

  if (action === "draw-days") {
    drawCard("days");
    return;
  }

  if (action === "draw-week") {
    drawCard("week");
    return;
  }

  if (action === "open-detail" && state.drawnCard) {
    state.detailMode = state.drawnCard.kind === "days" ? "hourly" : "daily";
    render();
    return;
  }

  if (action === "close-overlay") {
    closeOverlay();
  }
});

render();
refreshForecast();
window.setInterval(render, 30000);
