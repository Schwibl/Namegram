import type { LetterTile } from "./types";

export function LetterRack(props: {
  tiles: LetterTile[];
  title: string;
  empty: string;
  leftLabel: string;
  used: number;
  total: number;
  heat: string;
}) {
  const ratio = props.total === 0 ? 0 : props.used / props.total;
  return (
    <section className="rack-wrap" data-heat={props.heat} aria-label={props.title}>
      <div className="rack-head">
        <span className="section-label">{props.title}</span>
        <div className="rack-stats">
          <span>{props.leftLabel}</span>
          <div className="progress-track" aria-hidden="true">
            <div className="progress-fill" style={{ transform: `scaleX(${ratio})` }} />
          </div>
        </div>
      </div>
      {props.tiles.length === 0 ? (
        <p className="rack-empty">{props.empty}</p>
      ) : (
        <div className="rack-tiles">
          {props.tiles.map((tile) => (
            <div
              key={tile.letter}
              className={`tile ${tile.left === 0 ? "is-spent" : ""}`}
              data-letter={tile.letter}
            >
              {tile.letter.toUpperCase()}
              {tile.total > 1 && <span className="tile__count">{tile.left}</span>}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
