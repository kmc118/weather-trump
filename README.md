# Weather Trump

現在地の天気を、トランプカードを引く体験で楽しめるブラウザ対応アプリです。  
`Daysカード` と `Weekカード` を引くと、ランダムなスートに実際の天気ロゴを載せたカードが全画面で現れ、ホームへ戻ったあとに詳細画面として 24 時間または 2 週間の予報を確認できます。

## 実装内容

- ホーム画面に `Daysカード` / `Weekカード` を表示
- `Daysカード` / `Weekカード` はどちらも回数制限なく引ける
- `Daysカード` 抽選後に 1 時間の天気カードを全画面表示
- `Weekカード` 抽選後に 当日の天気カードを全画面表示
- 全画面カードを閉じたあと、ホーム上のカードから 24 時間 / 2 週間の天気を表示
- カードのスートはランダム、中央の絵柄は天気ロゴ
- アプリ上部に都道府県・市区町村を表示
- コレクションは `Weekカード` のみを対象に、1日1枚だけ `localStorage` に保存
- Android 化しやすいよう Capacitor 設定を同梱

## ブラウザで使う

ブラウザでは `file:///.../index.html` を直接開くのではなく、ローカルサーバー経由で開いてください。  
位置情報 API は通常 `http://localhost` または HTTPS でのみ安定して動作します。

この環境なら Python が使えるので、プロジェクト直下で以下を実行するとブラウザ確認できます。

```bash
python3 -m http.server 8000
```

その後、ブラウザで [http://localhost:8000](http://localhost:8000) を開いてください。

## 技術構成

- ネイティブ ES Modules
- HTML / CSS / JavaScript
- Capacitor
- `localStorage`
- Open-Meteo Forecast API
- OpenStreetMap Nominatim Reverse Geocoding

補足:
- 天気 API は現時点で Open-Meteo を実装しています。座標ベースで現在地の予報を取得でき、`forecast_days=14` と `hourly` / `daily` の取得に対応しています。詳細は [Open-Meteo 公式ドキュメント](https://open-meteo.com/en/docs) を参照してください。
- 現在地ラベルは OpenStreetMap Nominatim の reverse API で都道府県・市区町村へ変換しています。
- 将来的に気象庁系データへ切り替える場合は [`src/lib/weather.js`](/Users/shogo/Documents/New project/src/lib/weather.js) を差し替える構成です。

## セットアップ

Node.js と npm がある場合は、将来的な Android 向けビルドや拡張のために Vite / Capacitor 構成も利用できます。

```bash
npm install
npm run dev
```

## Android 化

```bash
npm run build
npm run cap:sync
npm run cap:android
```

Android Studio 側でビルド・実機確認を行ってください。

## ファイル構成

- [`src/main.js`](/Users/shogo/Documents/New project/src/main.js): ブラウザ版の画面全体と状態管理
- [`src/lib/weather.js`](/Users/shogo/Documents/New project/src/lib/weather.js): 天気取得と表示用データ整形
- [`src/lib/storage.js`](/Users/shogo/Documents/New project/src/lib/storage.js): `localStorage` 保存と Weekカードのコレクション制御
- [`src/components/PlayingCard.jsx`](/Users/shogo/Documents/New project/src/components/PlayingCard.jsx): トランプカード UI
- [`src/components/WeatherIcon.jsx`](/Users/shogo/Documents/New project/src/components/WeatherIcon.jsx): 天気ロゴ SVG

## 現時点の制約

- この環境では Node.js / npm が入っていないため、Vite / Capacitor のビルド検証は未実施です。
- 一方で、ブラウザ版はビルド不要で動く構成にしてあります。
- `Daysカード` の「引いた時刻からちょうど1時間」は UI 上は正確に表示していますが、天気データ自体は API の現在値と時間単位の予報を元に近似しています。
