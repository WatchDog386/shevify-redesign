import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const OUT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "..", "public", "goods");
const BRAND_RED = "#f0514e";

const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));

const hexToRgb = (hex) => {
  const value = hex.replace("#", "");
  const full =
    value.length === 3
      ? value
          .split("")
          .map((c) => c + c)
          .join("")
      : value;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
};

const rgbToHex = ({ r, g, b }) =>
  `#${[r, g, b].map((c) => clamp(c).toString(16).padStart(2, "0")).join("")}`;

/** Blend `hex` toward black (amount < 0) or white (amount > 0). */
const shade = (hex, amount) => {
  const { r, g, b } = hexToRgb(hex);
  const target = amount < 0 ? 0 : 255;
  const t = Math.abs(amount);
  return rgbToHex({
    r: r + (target - r) * t,
    g: g + (target - g) * t,
    b: b + (target - b) * t,
  });
};

/** Pick whichever of black/white text reads better on `hex`. */
const readableInk = (hex) => {
  const { r, g, b } = hexToRgb(hex);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? "#161616" : "#ffffff";
};

const COLORWAYS = {
  onyx: { label: "Onyx", hex: "#1c1c1e" },
  bone: { label: "Bone", hex: "#ece4d6" },
  ember: { label: "Ember", hex: BRAND_RED },
};

const wordmark = ({ x, y, size, ink, accent }) => `
    <text
      x="${x}"
      y="${y}"
      text-anchor="middle"
      font-family="Arial, Helvetica, sans-serif"
      font-size="${size}"
      font-weight="700"
      letter-spacing="${size * 0.01}"
      fill="${ink}"
    >shevi<tspan fill="${accent}">fy</tspan></text>`;

/* ------------------------------------------------------------------ hoodie */

const HOODIE_BODY = [
  "M400 140",
  "C345 140 305 178 300 232",
  "C250 240 208 262 190 306",
  "C168 356 150 470 132 700",
  "C128 736 152 762 188 766",
  "L196 700",
  "C210 560 224 470 244 410",
  "L252 872",
  "C252 890 266 900 284 900",
  "L516 900",
  "C534 900 548 890 548 872",
  "L556 410",
  "C576 470 590 560 604 700",
  "L612 766",
  "C648 762 672 736 668 700",
  "C650 470 632 356 610 306",
  "C592 262 550 240 500 232",
  "C495 178 455 140 400 140",
  "Z",
].join(" ");

