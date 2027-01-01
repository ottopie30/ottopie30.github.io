// Projection axonométrique des pièces, en unités de dessin.
function blueprint(index) {
  const edge = '#d3ecf7',
    steel = '#2a4758',
    dark = '#152c3b',
    light = '#416176',
    accent = '#6eb5ff';
  const point = ([x, y, z]) => [(300 + 0.866 * (x - y)).toFixed(2), (204 + 0.44 * (x + y) - z).toFixed(2)];
  const path = (pts, fill = 'none', stroke = edge, w = 1.1) =>
    `<path d="M${pts.map(point).join('L')}${fill === 'none' ? '' : 'Z'}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const line = (a, b, color, width) => path([a, b], 'none', color, width);
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  function box(x, y, z, a, b, h, top = steel, ink = edge) {
    const u = x + a,
      v = y + b,
      t = z + h;
    return (
      path(
        [
          [x, v, z],
          [u, v, z],
          [u, v, t],
          [x, v, t],
        ],
        dark,
        ink,
      ) +
      path(
        [
          [u, y, z],
          [u, v, z],
          [u, v, t],
          [u, y, t],
        ],
        '#0f2330',
        ink,
      ) +
      path(
        [
          [x, y, t],
          [u, y, t],
          [u, v, t],
          [x, v, t],
        ],
        top,
        ink,
      )
    );
  }
  function disk(x, y, z, r, h, top = steel, ink = edge) {
    const [cx, cy] = point([x, y, z + h]),
      rx = 1.225 * r,
      ry = 0.622 * r;
    return `<g transform="translate(${cx} ${cy})" stroke="${ink}" stroke-width="1.25">
      <path d="M-${rx} 0v${h} a${rx} ${ry} 0 0 0 ${rx * 2} 0v-${h}" fill="${dark}"/>
      <ellipse rx="${rx}" ry="${ry}" fill="${top}"/></g>`;
  }
  const holes = (z, d = 72) =>
    [
      [-d, -d],
      [-d, d],
      [d, -d],
      [d, d],
    ]
      .map(([x, y]) => disk(x, y, z, 5, 0, dark))
      .join('');
  const page = (z, mark = false) =>
    box(-71, -91, z, 142, 182, 4, steel) +
    repeat(10, (i) =>
      line(
        [-51, -65 + i * 14, z + 5],
        [i % 3 ? 51 : 20, -65 + i * 14, z + 5],
        mark && i === 5 ? accent : edge,
        i === 5 ? 5 : 1.6,
      ),
    );
  const beam = (a, b) => '<g stroke-dasharray="5 6" opacity=".65">' + line(a, b, accent, 1.3) + '</g>';
  const grid = repeat(
    21,
    (i) =>
      line([-210, i * 21 - 210, -103], [210, i * 21 - 210, -103]) +
      line([i * 21 - 210, -210, -103], [i * 21 - 210, 210, -103]),
  );
  const press = () =>
    box(-105, -80, -110, 210, 160, 20) +
    repeat(4, (i) => disk(i % 2 ? 87 : -87, i > 1 ? 63 : -63, -90, 8, 183, light)) +
    box(-64, -56, -90, 128, 112, 12, light) +
    disk(0, 0, -78, 33, 12, accent, accent) +
    beam([0, 0, -66], [0, 0, 20]) +
    disk(0, 0, -21, 43, 13, light, accent) +
    disk(0, 0, -8, 23, 54, steel) +
    disk(0, 0, 46, 36, 39) +
    box(-105, -80, 85, 210, 160, 22, light) +
    repeat(4, (i) => disk(i % 2 ? 87 : -87, i > 1 ? 63 : -63, 107, 9, 6)) +
    disk(0, 0, 107, 35, 13) +
    disk(0, 0, 120, 21, 3, dark);
  const camera = () =>
    box(-100, -84, -110, 200, 168, 12) +
    holes(-98) +
    disk(0, 0, -98, 50, 12) +
    disk(0, 0, -86, 23, 0, dark) +
    repeat(4, (i) => beam([0, 0, 6], [i % 2 ? 52 : -52, i > 1 ? 52 : -52, -97])) +
    path(
      [
        [-52, -52, -97],
        [52, -52, -97],
        [52, 52, -97],
        [-52, 52, -97],
      ],
      '#6eb5ff29',
      accent,
      2,
    ) +
    disk(0, 0, 0, 37, 29, steel, accent) +
    repeat(4, (i) => disk(0, 0, 29 + i * 5, 42, 4, steel)) +
    box(-55, -55, 49, 110, 110, 67, light) +
    repeat(6, (i) => line([55, -30 + i * 10, 66], [55, -30 + i * 10, 95], edge, 2)) +
    disk(0, 0, 116, 16, 11, accent);
  // Illustration générique du site industriel, en projection axonométrique.
  function tower(x, y, scale) {
    const [cx, cy] = point([x, y, -96]);
    return `<g transform="translate(${cx} ${cy}) scale(${scale})" stroke="${edge}" stroke-width="1.25">
      <ellipse rx="87" ry="41" fill="${dark}"/>
      <path d="M-83 -18V0a83 40 0 0 0 166 0v-18" fill="${dark}"/>
      ${repeat(20, (i) => {
        const a = (i * Math.PI) / 20,
          b = ((i + 1) * Math.PI) / 20;
        return (
          '<path d="M' +
          83 * Math.cos(a) +
          ' ' +
          40 * Math.sin(a) +
          'l' +
          83 * (Math.cos(b) - Math.cos(a)) +
          ' ' +
          (40 * (Math.sin(b) - Math.sin(a)) - 18) +
          'v18"/>'
        );
      })}
      <path d="M-83 -18 Q-31 -126 -49 -221H49 Q31 -126 83 -18A83 40 0 0 1 -83 -18Z" fill="${steel}"/>
      ${repeat(13, (i) => {
        const a = (Math.PI * (i + 1)) / 14,
          c = Math.cos(a),
          r = Math.sin(a);
        return `<path d="M${83 * c} ${40 * r - 18}Q${31 * c} ${16 * r - 126} ${49 * c} ${24 * r - 221}" opacity=".43" stroke-width=".8"/>`;
      })}
      <path d="M-66 -58a66 32 0 0 0 132 0M-54 -99a54 26 0 0 0 108 0M-46 -138a46 22 0 0 0 92 0M-44.5 -178a44.5 22 0 0 0 89 0" opacity=".48"/>
      <path d="M-48 -215a48 23 0 0 0 96 0" stroke="${accent}" stroke-width="4"/>
      <ellipse cy="-221" rx="50" ry="24" fill="${light}"/>
      <ellipse cy="-221" rx="45" ry="21" fill="${dark}"/>
    </g>`;
  }
  const plant = () =>
    box(-135, -133, -108, 275, 252, 11) +
    tower(-75, -51, 0.82) +
    tower(-42, 65, 0.95) +
    disk(74, -69, -96, 37, 85, light) +
    disk(74, -69, -11, 37, 6, accent) +
    repeat(16, (i) =>
      disk(74, -69, -5 + 2 * i, 37 * Math.sqrt(1 - (i / 16) ** 2), 2, steel, i % 4 === 0 ? edge : light),
    ) +
    box(42, -30, -96, 90, 119, 60, light) +
    repeat(9, (i) => line([132, -23 + i * 12, -93], [132, -23 + i * 12, -37], light, 2)) +
    box(55, -16, -36, 53, 88, 9, steel) +
    repeat(4, (i) => disk(81, -5 + i * 21, -27, 8, 4, accent)) +
    box(25, 75, -96, 73, 36, 22, light);
  const drawings = [
    plant,
    press,
    () =>
      repeat(5, (i) => page(-102 + i * 14)) +
      beam([-71, -91, -35], [-71, -91, 65]) +
      beam([71, 91, -35], [71, 91, 65]) +
      page(65, true) +
      path(
        [
          [-59, -6, 72],
          [60, -6, 72],
          [60, 15, 72],
          [-59, 15, 72],
        ],
        '#6eb5ff2b',
        accent,
        2,
      ),
    camera,
    () =>
      page(-81, true) +
      box(-101, -10, -81, 202, 18, 8, accent, accent) +
      repeat(2, (i) => box(i ? 92 : -102, -11, -83, 10, 20, 180, light)) +
      box(-102, -11, 97, 204, 20, 17, light) +
      path(
        [
          [-89, 0, -71],
          [89, 0, -71],
          [89, 0, 95],
          [-89, 0, 95],
        ],
        '#6eb5ff44',
        accent,
      ),
    () =>
      box(-93, -93, -85, 186, 186, 165) +
      path(
        [
          [-19, -93, 80],
          [19, -93, 80],
          [19, 93, 80],
          [-19, 93, 80],
        ],
        light,
      ) +
      box(-70, 93, -49, 97, 2, 76, light) +
      repeat(19, (i) => line([-60 + 4.3 * i, 95, -30], [-60 + 4.3 * i, 95, 16], edge, 1 + (i % 3))) +
      line([-85, 96, -12], [65, 96, -12], accent, 3) +
      repeat(7, (i) => line([93, -52 + i * 12, -54], [93, -52 + i * 12, 32], light)),
    () =>
      repeat(4, (i) => page(-91 + i * 13)) +
      box(-83, -94, 56, 166, 188, 4) +
      repeat(5, (i) => box(-68 + i * 29, 0, 60, 21, 61, [19, 36, 22, 57, 79][i], i === 4 ? accent : light)) +
      repeat(3, (i) => line([-65, -68 + i * 17, 61], [39, -68 + i * 17, 61], edge, 2)),
    () =>
      box(-123, -87, -102, 246, 174, 10) +
      repeat(10, (i) =>
        box(i * 23 - 113, -55, -92, 17, 110, 97 + Math.sin(i * 0.72) * 47 + i * 6, i > 6 ? accent : light),
      ) +
      path(
        Array.from({ length: 10 }, (_, i) => [i * 23 - 105, 60, 21 + Math.sin(i * 0.72) * 47 + i * 6]),
        'none',
        accent,
        3,
      ),
    () =>
      box(-75, -130, -48, 150, 260, 18, light) +
      box(-67, -118, -30, 134, 236, 2, dark) +
      repeat(
        3,
        (i) =>
          box(-54, -87 + i * 66, -26 + i * 30, 108, 50, 5, steel, i === 2 ? accent : edge) +
          repeat(2, (j) =>
            line(
              [-42, -70 + i * 66 + j * 12, -20 + i * 30],
              [j ? 13 : 37, -70 + i * 66 + j * 12, -20 + i * 30],
              edge,
              2,
            ),
          ),
      ) +
      disk(0, -107, -28, 3, 1, accent),
  ];
  const layer = (i) =>
    `<g class="layer" data-layer="${i}">${box(-85, -85, i * 59 - 99, 170, 170, 16, 'var(--plate)', 'currentColor')}${holes(i * 59 - 83, 69)}${disk(0, 0, i * 59 - 83, 36, 1, dark, 'currentColor')}${disk(0, 0, i * 59 - 82, 24, 1, steel, 'currentColor')}</g>`;
  const assembly = () =>
    repeat(4, (i) =>
      beam([i % 2 ? 69 : -69, i > 1 ? 69 : -69, -145], [i % 2 ? 69 : -69, i > 1 ? 69 : -69, 147]),
    ) + repeat(4, layer);
  return `<svg viewBox="0 0 600 410" fill="none" stroke-linejoin="round" aria-hidden="true">
    <g opacity=".11">${grid}</g><g class="object">${index === -1 ? assembly() : drawings[index]()}</g>
  </svg>`;
}
