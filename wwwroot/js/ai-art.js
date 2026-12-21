/* Agrismart AI page: inline icons and illustrations (window.rdArt), plus a photo shrinker. */
(() => {
  const A = (window.rdArt = {});
  const P = {
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    upload: '<path d="M12 16V4m0 0-4 4m4-4 4 4"/><path d="M4 16v4h16v-4"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-5 4 4 2-2 5 5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    paw: '<circle cx="6.5" cy="10.5" r="1.7"/><circle cx="10.5" cy="6.5" r="1.7"/><circle cx="15.5" cy="6.5" r="1.7"/><circle cx="19" cy="10.5" r="1.7"/><path d="M8 17.5c0-2.8 2.2-5 4-5s4 2.2 4 5c0 1.6-1.4 2-2.8 1.5-.8-.3-1.6-.3-2.4 0C9.4 19.5 8 19.1 8 17.5z"/>',
    ruler: '<path d="M4 17 17 4l3 3L7 20z"/><path d="m8 13 2 2M11 10l2 2M14 7l2 2"/>',
    drop: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',
    leaf: '<path d="M5 19c0-8 5-14 14-14 0 9-5 14-13 14"/><path d="M5 19c3-5 6-8 10-10"/>',
    sprout: '<path d="M12 21v-9"/><path d="M12 12c0-4-3-6-7-6 0 4 3 6 7 6zM12 14c0-3 2.5-5 6-5 0 3-2.5 5-6 5z"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    back: '<path d="M19 12H5m6-6-6 6 6 6"/>',
    bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15z"/><path d="M10 21h4"/>',
    send: '<path d="M4 12 20 4l-4 16-4-6z"/><path d="m12 14 8-10"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.8" r=".6" fill="currentColor"/>',
    alert: '<path d="M12 3 2.5 20h19z"/><path d="M12 10v5"/><circle cx="12" cy="17.5" r=".6" fill="currentColor"/>',
    x: '<path d="m6 6 12 12M18 6 6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v1"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    bug: '<ellipse cx="12" cy="14" rx="4.5" ry="5.5"/><path d="M9 9a3 3 0 0 1 6 0M3.5 11l3.5 1.5M20.5 11 17 12.5M3.5 18l3.5-1.5M20.5 18 17 16.5M12 9v11"/>',
    spot: '<circle cx="8" cy="9" r="2.4"/><circle cx="15.5" cy="8" r="1.6"/><circle cx="14" cy="15" r="3"/><circle cx="6.5" cy="16.5" r="1.3"/>',
    wilt: '<path d="M12 21V9"/><path d="M12 9c0-3 3-5 6-3-1 3-3 4-6 3zM12 12c-1-3-4-4-7-2 1 3 4 4 7 2z"/>',
    yellow: '<path d="M5 19c0-8 5-14 14-14 0 9-5 14-13 14"/><path d="M9 15c1-3 3-5 6-6" stroke-dasharray="1 3"/>',
    brown: '<path d="M4 14c3-1 5-4 6-9 4 2 8 6 10 11-5 1-10 0-16-2z"/><path d="m4 14 8-3"/>',
    grow: '<path d="M4 20h16"/><path d="M8 20v-5M12 20V9M16 20v-8"/><path d="m5 8 3-3 3 3"/>',
    cart: '<path d="M3 4h2.5l2 11h10l2-8H7"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    table: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M3.5 15h17M10 4.5v15"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5"/>',
    mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="3"/><path d="m4 8 8 6 8-6"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    pin: '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.4"/>',
    trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
    share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    scissors: '<circle cx="6" cy="7" r="2.6"/><circle cx="6" cy="17" r="2.6"/><path d="M8.3 8.5 20 18M8.3 15.5 20 6"/>',
    pot: '<path d="M5 9h14l-1.6 10.5a1.5 1.5 0 0 1-1.5 1.3H8.1a1.5 1.5 0 0 1-1.5-1.3z"/><path d="M4 9h16M12 9V5m0 0c0-1.6 1.6-2.4 3-2m-3 2c0-1.6-1.6-2.4-3-2"/>',
    flame: '<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z"/>',
    history: '<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5M4 4v4.5h4.5"/><path d="M12 8v4l3 2"/>',
    sliders: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
    bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    light: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.1 1 1.9V16h5v-.2c0-.8.4-1.4 1-1.9A6 6 0 0 0 12 3z"/>',
  };
  A.icon = (name, cls = "") =>
    `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${P[name] || ""}</svg>`;

  /* ---------- plant illustrations (viewBox 0 0 120 120) ---------- */
  const f = (n) => Math.round(n * 10) / 10;
  const blade = (x, y, h, w, lean, cls) => {
    const tx = x + lean, ty = y - h;
    return `<path class="${cls}" d="M${f(x - w / 2)} ${y} C${f(x - w)} ${f(y - h * 0.4)} ${f(tx - w * 0.6)} ${f(ty + h * 0.25)} ${f(tx)} ${f(ty)} C${f(tx + w * 0.6)} ${f(ty + h * 0.25)} ${f(x + w)} ${f(y - h * 0.4)} ${f(x + w / 2)} ${y} Z"/>`;
  };
  const quad = (p0, p1, p2, t) => [
    (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0],
    (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1],
  ];
  const heart = (x, y, rot, s, cls) =>
    `<path class="${cls}" transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" d="M0 7 C-9 -1 -7 -10 0 -5 C7 -10 9 -1 0 7Z"/>`;
  const pot = '<path class="clay2" d="M37 88h46l-5 27H42z"/><rect class="clay" x="32" y="81" width="56" height="10" rx="4.5"/>';

  const STYLE = `<style>.lf1{fill:var(--leaf-1)}.lf2{fill:var(--leaf-2)}.lf3{fill:var(--leaf-3)}.clay{fill:var(--clay)}.clay2{fill:var(--clay-2)}.stm{fill:none;stroke:var(--leaf-2);stroke-linecap:round}</style>`;

  const KINDS = {
    snake: () =>
      [[48, 84, 44, 13, -6], [72, 84, 48, 13, 7], [38, 84, 28, 11, -9], [82, 84, 32, 11, 10], [60, 84, 62, 15, 0]]
        .map(([x, y, h, w, l]) => blade(x, y, h, w, l, "lf2") + blade(x + l * 0.08, y, h * 0.9, w * 0.42, l * 0.9, "lf1"))
        .join("") + pot,
    zz: () => {
      let s = "";
      [[28, 40], [44, 20], [78, 22], [94, 42]].forEach(([ex, ey]) => {
        const p0 = [60, 84], p1 = [ex > 60 ? ex - 6 : ex + 6, ey + 8], p2 = [ex, ey];
        s += `<path class="stm" stroke-width="3" d="M60 84 Q${p1[0]} ${p1[1]} ${ex} ${ey}"/>`;
        for (let i = 0; i < 6; i++) {
          const t = 0.28 + i * 0.14, [px, py] = quad(p0, p1, p2, t);
          const a = (ex > 60 ? 1 : -1) * (i % 2 ? 55 : -55) + (ex - 60) * 0.5;
          s += `<ellipse class="${i % 2 ? "lf1" : "lf2"}" cx="${f(px)}" cy="${f(py)}" rx="8" ry="4.2" transform="rotate(${f(a)} ${f(px)} ${f(py)})"/>`;
        }
        s += `<ellipse class="lf1" cx="${ex}" cy="${ey}" rx="4.2" ry="7.5"/>`;
      });
      return s + pot;
    },
    pothos: () => {
      let s = `<path class="stm" stroke-width="2.4" d="M52 82 C38 90 30 104 34 118"/><path class="stm" stroke-width="2.4" d="M70 82 C84 90 92 102 88 118"/>`;
      [[46, 92, -20], [37, 103, -35], [35, 114, -10], [78, 92, 20], [88, 103, 35], [86, 114, 10]].forEach(([x, y, r], i) => (s += heart(x, y, r, 1.25, i % 2 ? "lf1" : "lf2")));
      [[44, 66, -28, 2.1], [60, 54, 0, 2.4], [77, 64, 26, 2.1], [52, 74, -14, 1.8], [69, 74, 14, 1.8]].forEach(([x, y, r, sc], i) => {
        s += `<path class="stm" stroke-width="2.2" d="M60 84 L${x} ${y + 7}"/>` + heart(x, y, r, sc, i % 2 ? "lf1" : "lf2");
      });
      return s + pot;
    },
    spider: () => {
      let s = "";
      [-40, -26, -12, 12, 26, 40].forEach((dx, i) => {
        const ex = 60 + dx * 1.45, ey = 84 - 20 + Math.abs(dx) * 0.2;
        s += `<path d="M60 84 Q${60 + dx * 0.35} ${84 - 54} ${f(ex)} ${f(ey)}" fill="none" stroke="var(${i % 2 ? "--leaf-1" : "--leaf-2"})" stroke-width="7" stroke-linecap="round"/>`;
        s += `<path d="M60 84 Q${60 + dx * 0.35} ${84 - 54} ${f(ex)} ${f(ey)}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/>`;
      });
      return s + pot;
    },
    palm: () => {
      let s = "";
      [[-34, 30], [-18, 52], [0, 62], [18, 52], [34, 30]].forEach(([dx, h]) => {
        const p0 = [60, 84], p1 = [60 + dx * 0.2, 84 - h * 0.8], p2 = [60 + dx, 84 - h];
        s += `<path class="stm" stroke-width="2.2" d="M60 84 Q${f(p1[0])} ${f(p1[1])} ${f(p2[0])} ${f(p2[1])}"/>`;
        for (let i = 0; i < 6; i++) {
          const t = 0.3 + i * 0.13, [px, py] = quad(p0, p1, p2, t);
          const sz = 10 - i * 0.6;
          s += `<path d="M${f(px)} ${f(py)} l${-sz} ${-sz * 0.55}M${f(px)} ${f(py)} l${sz} ${-sz * 0.55}" stroke="var(${i % 2 ? "--leaf-1" : "--leaf-2"})" stroke-width="3.4" stroke-linecap="round" fill="none"/>`;
        }
        s += `<ellipse class="lf1" cx="${f(p2[0])}" cy="${f(p2[1])}" rx="3" ry="6"/>`;
      });
      return s + pot;
    },
    aspidistra: () =>
      [[44, 84, 40, 22, -8], [76, 84, 44, 22, 8], [60, 84, 54, 24, 0], [30, 84, 26, 18, -10], [90, 84, 30, 18, 12]]
        .map(([x, y, h, w, l], i) => blade(x, y, h, w, l, i % 2 ? "lf2" : "lf1"))
        .join("") + pot,
    monstera: (o = {}) => {
      const leaf = (x, y, rot, sc, sick) =>
        `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})"><path class="lf2" d="M0 0 C-8 6 -26 4 -28 -14 C-30 -30 -14 -42 0 -48 C14 -42 30 -30 28 -14 C26 4 8 6 0 0Z"/>` +
        `<path d="M0 0 V-42M0 -14 L-16 -26M0 -14 L16 -26" stroke="var(--leaf-3)" stroke-width="1.4" fill="none" opacity=".7"/>` +
        `<g stroke="var(--art-bg)" stroke-width="3" stroke-linecap="round"><path d="M-28 -14 L-13 -16M-24 -28 L-10 -25M28 -14 L13 -16M24 -28 L10 -25"/></g>` +
        (sick ? `<ellipse cx="-12" cy="-12" rx="9" ry="6" fill="#e3c04a" opacity=".92"/><ellipse cx="14" cy="-26" rx="6" ry="4" fill="#d6a93a" opacity=".85"/><circle cx="8" cy="-8" r="2" fill="#7a4a1a" opacity=".8"/>` : "") +
        `</g>`;
      let s = `<path class="stm" stroke-width="2.4" d="M60 84 Q52 70 40 58M60 84 Q60 60 62 38M60 84 Q70 70 84 60"/>`;
      s += leaf(40, 60, -35, 0.78, o.sick) + leaf(84, 62, 38, 0.74, false) + leaf(62, 42, 4, 0.95, o.sick);
      return s + pot;
    },
    empty: () =>
      `<path class="stm" stroke-width="3" d="M60 82 V62"/><path class="lf1" d="M60 64 C58 52 48 48 38 50 C40 60 48 66 60 64Z"/><path class="lf2" d="M60 68 C62 56 72 52 82 54 C80 64 72 70 60 68Z"/>` + pot,
  };

  A.plantArt = (kind, o = {}) =>
    `<svg viewBox="0 0 120 120" role="img" aria-label="${o.label || ""}" ${o.label ? "" : 'aria-hidden="true"'} preserveAspectRatio="xMidYMax meet">${STYLE}${(KINDS[kind] || KINDS.empty)(o)}</svg>`;

  /* sample "photo" for the diagnosis demo (an illustrated close-up, not a real image) */
  A.samplePhotoSvg = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9e4d2"/><stop offset="1" stop-color="#b8c9b0"/></linearGradient></defs>
<rect width="400" height="300" fill="url(#g)"/><circle cx="330" cy="40" r="60" fill="#fff" opacity=".25"/><rect y="236" width="400" height="64" fill="#a9795a" opacity=".55"/>
<path d="M200 300 C196 250 190 210 200 150" stroke="#2c7a40" stroke-width="10" fill="none" stroke-linecap="round"/>
<g transform="translate(200 175) scale(3.5)"><path d="M0 0 C-8 6 -26 4 -28 -14 C-30 -30 -14 -42 0 -48 C14 -42 30 -30 28 -14 C26 4 8 6 0 0Z" fill="#2f8a47"/>
<path d="M0 0 V-42M0 -14 L-16 -26M0 -14 L16 -26" stroke="#86c98a" stroke-width="1" fill="none" opacity=".8"/>
<ellipse cx="-12" cy="-13" rx="9" ry="6" fill="#e3c04a" opacity=".92"/><ellipse cx="14" cy="-27" rx="6" ry="4" fill="#d6a93a" opacity=".85"/><circle cx="9" cy="-8" r="2" fill="#7a4a1a" opacity=".8"/></g>
<g stroke="#e8f0e4" stroke-width="9" stroke-linecap="round"><path d="M110 150 l45 8M300 165 l-34 7M150 80 l30 30"/></g></svg>`;
  A.svgUrl = (svg) => "data:image/svg+xml;utf8," + encodeURIComponent(svg);

  /* home-card scenes (viewBox 160x168) */
  A.sceneArt = (kind) => {
    const sty = `<style>.s-g1{fill:var(--leaf-1)}.s-g2{fill:var(--leaf-2)}.s-g3{fill:var(--leaf-3)}.s-w{fill:var(--surface)}.s-c{fill:var(--clay)}.s-c2{fill:var(--clay-2)}.s-sun{fill:var(--sun)}.s-l{fill:none;stroke:var(--ink);stroke-width:3;stroke-linecap:round;stroke-linejoin:round}</style>`;
    if (kind === "diag")
      return `<svg viewBox="0 0 160 168" aria-hidden="true" preserveAspectRatio="xMidYMax meet">${sty}
<g transform="translate(78 168) rotate(-6)"><path class="s-g2" d="M0 0 C-22 -6 -50 -34 -46 -84 C-44 -112 -20 -136 0 -150 C20 -136 44 -112 46 -84 C50 -34 22 -6 0 0Z"/><path d="M0 0V-140M0 -50 L-30 -84M0 -50 L30 -84M0 -90 L-22 -112M0 -90 L22 -112" stroke="var(--leaf-3)" stroke-width="3" fill="none" opacity=".75"/><ellipse cx="-14" cy="-84" rx="14" ry="10" fill="#e3c04a"/><circle cx="16" cy="-104" r="5" fill="#8a5a22"/></g>
<g transform="translate(104 78)"><circle r="30" class="s-w" opacity=".92"/><circle r="30" class="s-l"/><path class="s-l" d="M21 21 L42 42"/><ellipse cx="-4" cy="2" rx="12" ry="8" fill="#e3c04a"/><path d="M-22 -4 C-14 -14 6 -16 16 -8" fill="none" stroke="var(--leaf-2)" stroke-width="3" stroke-linecap="round"/></g></svg>`;
    if (kind === "sug")
      return `<svg viewBox="0 0 160 168" aria-hidden="true" preserveAspectRatio="xMidYMax meet">${sty}
<rect x="30" y="22" width="100" height="104" rx="50" class="s-w" opacity=".9"/><rect x="30" y="22" width="100" height="104" rx="50" class="s-l"/><path class="s-l" d="M80 22V126M30 78H130"/>
<circle cx="108" cy="52" r="13" class="s-sun"/><g stroke="var(--sun)" stroke-width="3" stroke-linecap="round"><path d="M108 28v-6M130 52h6M124 36l4-4M92 36l-4-4"/></g>
<rect x="20" y="126" width="120" height="10" rx="5" class="s-c2"/>
<g transform="translate(80 126)"><path class="s-g2" d="M0 0 C-4 -24 -22 -34 -34 -30 C-30 -12 -16 -2 0 0Z"/><path class="s-g1" d="M0 0 C4 -30 20 -44 36 -40 C34 -18 18 -2 0 0Z"/><path class="s-g3" d="M0 0 C-2 -28 0 -44 4 -54 C10 -40 8 -16 0 0Z"/></g>
<path class="s-c" d="M62 128h36l-4 28H66z"/><rect x="58" y="126" width="44" height="8" rx="4" class="s-c2"/></svg>`;
    return `<svg viewBox="0 0 160 168" aria-hidden="true" preserveAspectRatio="xMidYMax meet">${sty}
<g transform="translate(54 160)"><path class="s-c" d="M-26 -34 h52 l-6 34 h-40z"/><rect x="-30" y="-42" width="60" height="11" rx="5" class="s-c2"/><path d="M0 -42 V-74" stroke="var(--leaf-2)" stroke-width="4" stroke-linecap="round"/><path class="s-g1" d="M0 -66 C-2 -84 -16 -92 -30 -88 C-28 -74 -16 -64 0 -66Z"/><path class="s-g2" d="M0 -74 C4 -92 18 -100 32 -96 C30 -80 16 -72 0 -74Z"/></g>
<g transform="translate(112 76) rotate(-18)"><path class="s-w" d="M-26 0 h44 l-4 38 h-36z" opacity=".95"/><path class="s-l" d="M-26 0 h44 l-4 38 h-36z"/><path class="s-l" d="M18 8 L40 -2 M-26 6 C-38 8 -38 26 -26 28"/><path class="s-l" d="M-8 -4 C-8 -14 10 -14 10 -4"/></g>
<g fill="#6ab0e8"><path d="M86 112c3 5 4 7 4 9a4 4 0 0 1-8 0c0-2 1-4 4-9z"/><path d="M98 126c3 5 4 7 4 9a4 4 0 0 1-8 0c0-2 1-4 4-9z"/><path d="M78 134c2 4 3 5 3 7a3 3 0 0 1-6 0c0-2 1-3 3-7z"/></g></svg>`;
  };

  A.errArt = (kind) =>
    kind === "offline"
      ? `<svg class="err-art" viewBox="0 0 140 120" aria-hidden="true"><style>.e1{fill:var(--leaf-1)}.e2{fill:var(--leaf-2)}.ec{fill:var(--clay)}.ec2{fill:var(--clay-2)}</style><path class="ec2" d="M48 80h44l-5 30H53z"/><rect class="ec" x="42" y="72" width="56" height="10" rx="5"/><path d="M70 72 V50" stroke="var(--leaf-2)" stroke-width="3" stroke-linecap="round"/><path class="e1" d="M70 56 C68 44 58 40 48 42 C50 52 58 58 70 56Z"/><path class="e2" d="M70 60 C72 48 82 44 92 46 C90 56 82 62 70 60Z"/><text x="98" y="30" font-size="16" font-weight="800" fill="var(--ink-3)" font-family="sans-serif">z</text><text x="108" y="18" font-size="12" font-weight="800" fill="var(--ink-3)" font-family="sans-serif">z</text></svg>`
      : `<svg class="err-art" viewBox="0 0 140 120" aria-hidden="true"><style>.e1{fill:var(--leaf-1)}.e2{fill:var(--leaf-2)}</style><rect x="26" y="20" width="88" height="80" rx="16" fill="var(--tint)" stroke="var(--border-strong)" stroke-width="3" stroke-dasharray="6 6"/><g transform="translate(70 92)"><path class="e2" d="M0 0 C-10 -2 -24 -14 -22 -34 C-20 -46 -8 -54 0 -58 C8 -54 20 -46 22 -34 C24 -14 10 -2 0 0Z" opacity=".35"/></g><circle cx="70" cy="56" r="30" fill="var(--surface)" stroke="var(--ink)" stroke-width="3" opacity=".9"/><path d="M92 78 L112 98" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/><path d="M60 50c2-4 8-4 10 0s-4 6-4 10" stroke="var(--ink-2)" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="66" cy="67" r="1.8" fill="var(--ink-2)"/></svg>`;

  A.leafyArt = () =>
    `<svg class="leafy" viewBox="0 0 120 120" aria-hidden="true"><style>.v1{fill:var(--leaf-1)}.v2{fill:var(--leaf-2)}.v3{fill:var(--leaf-3)}</style><circle cx="60" cy="60" r="56" fill="var(--surface)" opacity=".6"/><path class="v2" d="M60 100 C30 96 16 68 22 40 C48 42 66 62 60 100Z"/><path class="v1" d="M60 100 C62 62 80 34 102 28 C106 60 90 92 60 100Z"/><path d="M60 100 C58 78 48 58 30 46M60 100C64 78 76 54 94 38" stroke="var(--leaf-3)" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M42 24 l4 8 8 4-8 4-4 8-4-8-8-4 8-4z" fill="var(--sun)" opacity=".9"/></svg>`;

  A.growAnim = () =>
    `<svg class="grow-anim" viewBox="0 0 150 150" aria-hidden="true"><style>.g1{fill:var(--leaf-1)}.g2{fill:var(--leaf-2)}.g3{fill:var(--leaf-3)}</style>
<circle cx="75" cy="75" r="70" fill="var(--acc-tint)"/><path d="M45 128h60l-6 14H51z" fill="var(--clay-2)"/><rect x="40" y="118" width="70" height="12" rx="6" fill="var(--clay)"/>
<path class="stem" d="M75 118 V58" stroke="var(--leaf-2)" stroke-width="5" stroke-linecap="round" fill="none"/>
<path class="lf g2" d="M75 92 C58 94 44 84 42 66 C60 64 74 74 75 92Z"/><path class="lf b g1" d="M75 78 C92 78 106 66 108 50 C90 48 76 60 75 78Z"/><path class="lf c g3" d="M75 60 C68 46 70 32 78 22 C86 34 84 50 75 60Z"/></svg>`;

  /* Shrinks a photo so it fits the API's ~900 KB limit; returns a File (or the original if already small). */
  A.shrinkImage = (file, maxBytes = 850 * 1024) =>
    new Promise((resolve, reject) => {
      const okType = ["image/jpeg", "image/png", "image/webp"].includes(file.type);
      if (okType && file.size <= maxBytes) return resolve(file);
      if (!file.type.startsWith("image/") || file.size > 20 * 1024 * 1024) return reject(new Error("type"));
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("read")); };
      img.onload = () => {
        URL.revokeObjectURL(url);
        let side = 1400, quality = 0.86;
        const attempt = () => {
          const scale = Math.min(1, side / Math.max(img.width, img.height));
          const c = document.createElement("canvas");
          c.width = Math.max(1, Math.round(img.width * scale));
          c.height = Math.max(1, Math.round(img.height * scale));
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          c.toBlob((blob) => {
            if (!blob) return reject(new Error("read"));
            if (blob.size <= maxBytes || side < 500) {
              resolve(new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" }));
            } else { side = Math.round(side * 0.8); quality = Math.max(0.6, quality - 0.06); attempt(); }
          }, "image/jpeg", quality);
        };
        attempt();
      };
      img.src = url;
    });
})();
