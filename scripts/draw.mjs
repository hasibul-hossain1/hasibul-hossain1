// Draws every picture in the profile README except the snake.
// Runs once a day from .github/workflows/readme-art.yml.
// Lettering: Shantell Sans and Hanken Grotesk (SIL OFL 1.1). Tool icons: skill-icons (MIT).
import { mkdir, readFile, writeFile } from "node:fs/promises";
import opentype from "opentype.js";

const LOGIN = process.env.GITHUB_REPOSITORY_OWNER ?? "hasibul-hossain1";
const BLUE = "#1a47c9", NAVY = "#12235a", YELLOW = "#ffd02e", CORAL = "#ff6b57", GREY = "#c5d0ee";

const r1 = (v) => +v.toFixed(1);
const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
const calm = "@media (prefers-reduced-motion:reduce){*{animation:none!important}}";

const loadFont = async (family, weight) => {
  const b = await readFile(`node_modules/@fontsource/${family}/files/${family}-latin-${weight}-normal.woff`);
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
};
const hand = await loadFont("shantell-sans", 700);
const note = await loadFont("shantell-sans", 600);
const bold = await loadFont("hanken-grotesk", 800);
const plain = await loadFont("hanken-grotesk", 500);

// Text is drawn as outlines, so GitHub never has to load a font. anchor: 0 start, 0.5 middle, 1 end.
const text = (font, str, size, x, y, fill, anchor = 0) =>
  `<path fill="${fill}" d="${font.getPath(str, x - anchor * font.getAdvanceWidth(str, size), y, size).toPathData(1)}"/>`;
const rect = (x, y, w, h, fill, r = 3) =>
  `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${fill}"/>`;
const save = (name, w, h, title, body, css = "") =>
  writeFile(`assets/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img"><title>${title}</title><style>${css}</style>${body}</svg>\n`);

// ---------- pencil: wobbly lines that come out the same on every run ----------
const smooth = (p) => p.slice(1).reduce((d, c, i) => {
  const a = p[Math.max(i - 1, 0)], b = p[i], e = p[Math.min(i + 2, p.length - 1)];
  return `${d}C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, ...c].map(r1).join(" ")}`;
}, `M${p[0].map(r1).join(" ")}`);

const pencil = (seed) => {
  const next = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
  const rnd = (a, b) => a + (b - a) * next();
  const line = (x1, y1, x2, y2, wobble = 1.2, over = 4) => {
    const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    const a = rnd(0, over), b = rnd(0, over), k = Math.max(2, Math.floor(len / 36));
    x1 -= ux * a; y1 -= uy * a; x2 += ux * b; y2 += uy * b;
    return smooth(times(k + 1, (i) => {
      const t = i / k, j = rnd(-wobble, wobble);
      return [x1 + (x2 - x1) * t - uy * j, y1 + (y2 - y1) * t + ux * j];
    }));
  };
  const box = (x, y, w, h, over = 4) =>
    [[x, y, x + w, y], [x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y]].map((s) => line(...s, 1.2, over));
  const ring = (cx, cy, rad) => {
    const a = rnd(0, 6);
    return smooth(times(11, (i) => [cx + (rad + rnd(-0.7, 0.7)) * Math.cos(a + i * 0.7), cy + (rad + rnd(-0.7, 0.7)) * Math.sin(a + i * 0.7)]));
  };
  const scribble = (x, y, w, amp = 3) => {
    const k = Math.floor(w / 5);
    return smooth(times(k + 1, (i) => [x + (i * w) / k, y + (i % 2 ? amp : -amp) * rnd(0.4, 1)]));
  };
  return { line, box, ring, scribble };
};