const hoodieSvg = (hex) => {
  const ink = readableInk(hex);
  const dark = shade(hex, -0.3);
  const deep = shade(hex, -0.5);
  const cord = shade(hex, 0.42);
  const accent = "#22c55e";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000" role="img" aria-label="Shevify hoodie">
  <defs>
    <clipPath id="body"><path d="${HOODIE_BODY}" /></clipPath>
  </defs>
  <path d="${HOODIE_BODY}" fill="${hex}" />
  <g clip-path="url(#body)">
    <path d="M604 120 L820 120 L820 1010 L470 1010 Z" fill="#000000" opacity="0.09" />
    <path d="M176 320 L244 410 L196 700 L120 700 Z" fill="#000000" opacity="0.07" />
    <path d="M624 320 L556 410 L604 700 L680 700 Z" fill="#000000" opacity="0.07" />

    <rect x="248" y="852" width="304" height="52" rx="12" fill="${dark}" />

    <path d="M272 852 V726 a26 26 0 0 1 26 -26 h204 a26 26 0 0 1 26 26 V852 Z" fill="${dark}" opacity="0.5" />
    <path d="M272 726 a26 26 0 0 1 26 -26 h204 a26 26 0 0 1 26 26" fill="none" stroke="${shade(hex, -0.42)}" stroke-width="3" opacity="0.55" />

    <g transform="rotate(-4 166 726)">
      <rect x="126" y="682" width="82" height="94" rx="16" fill="${dark}" />
    </g>
    <g transform="rotate(4 634 726)">
      <rect x="592" y="682" width="82" height="94" rx="16" fill="${dark}" />
    </g>

    <path d="M400 140 C345 140 305 178 300 232 L500 232 C495 178 455 140 400 140 Z" fill="${deep}" opacity="0.45" />
    <ellipse cx="400" cy="248" rx="88" ry="46" fill="${deep}" />
    <ellipse cx="400" cy="240" rx="68" ry="30" fill="${shade(hex, -0.74)}" />

    <rect x="372" y="266" width="9" height="118" rx="4.5" fill="${cord}" />
    <rect x="419" y="266" width="9" height="118" rx="4.5" fill="${cord}" />
    <circle cx="376.5" cy="392" r="7" fill="${accent}" />
    <circle cx="423.5" cy="392" r="7" fill="${accent}" />
  </g>
  ${wordmark({ x: 400, y: 500, size: 50, ink, accent })}
  <path d="${HOODIE_BODY}" fill="none" stroke="${shade(hex, -0.45)}" stroke-width="3" opacity="0.45" />
</svg>
`;
};

/* -------------------------------------------------------------------- cape */

const CAPE_BODY = [
  "M400 182",
  "C358 182 330 212 326 252",
  "C266 260 210 284 178 326",
  "C138 384 120 474 106 592",
  "C90 718 68 832 58 894",
  "C54 930 76 954 112 952",
  "C282 960 518 960 688 952",
  "C724 954 746 930 742 894",
  "C732 832 710 718 694 592",
  "C680 474 662 384 622 326",
  "C590 284 534 260 474 252",
  "C470 212 442 182 400 182",
  "Z",
].join(" ");

const capeSvg = (hex) => {
  const ink = readableInk(hex);
  const dark = shade(hex, -0.3);
  const deep = shade(hex, -0.48);
  const accent = "#22c55e";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000" role="img" aria-label="Shevify cape">
  <defs>
    <clipPath id="cape"><path d="${CAPE_BODY}" /></clipPath>
  </defs>
  <path d="${CAPE_BODY}" fill="${hex}" />
  <g clip-path="url(#cape)">
    <path d="M566 120 L800 120 L800 1010 L446 1010 Z" fill="#000000" opacity="0.12" />
    <path d="M232 268 L318 268 L212 968 L98 968 Z" fill="#000000" opacity="0.13" />
    <path d="M482 268 L568 268 L702 968 L588 968 Z" fill="#000000" opacity="0.13" />
    <path d="M366 252 L412 252 L424 968 L352 968 Z" fill="#000000" opacity="0.09" />

    <path d="M400 182 C358 182 330 212 326 252 L474 252 C470 212 442 182 400 182 Z" fill="${deep}" />
    <path d="M400 214 C436 214 462 236 468 268 L332 268 C338 236 364 214 400 214 Z" fill="${dark}" />
    <path d="M332 268 C338 236 364 214 400 214 C436 214 462 236 468 268" fill="none" stroke="${shade(hex, -0.5)}" stroke-width="4" opacity="0.7" />

    <path d="M394 268 h12 l6 668 h-24 z" fill="${shade(hex, -0.55)}" opacity="0.75" />
    <circle cx="400" cy="306" r="15" fill="${accent}" />

    <path d="M104 890 C282 902 518 902 696 890 L704 970 L96 970 Z" fill="${dark}" opacity="0.85" />
  </g>
  ${wordmark({ x: 400, y: 500, size: 50, ink, accent })}
  <path d="${CAPE_BODY}" fill="none" stroke="${shade(hex, -0.45)}" stroke-width="3" opacity="0.45" />
</svg>
`;
};

/* ------------------------------------------------------------------ output */

const ART = {
  hoodie: hoodieSvg,
  cape: capeSvg,
};

mkdirSync(OUT_DIR, { recursive: true });

let count = 0;
for (const [kind, render] of Object.entries(ART)) {
  for (const [slug, colorway] of Object.entries(COLORWAYS)) {
    const file = resolve(OUT_DIR, `${kind}-${slug}.svg`);
    writeFileSync(file, render(colorway.hex), "utf8");
    count += 1;
    console.log(`wrote ${kind}-${slug}.svg (${colorway.label} ${colorway.hex})`);
  }
}

console.log(`\n${count} files written to public/goods`);