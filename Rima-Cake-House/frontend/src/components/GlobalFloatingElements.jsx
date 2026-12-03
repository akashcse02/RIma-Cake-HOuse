import { useLocation } from "react-router-dom";
import { useStorefrontSettings } from "../context/StorefrontSettingsContext.jsx";

const pageDecor = [
  { match: "/finder", items: ["🧁", "🍓", "✨"] },
  { match: "/customize", items: ["🎂", "🍰", "🌸"] },
  { match: "/gift", items: ["🎁", "💝", "✨"] },
  { match: "/festivals", items: ["🎊", "🌼", "⭐"] },
  { match: "/shop", items: ["🍓", "🧁", "🍫"] },
  { match: "/cart", items: ["🛍️", "🍰", "💖"] },
  { match: "/checkout", items: ["🎀", "🍒", "⭐"] },
  { match: "/admin", items: ["👩‍🍳", "📦", "✨"] }
];

export default function GlobalFloatingElements() {
  const { pathname } = useLocation();
  const { settings } = useStorefrontSettings();
  const appearance = settings.appearance || {};
  const current = pageDecor.find(item => pathname.startsWith(item.match));
  const stickers = current?.items || ["🧁", "🍓", "✨"];
  const disabled = appearance.floatingStickers === false;
  const ambientDisabled = appearance.ambientMotion === false;

  return <div className={`global-floating-elements${ambientDisabled ? " ambient-paused" : ""}${disabled ? " stickers-hidden" : ""}`} aria-hidden="true">
    {!ambientDisabled && <><span className="ambient-blob ambient-blob-one" /><span className="ambient-blob ambient-blob-two" /></>}
    {!disabled && stickers.map((sticker, index) => <span key={`${pathname}-${index}`} className={`clay-sticker clay-sticker-${index + 1}`}>{sticker}</span>)}
  </div>;
}