// ---------- header: a rough sketch turns into a working product ----------
const drawHeader = () => {
  const W = 846, H = 376, p = pencil(11);
  const [bx, by, bw, bh] = [436, 50, 272, 204], [px, py, pw, ph] = [688, 112, 118, 222];
  const paper = [...times(35, (i) => `<path d="M${24 + i * 24} 0V${H}"/>`), ...times(15, (i) => `<path d="M0 ${20 + i * 24}H${W}"/>`)].join("");
  const words = [
    text(hand, "Hand me a", 47, 34, 84, "#fff"), text(hand, "rough idea.", 47, 34, 136, "#fff"),
    text(bold, "I’ll hand you back", 41, 34, 204, "#fff"), text(bold, "a working product.", 41, 34, 249, "#fff"),
    text(bold, "Hasibul Hossain", 20, 34, 320, "#fff"), text(plain, "Full-stack developer, web and mobile", 17, 34, 344, "#dbe4ff"),
  ].join("");

  const browser = [
    ...p.box(bx, by, bw, bh), p.line(bx, by + 27, bx + bw, by + 27), ...times(3, (i) => p.ring(bx + 15 + i * 14, by + 14, 4)),
    p.scribble(bx + 20, by + 54, 104, 5), p.scribble(bx + 20, by + 74, 78, 5),
    ...[108, 98, 66].map((w, i) => p.line(bx + 20, by + 96 + i * 13, bx + 20 + w, by + 96 + i * 13, 1.2, 1)),
    ...p.box(bx + 20, by + 146, 82, 30, 3), p.scribble(bx + 34, by + 161, 52), ...p.box(bx + 146, by + 46, 100, 130),
    p.line(bx + 148, by + 48, bx + 244, by + 174), p.line(bx + 244, by + 48, bx + 148, by + 174),
  ];
  const phone = [
    ...p.box(px, py, pw, ph), p.line(px, py + 46, px + pw, py + 46), p.scribble(px + 16, py + 24, 60, 5),
    ...times(3, (i) => py + 70 + i * 34).flatMap((y) => [p.ring(px + 24, y, 9), p.line(px + 42, y - 5, px + 98, y - 5, 1.2, 1), p.line(px + 42, y + 6, px + 80, y + 6, 1.2, 1)]),
    ...p.box(px + 16, py + 172, 86, 30, 3), p.scribble(px + 34, py + 187, 48),
  ];
  let css = ".s{opacity:0;animation:sk 12s infinite}.s path{fill:none;stroke:#fff;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1 1;animation:12s linear infinite}"
    + ".u{animation:12s ease-out infinite;transform-box:fill-box;transform-origin:center}.m{animation:mk 12s infinite}"
    + "@keyframes sk{0%,37%{opacity:1}45%,to{opacity:0}}@keyframes mk{0%,17%{opacity:0}18%,to{opacity:1}}";
  const strokes = [...browser, ...phone].map((d, i, all) => {
    const a = 1 + (i * 33) / all.length;
    css += `@keyframes d${i}{0%,${r1(a)}%{stroke-dashoffset:1;opacity:0}${r1(a + 0.1)}%{opacity:1}${r1(a + 2.4)}%,to{stroke-dashoffset:0;opacity:1}}`;
    return `<path pathLength="1" style="animation-name:d${i}" d="${d}"/>`;
  });
  const sketch = `<g class="s">${strokes.slice(0, browser.length).join("")}<rect class="m" x="${px}" y="${py}" width="${pw}" height="${ph}" fill="${BLUE}"/>${strokes.slice(browser.length).join("")}</g>`;

  const product = [
    rect(bx, by, bw, bh, "#fff", 10) + `<path d="M${bx} ${by + 27}v-17a10 10 0 0 1 10-10h${bw - 20}a10 10 0 0 1 10 10v17z" fill="#dfe7ff"/>`
      + [CORAL, YELLOW, BLUE].map((c, i) => `<circle cx="${bx + 15 + i * 14}" cy="${by + 14}" r="4" fill="${c}"/>`).join(""),
    rect(bx + 20, by + 47, 104, 13, NAVY) + rect(bx + 20, by + 67, 78, 13, NAVY),
    [108, 98, 66].map((w, i) => rect(bx + 20, by + 93 + i * 13, w, 6, GREY)).join(""),
    rect(bx + 20, by + 146, 82, 30, YELLOW, 7) + text(bold, "Order now", 13.5, bx + 61, by + 165.5, NAVY, 0.5),
    rect(bx + 146, by + 46, 100, 130, "#eef2ff", 8) + [34, 52, 44, 70, 96].map((h, i) => rect(bx + 158 + i * 16, by + 164 - h, 11, h, i === 4 ? CORAL : BLUE, 2)).join(""),
    rect(px - 3, py - 3, pw + 6, ph + 6, BLUE, 20) + rect(px, py, pw, ph, "#fff", 17)
      + `<path d="M${px} ${py + 46}v-29a17 17 0 0 1 17-17h${pw - 34}a17 17 0 0 1 17 17v29z" fill="${CORAL}"/>` + text(bold, "Today", 17, px + 16, py + 31, "#fff"),
    [BLUE, YELLOW, CORAL].map((c, i) => `<circle cx="${px + 24}" cy="${py + 70 + i * 34}" r="9.5" fill="${c}"/>` + rect(px + 42, py + 62 + i * 34, 56, 7, NAVY) + rect(px + 42, py + 73 + i * 34, 38, 5, GREY)).join(""),
    rect(px + 16, py + 172, 86, 30, BLUE, 7) + text(bold, "Send", 13.5, px + 59, py + 191.5, "#fff", 0.5),
  ].map((part, i) => {
    const a = 36 + i * 1.3;
    css += `@keyframes u${i}{0%,${r1(a)}%{opacity:0;transform:scale(.94)}${r1(a + 3)}%,95%{opacity:1;transform:none}98.5%,to{opacity:0}}`;
    return `<g class="u" style="animation-name:u${i}">${part}</g>`;
  }).join("");
  return save("header", W, H, "Hand me a rough idea. I’ll hand you back a working product.",
    `<rect width="${W}" height="${H}" rx="10" fill="${BLUE}"/><g stroke="#fff" stroke-opacity=".07">${paper}</g>${words}${sketch}${product}`, css + calm);
};

