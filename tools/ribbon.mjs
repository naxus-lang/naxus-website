// Project three connected surfaces into one continuous, folded N.
// Curves share the same parameter across each fold, keeping the edges aligned.
export function ribbon() {
  const p = (n) => Math.round(n * 10) / 10;
  const xy = (x, y) => `${p(x)} ${p(y)}`;
  const points = (u) => {
    const a = Math.sin(Math.PI * u);
    return [
      xy(35 + u * 141, 441 + u * 31 - 21 * a),
      xy(163 + u * 84, 64 - 18 * u - 11 * a),
      xy(385 + u * 86, 438 - 18 * u + 12 * a),
      xy(472 + u * 137, 14 + u * 33 + 21 * a),
    ];
  };
  const gradients = [
    ['#115376', '#54dcca', '#b7ffec', '#26b899'],
    ['#cafff0', '#4dfdc5', '#2ecbc1', '#246986'],
    ['#19639a', '#2797bf', '#44f5d1', '#c0ffe3'],
  ];
  let defs = '',
    shapes = '';
  for (const [i, colors] of gradients.entries()) {
    const down = i === 1;
    defs += `<linearGradient id="c${i}" x1="0" y1="${+!down}" x2="0.45" y2="${+down}">${colors.map((c, j) => `<stop offset="${p(j / 3)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
    let lines = '';
    for (let k = 0; k <= 94; k++) {
      const u = k / 94,
        a = Math.sin(Math.PI * u),
        pts = points(u);
      const ctrl = [
        [xy(77 + 190 * u, 315 - 75 * a), xy(121 + 28 * u, 193 + 93 * a)],
        [
          xy(284 + 179 * u - 86 * a, -12 + 57 * u + 65 * a),
          xy(260 + 150 * u + 93 * a, 507 - 38 * u - 59 * a),
        ],
        [xy(500 - 44 * u, 394 - 95 * a), xy(381 + 181 * u, 91 + 60 * a)],
      ][i];
      const curve = `M${pts[i]}C${ctrl[0]} ${ctrl[1]} ${pts[i + 1]}`;
      const opacity = 0.24 + 0.72 * Math.pow(Math.cos(Math.PI * (u * 1.7 - i * 0.21)), 2);
      lines += `<path d="${curve}" opacity="${opacity.toFixed(2)}" stroke-width="${k % 9 === 0 ? 1.65 : 1.02}"/>`;
    }
    shapes += `<g stroke="url(#c${i})">${lines}</g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-24 -28 690 555" fill="none">
    <defs>${defs}<filter id="light" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter></defs>
    <g id="mesh">${shapes}</g>
    <use href="#mesh" filter="url(#light)" opacity=".36"/>
  </svg>`;
}
