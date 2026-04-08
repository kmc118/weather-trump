import { useEffect, useState } from "react";
import PlayingCard from "./components/PlayingCard";
import WeatherIcon from "./components/WeatherIcon";
import {
  buildDailyView,
  buildDrawResult,
  buildHourlyView,
  fetchForecast
} from "./lib/weather";
import { loadCollection, saveCardToCollection } from "./lib/storage";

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

function DetailSection({ title, caption, children }) {
  return (
    <section className="detail-panel">
      <div className="section-heading">
        <h3>{title}</h3>
        <p>{caption}</p>
      </div>
      {children}
    </section>
  );
}

function EmptyState({ title, body }) {
  return (
    <div className="empty-state">
      <h3>{title}</h3>
      <p>{body}</p>
    </div>
  );
}

export default function App() {
  const [collection, setCollection] = useState(() => loadCollection());
  const [location, setLocation] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [drawnCard, setDrawnCard] = useState(null);
  const [detailMode, setDetailMode] = useState("");

  async function refreshForecast() {
    setIsLoading(true);
    setError("");

    try {
      const nextLocation = await getCurrentLocation();
      const nextForecast = await fetchForecast(nextLocation.latitude, nextLocation.longitude);
      setLocation(nextLocation);
      setForecast(nextForecast);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    refreshForecast();
  }, []);

  function drawCard(kind) {
    if (!forecast || !location) {
      return;
    }

    const card = buildDrawResult(kind, forecast, location);
    setDrawnCard(card);
    setDetailMode("");
    setCollection(saveCardToCollection(card));
  }

  const hourlyItems = forecast ? buildHourlyView(forecast) : [];
  const dailyItems = forecast ? buildDailyView(forecast) : [];

  return (
    <main className="app-shell">
      <section className="hero">
        <div>
          <p className="eyebrow">Android Weather Card App</p>
          <h1>Weather Trump</h1>
          <p className="hero-copy">
            現在地の天気を、カードを引く体験で楽しめるお天気アプリです。
          </p>
        </div>
        <button type="button" className="secondary-button" onClick={refreshForecast}>
          天気を更新
        </button>
      </section>

      <section className="status-bar">
        <div>
          <span className="status-label">現在地</span>
          <strong>{location ? `${location.latitude.toFixed(3)}, ${location.longitude.toFixed(3)}` : "取得中"}</strong>
        </div>
        <div>
          <span className="status-label">保存方式</span>
          <strong>localStorage</strong>
        </div>
        <div>
          <span className="status-label">カード枚数</span>
          <strong>{collection.length}枚</strong>
        </div>
      </section>

      {error ? (
        <section className="banner error-banner">
          <p>{error}</p>
          <button type="button" className="secondary-button" onClick={refreshForecast}>
            再取得
          </button>
        </section>
      ) : null}

      <section className="home-grid">
        <article className="action-card">
          <div>
            <p className="card-tag">Daysカード</p>
            <h2>引いた時刻から1時間</h2>
            <p>カードを引くと、現在から1時間の天気がトランプカードで現れます。</p>
          </div>
          <button
            type="button"
            className="primary-button"
            onClick={() => drawCard("days")}
            disabled={!forecast || isLoading}
          >
            Daysカードを引く
          </button>
        </article>

        <article className="action-card alt">
          <div>
            <p className="card-tag">Weekカード</p>
            <h2>引いた日の天気</h2>
            <p>カードを引くと、当日の天気をランダムなスートの1枚として表示します。</p>
          </div>
          <button
            type="button"
            className="primary-button"
            onClick={() => drawCard("week")}
            disabled={!forecast || isLoading}
          >
            Weekカードを引く
          </button>
        </article>
      </section>

      <section className="result-layout">
        <div className="result-column">
          <div className="section-heading">
            <h2>引いたカード</h2>
            <p>カードをタップすると詳細天気を開きます。</p>
          </div>
          {drawnCard ? (
            <div className="drawn-card-stack">
              <PlayingCard
                card={drawnCard}
                interactive
                onClick={() => setDetailMode(drawnCard.kind === "days" ? "hourly" : "daily")}
              />
              <div className="draw-summary">
                <h3>{drawnCard.title}</h3>
                <p>{drawnCard.summary}</p>
                <span>{drawnCard.targetLabel}</span>
              </div>
            </div>
          ) : (
            <EmptyState
              title="まだカードが引かれていません"
              body="DaysカードまたはWeekカードをタップして、最初の1枚を引いてみてください。"
            />
          )}
        </div>

        <div className="detail-column">
          {detailMode === "hourly" ? (
            <DetailSection
              title="24時間天気"
              caption="Daysカードから開かれる、現在時刻以降24時間の天気です。"
            >
              <div className="forecast-list">
                {hourlyItems.map((item) => (
                  <article className="forecast-item" key={item.time}>
                    <div className="forecast-main">
                      <WeatherIcon type={item.icon} className="inline-weather-icon" />
                      <div>
                        <strong>
                          {new Date(item.time).toLocaleTimeString("ja-JP", {
                            hour: "numeric",
                            minute: "2-digit"
                          })}
                        </strong>
                        <p>{item.label}</p>
                      </div>
                    </div>
                    <div className="forecast-metrics">
                      <span>{Math.round(item.temperature)}°C</span>
                      <span>降水 {item.precipitationProbability}%</span>
                      <span>風速 {Math.round(item.windSpeed)}km/h</span>
                    </div>
                  </article>
                ))}
              </div>
            </DetailSection>
          ) : null}

          {detailMode === "daily" ? (
            <DetailSection
              title="2週間天気"
              caption="Weekカードから開かれる、当日を含む14日分の天気です。"
            >
              <div className="forecast-list">
                {dailyItems.map((item) => (
                  <article className="forecast-item" key={item.time}>
                    <div className="forecast-main">
                      <WeatherIcon type={item.icon} className="inline-weather-icon" />
                      <div>
                        <strong>
                          {new Date(item.time).toLocaleDateString("ja-JP", {
                            month: "numeric",
                            day: "numeric",
                            weekday: "short"
                          })}
                        </strong>
                        <p>{item.label}</p>
                      </div>
                    </div>
                    <div className="forecast-metrics">
                      <span>最高 {Math.round(item.maxTemp)}°C</span>
                      <span>最低 {Math.round(item.minTemp)}°C</span>
                      <span>降水 {item.precipitationProbability}%</span>
                    </div>
                  </article>
                ))}
              </div>
            </DetailSection>
          ) : null}

          {!detailMode ? (
            <EmptyState
              title="詳細天気はここに表示されます"
              body="引いたカードをタップすると、Daysカードは24時間、Weekカードは2週間の天気を表示します。"
            />
          ) : null}
        </div>
      </section>

      <section className="collection-section">
        <div className="section-heading">
          <h2>コレクション</h2>
          <p>引いたカードは localStorage に保存され、次回起動時も表示されます。</p>
        </div>
        {collection.length ? (
          <div className="collection-grid">
            {collection.map((item) => (
              <PlayingCard key={item.id} card={item} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="コレクションはまだ空です"
            body="カードを引くとここに保存され、あとから見返せるようになります。"
          />
        )}
      </section>
    </main>
  );
}