// ---------- buttons ----------
const drawButtons = () => Promise.all([
  ["web", "A web app", (p) => [...p.box(20, 19, 34, 26, 2), p.line(20, 27, 54, 27, 0.5, 1)]],
  ["mobile", "A mobile app", (p) => [...p.box(22, 14, 22, 36, 2), p.line(30, 44, 36, 44, 0.3, 1)]],
  ["desktop", "A desktop app", (p) => [...p.box(17, 17, 37, 24, 2), p.line(35, 41, 35, 48, 0.3, 1), p.line(26, 49, 45, 49, 0.4, 1)]],
  ["developer", "A developer", (p) => [p.ring(37, 23, 7), smooth([[22, 49], [24, 39], [37, 34], [50, 39], [52, 49]])]],
].map(([key, label, icon], i) => {
  const p = pencil(40 + i);
  return save(`btn-${key}`, 200, 64, label, `<rect width="200" height="64" rx="8" fill="${BLUE}"/><g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round">${
    [...p.box(6, 6, 188, 52, 2), ...icon(p)].map((d) => `<path d="${d}"/>`).join("")}</g>${text(note, label, 16.5, 65, 38, "#fff")}`);
}));

// ---------- tool icons ----------
const drawTools = async () => {
  const { icons } = JSON.parse(await readFile("node_modules/@iconify-json/skill-icons/icons.json", "utf8"));
  const names = ["typescript", "react-dark", "nextjs-dark", "redux", "tailwindcss-dark", "electron", "nodejs-dark", "nestjs-dark", "expressjs-dark", "postgresql-dark", "mongodb", "prisma"];
  const size = 58, step = (846 - size) / (names.length - 1);
  return save("tools", 846, size, "Tools I work with",
    names.map((n, i) => `<svg x="${r1(i * step)}" width="${size}" height="${size}" viewBox="0 0 256 256">${icons[n].body}</svg>`).join(""));
};

// ---------- city: one building per day ----------
const getDays = async () => {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${process.env.GITHUB_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      query: "query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{weeks{contributionDays{date weekday contributionCount}}}}}}",
      variables: { login: LOGIN },
    }),
  });
  if (!res.ok) throw new Error(`GitHub API answered ${res.status}`);
  const { data, errors } = await res.json();
  if (errors) throw new Error(errors.map((e) => e.message).join("; "));
  return data.user.contributionsCollection.contributionCalendar.weeks.flatMap((w, week) =>
    w.contributionDays.map((d) => ({ week, day: d.weekday, date: new Date(`${d.date}T00:00:00Z`), count: d.contributionCount })));
};

