import WeatherIcon from "./WeatherIcon";

const SUIT_CONFIG = {
  heart: { label: "♥", name: "HEART", color: "#c42547" },
  diamond: { label: "♦", name: "DIAMOND", color: "#d56522" },
  spade: { label: "♠", name: "SPADE", color: "#1d2743" },
  club: { label: "♣", name: "CLUB", color: "#23543d" }
};

export default function PlayingCard({ card, interactive = false, onClick }) {
  const suit = SUIT_CONFIG[card.suit];
  const Tag = interactive ? "button" : "div";
  const interactiveProps = interactive
    ? {
        type: "button",
        onClick
      }
    : {};

  return (
    <Tag
      className={`playing-card${interactive ? " is-interactive" : ""}`}
      style={{ "--accent": suit.color }}
      {...interactiveProps}
    >
      <span className="corner corner-top">
        <strong>{suit.label}</strong>
        <small>{card.kind === "days" ? "D" : "W"}</small>
      </span>
      <span className="card-content">
        <span className="card-kicker">{suit.name}</span>
        <WeatherIcon type={card.weatherIcon} className="card-weather-icon" />
        <span className="card-title">{card.headline ?? card.weatherLabel}</span>
        <span className="card-meta">{card.targetLabel}</span>
      </span>
      <span className="corner corner-bottom">
        <strong>{suit.label}</strong>
        <small>{card.kind === "days" ? "D" : "W"}</small>
      </span>
    </Tag>
  );
}
