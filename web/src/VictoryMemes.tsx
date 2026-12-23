import { PERSISTENT_FINALE, PIXEL_STICKERS } from "./fx/vfxAssets";

export function VictoryMemes(props: { reduced: boolean }) {
  if (props.reduced) return null;
  const mobile = typeof window !== "undefined" && window.innerWidth < 700;
  const items = mobile ? PERSISTENT_FINALE.slice(0, 4) : PERSISTENT_FINALE;
  return (
    <div className="victory-memes" aria-hidden="true">
      {items.map((src, index) => (
        <img
          key={src}
          src={src}
          alt=""
          className={`victory-memes__gif victory-memes__gif--${index + 1}${PIXEL_STICKERS.has(src) ? " is-pixel" : ""}`}
        />
      ))}
    </div>
  );
}