const drawCity = (days, theme) => {
  const [ink, soft, ground] = theme === "dark" ? ["#f0f6fc", "#9aa7b5", "#1b222c"] : ["#10151c", "#57606a", "#e4e8ed"];
  const colors = ["#1c8fe3", "#12a5b8", "#10b487", "#3fbf4e", "#93c81f", "#f2c200", "#ff9a1f", "#ff6230", "#f43f5e", "#e0409b", "#a855d6", "#5b6df5"];
  const shade = (c, k) => `#${[1, 3, 5].map((i) => Math.floor(parseInt(c.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("")}`;
  const at = (i, j, h = 0) => [22 + i * 14.1 + j * 6, 352 - i * 2.75 + j * 5.1 - h];
  const face = (points, fill) => `<path fill="${fill}" d="M${points.map((q) => q.map(r1).join(" ")).join("L")}Z"/>`;
  const format = (date, opts) => date.toLocaleDateString("en-GB", { timeZone: "UTC", ...opts });

  const total = days.reduce((s, d) => s + d.count, 0);
  const busiest = days.reduce((a, b) => (b.count > a.count ? b : a));
  const unit = Math.min(3.5, 101 / Math.max(busiest.count, 1));
  let streak = 0, run = 0;
  for (const d of days) streak = Math.max(streak, (run = d.count ? run + 1 : 0));
  // Current streak: days in a row up to today. A quiet today doesn't break it yet, so count back from yesterday.
  let now = 0;
  for (let i = days.length - 1 - (days.at(-1)?.count ? 0 : 1); i >= 0 && days[i].count; i--) now++;
  const dayWord = (n) => `${n} day${n === 1 ? "" : "s"}`;

  const g = 0.13, weeks = new Map();
  for (const { week: i, day: j, date, count } of days) {
    const [a, b, c, d] = [[i + g, j + g], [i + 1 - g, j + g], [i + 1 - g, j + 1 - g], [i + g, j + 1 - g]];
    const h = count * unit, color = colors[date.getUTCMonth()];
    weeks.set(i, (weeks.get(i) ?? "") + (count
      ? face([at(...a), at(...d), at(...d, h), at(...a, h)], shade(color, 0.5)) + face([at(...d), at(...c), at(...c, h), at(...d, h)], shade(color, 0.74)) + face([a, b, c, d].map((q) => at(...q, h)), color)
      : face([a, b, c, d].map((q) => at(...q)), ground)));
  }
  // Far weeks first, so nearer buildings cover them.
  const city = [...weeks].reverse().map(([i, s]) => `<g class="w" style="animation-delay:${(i * 0.022).toFixed(2)}s">${s}</g>`).join("");
  const months = days.filter((d) => d.date.getUTCDate() === 1 && d.date.getUTCMonth() % 2 === 0)
    .map((d) => { const [x, y] = at(d.week + 1, 7); return text(plain, d.date.toLocaleDateString("en-US", { timeZone: "UTC", month: "short" }), 14, x, y + 19, soft); }).join("");

  const [x, y] = at(busiest.week + 0.5, busiest.day + 0.5, busiest.count * unit), side = x > 640 ? -1 : 1, anchor = side < 0 ? 1 : 0;
  const flag = `<path d="M${r1(x)} ${r1(y - 5)}V${r1(y - 34)}h${14 * side}" fill="none" stroke="${ink}" stroke-width="1.5"/><circle class="l" cx="${r1(x)}" cy="${r1(y - 3)}" r="3.4" fill="#ff3b30"/>`
    + text(bold, `Busiest day: ${busiest.count}`, 15, x + 20 * side, y - 33, ink, anchor)
    + text(plain, format(busiest.date, { day: "numeric", month: "long", year: "numeric" }), 14, x + 20 * side, y - 15, soft, anchor);
  const words = text(bold, "My last 12 months", 36, 24, 52, ink) + text(plain, "Each building is one day. The taller it is, the busier the day.", 18, 25, 82, soft)
    + text(bold, total.toLocaleString("en-US"), 34, 274, 392, ink) + text(plain, "contributions", 16, 275, 415, soft)
    + text(bold, dayWord(now), 34, 468, 392, ink) + text(plain, "current streak", 16, 469, 415, soft)
    + text(bold, dayWord(streak), 34, 662, 392, ink) + text(plain, "longest streak", 16, 663, 415, soft);
  return save(`city-${theme}`, 846, 436, "My last 12 months on GitHub as a city", words + city + months + flag,
    ".w{animation:r .55s cubic-bezier(.2,.8,.3,1) both}.l{animation:b 1.8s steps(2,jump-none) infinite}@keyframes r{from{opacity:0;transform:translateY(16px)}}@keyframes b{0%{opacity:1}to{opacity:.15}}" + calm);
};

await mkdir("assets", { recursive: true });
const days = await getDays();
await Promise.all([drawHeader(), drawButtons(), drawTools(), drawCity(days, "dark"), drawCity(days, "light")]);
console.log(`Drew the README art from ${days.length} days.`);
