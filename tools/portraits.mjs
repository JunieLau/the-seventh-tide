// Rebuild all six original vector illustrations with `node tools/portraits.mjs`.
// Paths are drawn by hand in a 600 × 750 portrait field. A fixed seed repeats
// the engraving lines, glints and airborne particles identically on each build.
import { writeFileSync } from 'node:fs'

const cast = [
  ['林汐', '020d13', '06343c', '14777b', '52ead2', 'd5fff3'],
  ['陆衡', '100e10', '392822', '955833', 'f5b267', 'fff3d4'],
  ['闻夏', '090817', '2f244e', '7963a2', 'c4a1f8', 'faf1ff'],
  ['阿岚', '100c13', '431e26', 'ab4937', 'ff9550', 'ffe0b2'],
  ['朴恩彩', '070f11', '21372e', '647c41', 'bede6d', 'f3ffcb'],
  ['乔越', '040c1d', '0e2751', '245795', '4abafa', 'dcf8ff'],
]
let ink, deep, mid, tone, light, seed, skin
const r = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
const f = (n) => +n.toFixed(2)
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i / (n - 1), i)).join('')
const path = (d, fill, stroke, w = 1, a = 1, attrs = '') =>
  '<path d="' +
  d +
  '" fill="' +
  (fill || 'none') +
  '"' +
  (stroke ? ' stroke="' + stroke + '" stroke-width="' + w + '"' : '') +
  (a === 1 ? '' : ' opacity="' + f(a) + '"') +
  attrs +
  '/>'
const line = (d, c = tone, w = 1, a = 1, attrs = '') => path(d, null, c, w, a, attrs)
const circle = (x, y, rad, fill = light, a = 1, stroke, w = 1) =>
  '<circle cx="' +
  f(x) +
  '" cy="' +
  f(y) +
  '" r="' +
  f(rad) +
  '" fill="' +
  fill +
  '"' +
  (a === 1 ? '' : ' opacity="' + f(a) + '"') +
  (stroke ? ' stroke="' + stroke + '" stroke-width="' + w + '"' : '') +
  '/>'
const arc = (x, y, rad, c = tone, w = 1, a = 1) => circle(x, y, rad, 'none', a, c, w)
const group = (s, tr, a = 1) =>
  '<g' + (tr ? ' transform="' + tr + '"' : '') + (a === 1 ? '' : ' opacity="' + f(a) + '"') + '>' + s + '</g>'
const clip = (name, d, s) =>
  '<clipPath id="' + name + '">' + path(d, '#fff') + '</clipPath><g clip-path="url(#' + name + ')">' + s + '</g>'
const url = (id) => 'url(#' + id + ')'
const grad = (id, loc, colors, radial = false) => {
  const attrs = radial
    ? 'cx="' + loc[0] + '" cy="' + loc[1] + '" r="' + loc[2] + '"'
    : 'x1="' + loc[0] + '" y1="' + loc[1] + '" x2="' + loc[2] + '" y2="' + loc[3] + '"'
  const tag = radial ? 'radialGradient' : 'linearGradient'
  return (
    '<' +
    tag +
    ' id="' +
    id +
    '" gradientUnits="userSpaceOnUse" ' +
    attrs +
    '>' +
    colors
      .map(([p, c, a = 1]) => '<stop offset="' + p + '" stop-color="' + c + '" stop-opacity="' + a + '"/>')
      .join('') +
    '</' +
    tag +
    '>'
  )
}
const local = (id, c, a) =>
  '<radialGradient id="' +
  id +
  '"><stop stop-color="' +
  c +
  '" stop-opacity="' +
  a +
  '"/><stop offset="1" stop-color="' +
  c +
  '" stop-opacity="0"/></radialGradient>'
const glint = (x, y, size = 2) => circle(x, y, size * 9, url('gleam')) + circle(x, y, size, light, 0.99)
const translated = (x, y, extra = '') => 'translate(' + f(x) + ' ' + f(y) + ') ' + extra
// Draw a fine curved surface between two corresponding cubic paths.
const etch = (a, b, count, c, alpha, width = 1, jitter = 0) =>
  repeat(count, (t) => {
    let P = a.map((v, i) => f(v * (1 - t) + b[i] * t + (r() - 0.5) * jitter))
    return line(
      'M' + P.slice(0, 2) + 'C' + P.slice(2),
      c,
      f(width * (0.4 + r() * 0.9)),
      f(alpha * (0.18 + r() * 0.8)),
    )
  })
const defs = () =>
  '<defs>' +
  grad(
    'fog',
    [398, 312, 473],
    [
      [0, light],
      [0.18, tone],
      [0.42, mid],
      [0.71, deep],
      [1, ink],
    ],
    true,
  ) +
  grad(
    'skin',
    [267, 310, 460, 348],
    [
      [0, ink],
      [0.42, ink],
      [0.75, deep],
      [0.9, mid],
      [0.98, tone],
      [1, light],
    ],
  ) +
  grad(
    'brow',
    [374, 278, 432, 304],
    [
      [0, ink, 0],
      [0.55, ink, 0.7],
      [1, ink],
    ],
  ) +
  grad(
    'jaw',
    [325, 395, 420, 442],
    [
      [0, mid, 0],
      [0.85, mid, 0.65],
      [1, tone, 0.82],
    ],
  ) +
  grad(
    'cheek',
    [414, 340, 81],
    [
      [0, mid, 0.82],
      [1, deep, 0],
    ],
    true,
  ) +
  grad(
    'profile',
    [145, 283, 458, 317],
    [
      [0, mid],
      [0.2, ink],
      [0.56, deep],
      [0.8, tone],
      [1, light],
    ],
  ) +
  grad(
    'locks',
    [188, 173, 373, 401],
    [
      [0, mid],
      [0.22, deep],
      [0.63, ink],
      [1, mid],
    ],
  ) +
  grad(
    'shadow',
    [259, 307, 364, 391],
    [
      [0, ink],
      [0.53, deep],
      [1, ink],
    ],
  ) +
  grad(
    'fabric',
    [115, 528, 471, 656],
    [
      [0, deep],
      [0.32, ink],
      [0.7, deep],
      [1, mid],
    ],
  ) +
  grad(
    'edge',
    [126, 391, 472, 588],
    [
      [0, mid],
      [0.32, deep],
      [0.54, mid],
      [0.89, tone],
      [1, light],
    ],
  ) +
  grad(
    'fade',
    [0, 583, 0, 750],
    [
      [0, ink, 0],
      [1, ink, 0.94],
    ],
  ) +
  grad(
    'ceramic',
    [149, 496, 493, 525],
    [
      [0, mid],
      [0.08, light],
      [0.29, '#ac9480'],
      [0.44, '#f6ebde'],
      [0.64, '#e1cdb2'],
      [0.84, light],
      [1, '#fff'],
    ],
  ) +
  grad(
    'silver',
    [201, 190, 345, 345],
    [
      [0, light],
      [0.3, '#a5b9a4'],
      [0.48, '#667a72'],
      [0.85, '#35463f'],
      [1, deep],
    ],
  ) +
  local('gleam', tone, 0.5) +
  local('aura', light, 0.37) +
  '<pattern id="mesh" patternUnits="userSpaceOnUse" width="5" height="6" patternTransform="rotate(-28)">' +
  circle(1, 1, 0.53, light, 0.55) +
  circle(3.5, 4, 0.63, light, 0.52) +
  '</pattern>' +
  '<pattern id="threads" patternUnits="userSpaceOnUse" width="3" height="7" patternTransform="rotate(-27)">' +
  line('M0 0V7', light, 0.55, 0.48) +
  '</pattern>' +
  '</defs>'

function space() {
  const axis = 307,
    yc = 313
  return (
    path('M0 0H600V750H0Z', url('fog')) +
    circle(421, 305, 203, url('aura')) +
    group(
      repeat(17, (_, i) => arc(axis, yc, 185 + i * 3.3, light, 0.7, i === 2 ? 0.44 : r() * 0.1)) +
        line('M307 71a242 242 0 0 1 242 242', tone, 0.9, 0.37) +
        repeat(186, (t) => {
          let angle = 5.2 * t - 2.9,
            rad = 212
          const p = (l) => [f(axis + l * Math.cos(angle)), f(yc + l * Math.sin(angle))]
          return line('M' + p(rad) + 'L' + p(rad + (r() > 0.92 ? 10 : 2)), light, 0.7, r() * 0.72)
        }) +
        repeat(7, (t) => {
          const a = t * 4 - 2.7
          return glint(axis + 242 * Math.cos(a), yc + 242 * Math.sin(a), r() * 2)
        }),
    ) +
    repeat(45, (t) =>
      line(
        'M-45 ' +
          f(480 + 229 * t) +
          'Q130 ' +
          f(538 - 167 * t) +
          ' 315 ' +
          f(477 + 30 * t) +
          'T645 ' +
          f(337 + 255 * t),
        tone,
        0.6,
        0.08 + 0.17 * r(),
      ),
    ) +
    repeat(345, () => {
      const x = 600 * r(),
        y = 670 * r(),
        s = r() ** 5 * 1.89 + 0.3
      return s > 2 ? glint(x, y, s * 0.78) : circle(x, y, s, r() > 0.6 ? light : tone, r() * 0.78 + 0.11)
    }) +
    path('M0 0H600V750H0Z', url('mesh'), null, 0, 0.09)
  )
}

const eye = (x, y, scale = 1, tilt = 0, old = false) =>
  group(
    path('M-65 -12Q-14 -27 4 -7L17 -1L-1 16L-28 12Z', url('brow')) +
      path('M-69 -20Q-41 -42 5 -21L14 -23L6 -16Q-14 -15 -26 -23Q-45 -30 -69 -20Z', ink) +
      line('M-40 -31Q-12 -27 1 -24L6 -26', tone, 0.9, 0.72) +
      path('M-44 -1Q-4 -6 11 1L16 -1L9 6L-8 9Z', ink) +
      path('M-23 1Q-8 -1 3 2L2 6L-5 7Z', tone) +
      circle(0, 2, 5.1, ink) +
      circle(2, 1, 1.2, light) +
      line('M-27 -6Q-12 -12 11 -5L21 -10M-11 8Q1 12 7 8', tone, 0.95, 0.74) +
      line('M-15 -1Q7 2 21 -4M-6 -2Q12 -2 17 -7', ink, 1.5, 0.95) +
      (old
        ? line('M-43 2l-20 -6M-45 6l-17 1M-39 10l-22 7M-33 9Q-9 25 6 14M-22 17Q-6 26 3 19', ink, 1.2, 0.64)
        : ''),
    translated(x, y, 'rotate(' + tilt + ') scale(' + scale + ')'),
  )
const lip = (x, y, scale = 1, tilt = 0) =>
  group(
    path('M-39 -2C-15 1 -13 -10 -2 -8L3 -3L-1 0L-5 8L-19 6Q-26 0 -39 -2', deep) +
      path('M-38 -1Q-21 -2 -16 -5Q-10 -3 0 -3L2 0Q-15 3 -38 -1Z', ink) +
      line('M-15 6Q-6 7 -3 4M-16 -6L-4 -8', tone, 0.85, 0.92),
    translated(x, y, 'rotate(' + tilt + ') scale(' + scale + ')'),
  )
const nostril = (x, y, size = 1) =>
  group(
    path('M-31 -10Q-36 0 -26 4L-18 2Q-14 4 -2 2L8 -2L-4 -2L-18 -10Z', deep, null, 0, 0.7) +
      path('M-19 2Q-18 -5 1 1Q-2 5 -8 3Z', ink) +
      line('M-23 2Q-22 -3 -17 -5M-19 6L-8 5', tone, 0.75, 0.79),
    translated(x, y, 'scale(' + size + ')'),
  )
const ear = (x, y, size = 1, tilt = -8) =>
  group(
    path('M7 15Q7 -25 -12 -28Q-31 -33 -36 -15Q-40 6 -24 25Q-18 42 -5 36L2 22', url('shadow'), mid, 1.4) +
      path('M-26 -11Q-12 -17 -10 -8L-9 3L-4 8L-12 25L-19 21L-27 -1Z', ink) +
      line('M-31 3Q-36 -27 -14 -24Q3 -18 1 -1M-7 18Q-12 21 -19 14M-12 1L-17 -13L-23 -17', tone, 0.88, 0.64),
    translated(x, y, 'scale(' + size + ') rotate(' + tilt + ')'),
  )
const head = (outline, brow, shades, xy, ns, lp, age) =>
  path(outline, skin, url('profile'), 2) +
  clip(
    'mask',
    outline,
    path(brow, deep, null, 0, 0.48) +
      path(shades, url('jaw')) +
      path('M318 353Q383 307 428 322L442 361L400 377L326 414Z', url('cheek')) +
      path('M321 335Q395 337 411 351Q383 384 318 389Z', url('threads'), null, 0, 0.23) +
      path('M298 185H505V471H298Z', url('mesh'), null, 0, 0.12) +
      eye(...xy, age) +
      nostril(...ns) +
      lip(...lp),
  ) +
  line(outline, url('profile'), 1.35)

function lin() {
  const face = head(
    'M184 371C130 281 196 143 325 166Q433 175 440 283C447 301 436 303 438 315Q440 324 464 352Q470 362 452 364Q444 367 441 376L447 386Q450 390 444 394Q447 399 440 404Q434 410 436 419C442 439 428 450 413 449L369 442Q344 454 356 557L219 590Q247 476 224 404Z',
    'M439 306L418 269L395 262L375 295L400 321L431 319Z',
    'M295 367Q320 426 369 442L422 461L433 433L407 432L367 416Z',
    [414, 309, 0.95, -2],
    [438, 362],
    [444, 394, 0.97, 2],
  )
  const bob =
    'M156 442C174 404 114 376 145 259C172 155 260 139 302 141C353 136 408 161 417 190Q449 218 447 287Q423 253 402 222Q396 246 352 308Q346 326 336 328L321 283Q277 257 273 321L291 395L276 437L258 405Q246 433 223 463L214 435L207 456L194 405L186 448L174 422Z'
  const hair =
    path(bob, ink, url('locks'), 1.5) +
    clip(
      'bob',
      bob,
      path('M92 179L203 223L374 145L246 247L152 278L145 335Z', url('locks'), null, 0, 0.6) +
        etch(
          [393, 176, 290, 97, 120, 162, 146, 408],
          [408, 222, 279, 223, 219, 344, 270, 451],
          65,
          url('locks'),
          0.89,
          1.7,
          17,
        ) +
        etch(
          [311, 144, 395, 143, 418, 179, 447, 279],
          [384, 202, 415, 228, 425, 266, 447, 300],
          22,
          mid,
          0.65,
          0.88,
          11,
        ),
    ) +
    etch(
      [170, 207, 110, 341, 180, 403, 141, 453],
      [252, 224, 179, 332, 212, 414, 213, 455],
      18,
      mid,
      0.95,
      0.75,
      22,
    ) +
    etch(
      [346, 169, 416, 136, 461, 230, 453, 306],
      [370, 187, 427, 254, 415, 280, 396, 326],
      12,
      url('edge'),
      0.98,
      0.85,
      14,
    ) +
    etch(
      [370, 199, 370, 257, 311, 257, 329, 341],
      [406, 191, 422, 256, 352, 295, 375, 344],
      26,
      ink,
      0.98,
      1.7,
      18,
    ) +
    line(
      'M331 253Q299 375 382 389M345 237Q316 349 358 372M426 190Q452 226 452 282M245 149Q139 162 128 295M251 330Q315 449 210 466',
      mid,
      1.2,
      0.74,
    ) +
    line('M351 188Q349 291 383 317M301 202Q336 214 327 308M370 163Q418 181 436 223', ink, 1.3)
  const shell = group(
    path('M-13 33C-77 21 -62 -49 -18 -52C16 -55 54 -42 43 4Q26 48 -5 47L-23 34Z', url('shadow'), tone, 1.4) +
      circle(0, -3, 38, url('gleam')) +
      repeat(30, (t) => {
        let k = t * 5.85
        const pos = (a) => [f(-3 + Math.cos(k + a) * (42 - t * 25)), f(-3 + Math.sin(k + a) * (45 - t * 23))]
        return line('M-2 2Q' + pos(-0.85) + ' ' + pos(0.61), tone, f(2 - 1.2 * t), 0.54 + r() * 0.45)
      }) +
      line('M12 32C-42 46 -70 -26 -19 -44C32 -55 58 14 9 20C-17 24 -22 -8 -6 -12C15 -19 16 6 1 5', light, 1.5) +
      glint(1, 5, 3.6) +
      arc(0, 4, 8, tone, 0.85, 0.96) +
      line('M-33 23L-37 71L-22 134M-28 27L-21 84L-4 134M-12 38L6 107', tone, 1.1, 0.74),
    translated(293, 325, 'rotate(-15)'),
  )
  const hood =
    'M-60 772L-21 708Q0 623 102 578L91 540Q40 476 69 425Q89 388 132 374Q139 372 166 383Q233 369 290 430Q327 480 369 482L427 458Q450 452 452 491L456 539Q474 553 473 583L532 644L572 760Z'
  return (
    group(face + hair + shell, 'rotate(5 310 340)') +
    path(hood, url('fabric'), url('edge'), 2.5) +
    clip(
      'hood',
      hood,
      path('M61 410Q119 346 209 410Q358 534 429 484L452 459L435 603L404 501C301 548 154 402 61 410Z', ink) +
        path('M37 537Q203 532 308 499Q351 484 416 510Q328 456 205 418Q117 412 37 537Z', url('shadow')) +
        path('M32 489Q264 522 340 655L214 597L232 635Q146 552 36 571Z', deep) +
        path('M207 548L321 582Q358 599 401 686L440 749L274 706Z', ink, null, 0, 0.7) +
        etch(
          [47, 454, 198, 423, 286, 435, 409, 514],
          [77, 485, 161, 478, 203, 512, 245, 520],
          14,
          mid,
          0.68,
          0.9,
          26,
        ) +
        etch(
          [66, 517, 193, 497, 292, 557, 319, 575],
          [39, 595, 169, 534, 234, 624, 304, 674],
          11,
          mid,
          0.68,
          0.9,
          30,
        ) +
        line('M77 425Q164 329 334 476L371 491L452 463M355 507L409 497L464 721', tone, 2.3, 0.64) +
        line('M101 582Q194 578 296 660L358 774M459 533L421 578L433 614L474 572', tone, 1.5, 0.77) +
        path('M358 494L409 487L435 596L423 646L391 668Z', url('mesh'), null, 0, 0.6) +
        path('M89 589L159 580L201 593L125 781H-37Z', url('threads'), null, 0, 0.42) +
        line('M398 521L374 529L407 665L438 671L412 610Z', light, 1.2, 0.74) +
        repeat(15, (t) => line('M' + f(390 + 26 * t) + ' ' + f(538 + t * 115) + 'l10 -2', light, 1, 0.8)) +
        repeat(110, () => {
          const x = r() * 485,
            y = 370 + r() * 317
          return line('M' + f(x) + ' ' + f(y) + 'l1 ' + f(1 + r() * 6), light, f(r() * 2), r() * 0.54)
        }),
    ) +
    glint(399, 517) +
    glint(373, 493) +
    glint(154, 385)
  )
}
function lu() {
  const face = head(
    'M198 350Q158 244 234 190C318 133 415 165 427 238L447 292Q450 300 438 308L475 361Q478 371 453 370L449 378L453 392L450 397L451 405L445 415L449 435Q447 458 434 462L364 461L372 547L201 539L218 392Z',
    'M435 282L450 293L440 306L443 334L401 325L366 281L404 269Z',
    'M283 367L318 435L364 461L434 462L442 447L381 430L307 390Z',
    [412, 313, 1.1, -6],
    [447, 367, 1.23],
    [449, 398, 1.13, 4],
    true,
  )
  const coif =
    'M203 416Q187 359 161 342L164 336Q145 324 133 285L143 290C112 248 146 230 132 198L125 189Q153 184 152 166Q138 161 129 136Q163 144 188 133Q230 111 285 121Q370 91 420 125L435 122Q435 131 421 136Q450 145 456 133Q454 146 438 151Q466 167 430 190L419 217C405 207 357 241 359 260L335 294L330 335L313 322L305 288L268 305L249 356Z'
  const hair =
    path(coif, ink, mid, 1.3) +
    clip(
      'coif',
      coif,
      etch(
        [442, 124, 349, 78, 268, 152, 110, 128],
        [416, 212, 301, 193, 354, 247, 116, 224],
        37,
        url('edge'),
        0.68,
        1.2,
        11,
      ) +
        etch(
          [410, 215, 312, 204, 316, 273, 115, 229],
          [304, 312, 243, 375, 208, 402, 156, 338],
          39,
          url('locks'),
          0.87,
          2,
          13,
        ) +
        path('M147 314L364 243L299 387L207 406Z', url('mesh'), null, 0, 0.43),
    ) +
    etch(
      [391, 115, 312, 60, 243, 179, 140, 103],
      [442, 139, 393, 69, 299, 155, 121, 136],
      6,
      url('locks'),
      0.92,
      1,
      12,
    ) +
    etch([128, 158, 181, 197, 93, 224, 153, 286], [183, 162, 153, 219, 101, 239, 176, 307], 9, mid, 0.8, 0.92, 27) +
    line(
      'M425 186Q390 181 352 222M414 120Q480 123 438 179M216 163Q119 171 108 118M195 296Q261 279 312 253',
      tone,
      1,
      0.86,
    )
  const details =
    ear(298, 319, 1.15) +
    line(
      'M353 355L396 335L412 337M349 366L405 346M292 382L313 430L357 446M379 245L425 250M416 264L428 265M404 377L423 395L426 409M425 417L438 416M437 363L434 350L441 331',
      mid,
      1.4,
      0.73,
    ) +
    path('M368 323L399 337L348 360L327 376L335 338Z', ink, null, 0, 0.35) +
    path('M298 360L372 426L446 421L457 454L369 468L290 424Z', url('mesh'), null, 0, 0.54) +
    group(
      repeat(3, (_, j) => line('M-6 ' + j * 5 + 'l15 -4', light, 1.6)),
      translated(295, 354),
    ) +
    glint(303, 350, 1.3)
  let collar = ''
  for (let i = 0; i < 4; i++) {
    const y = 378 + i * 35,
      left = 188 - i * 18,
      y2 = 467 + i * 29,
      right = 376 + i * 24
    const plate =
      'M' +
      left +
      ' ' +
      y +
      'Q219 ' +
      (y - 14) +
      ' ' +
      right +
      ' ' +
      y2 +
      'L' +
      (right + 6) +
      ' ' +
      (y2 + 48) +
      'Q272 ' +
      (y + 40) +
      ' ' +
      (left - 9) +
      ' ' +
      (y + 58) +
      'Z'
    collar +=
      path(plate, ink, tone, 1.2) +
      group(path(plate, url('ceramic'), light, 1.5), 'translate(1 -6)', 1 - i * 0.115) +
      clip(
        'plate' + i,
        plate,
        path('M130 368H394L442 708L220 690Z', url('threads'), null, 0, 0.46) +
          line('M241 389L301 590M246 389L306 590', mid, 1.4, 0.72),
      ) +
      glint(right, y2 - 3, 1.45)
  }
  return (
    group(face + hair + details, 'rotate(-4 280 298)') +
    path('M-12 750L32 607L164 504L236 476L389 499L467 583L533 619L609 760Z', url('fabric'), url('edge'), 2) +
    collar +
    path('M-29 777L-17 647L135 497Q172 486 219 536L408 750Z', url('shadow'), url('edge'), 2) +
    path('M183 510L403 691L461 754H409Z', url('ceramic'), light, 1.9) +
    path('M360 590L454 527L468 598L522 756L458 754Z', ink, tone, 1.9) +
    line('M362 591L457 532L521 756M367 602L452 546L515 756M176 526L21 679L8 770', light, 1.4) +
    line('M221 566L286 648L249 702L184 619ZM261 618L242 646L222 618L241 593Z', tone, 1.45) +
    glint(242, 618, 3.1) +
    glint(461, 548)
  )
}

function wen() {
  const face = head(
    'M205 373Q145 298 205 220Q263 130 354 176Q419 192 429 271Q436 294 434 313L459 354Q461 365 441 364L435 373L440 383L436 389L437 394L431 402Q427 405 430 418Q438 442 415 445Q378 445 351 433Q329 466 343 583L204 570Q260 473 238 395Z',
    'M432 272Q408 289 370 248L368 305L388 325L436 318Z',
    'M279 361Q303 411 354 442L424 455L432 435Q366 425 332 386Z',
    [410, 306, 0.99, 2],
    [433, 360, 0.9],
    [436, 389, 1, 4],
  )
  const coil = (cx, cy, rad, rot) =>
    group(
      circle(0, 0, rad, ink, 1, mid, 1.35) +
        repeat(39, (t) =>
          group(
            line(
              'M-' + f(rad * 0.97) + ' 0Q-' + f(rad * 0.58) + ' ' + f(rad * 0.64) + ' 3 6T' + f(rad) + ' 0',
              url('locks'),
              f(r() + 0.75),
              0.91,
            ) + line('M-' + rad + ' 0Q-' + f(rad * 0.64) + ' ' + f(rad * 0.63) + ' -11 4', tone, 0.76, 0.51 * r()),
            'rotate(' + f(t * 355) + ')',
          ),
        ) +
        arc(0, 0, rad * 0.72, mid, 3, 0.41) +
        arc(0, 0, rad * 0.68, light, 0.88, 0.89),
      translated(cx, cy, 'rotate(' + rot + ')'),
    )
  const braids =
    'M235 409Q175 381 146 294Q127 203 215 152Q323 114 404 198L415 225Q381 197 321 269L304 316L282 279L238 329L272 389Z'
  const hair =
    coil(177, 184, 59, 26) +
    coil(227, 146, 84, 80) +
    path(braids, ink, url('edge'), 1.6) +
    clip(
      'braids',
      braids,
      etch(
        [419, 219, 366, 138, 204, 136, 157, 209],
        [304, 326, 246, 218, 253, 220, 166, 167],
        48,
        mid,
        0.85,
        1.3,
        22,
      ) +
        etch(
          [312, 302, 197, 266, 221, 240, 141, 234],
          [289, 412, 178, 419, 147, 324, 150, 248],
          33,
          mid,
          0.82,
          1.4,
          17,
        ),
    ) +
    repeat(22, (t) =>
      group(
        path('M-14 -4Q-5 -13 10 -4Q7 4 -3 6L-2 -2Q-12 -3 -14 -4Z', ink, tone, 0.9) + line('M-8 -6L5 0', mid, 1.3),
        translated(147 + t * 168, 185 - 42 * Math.sin(t * 2.8), 'rotate(' + f(t * 80 - 42) + ')'),
      ),
    ) +
    line(
      'M374 174Q433 216 394 262Q369 281 394 302M378 196Q413 207 383 263Q367 279 381 292M172 326Q215 376 189 431M161 315Q213 379 168 418',
      mid,
      1.15,
    ) +
    line('M127 123L306 155M121 125L305 158', light, 1.25) +
    glint(129, 123, 3.6)
  const body = 'M-12 760L32 627Q56 561 176 521L233 451L342 478L363 525Q480 563 529 676L574 766Z'
  return (
    path('M206 402Q306 366 387 404L388 527L201 545Z', ink, mid, 1.35) +
    group(
      face +
        hair +
        ear(291, 313, 0.96) +
        path('M283 343L268 394L282 434L294 389Z', url('locks'), tone, 1.3) +
        glint(282, 361, 3),
      'rotate(-8 308 332)',
    ) +
    path(body, url('fabric'), url('edge'), 1.9) +
    clip(
      'body',
      body,
      path('M52 622L348 485L559 683L421 738L287 543L204 754L74 731Z', url('mesh'), null, 0, 0.43) +
        etch(
          [108, 512, 195, 602, 194, 634, 171, 754],
          [212, 538, 378, 613, 418, 705, 491, 791],
          42,
          mid,
          0.78,
          1.2,
          7,
        ),
    ) +
    repeat(7, (t, j) =>
      group(
        path('M206 402C272 437 364 452 387 404Q410 429 373 442Q319 469 200 424Z', url('edge'), light, 0.75, 0.62) +
          line('M206 402C272 437 364 452 387 404', tone, 1.35) +
          line('M207 417C274 453 343 453 381 433', light, 0.8, 0.95) +
          (j === 3 ? glint(385, 428, 4) : ''),
        translated(-t * 15, t * 112) + 'skewX(' + f(t * 3) + ')',
      ),
    ) +
    repeat(23, (t, j) => {
      const x = f(201 + t * 192),
        y = f(482 + 42 * Math.sin(t * 2.9)),
        h = f(101 + Math.sin(t * 9) * 37 + r() * 90)
      return (
        line('M' + x + ' ' + y + 'v' + h, tone, f(0.5 + r()), r() * 0.72 + 0.28) +
        (j % 2 ? arc(x, y + h, 3, tone) : glint(x, y + h, 1.85))
      )
    }) +
    line('M388 442L406 481L391 538L410 649M393 451L413 480L396 546L426 676', light, 1.2, 0.91) +
    glint(389, 535)
  )
}
function lan() {
  const face = head(
    'M175 336C128 215 252 130 378 179Q435 215 432 290Q432 304 425 312Q426 319 452 342Q470 355 459 364L440 370Q437 372 440 379C451 383 457 391 447 396Q454 403 439 411Q435 414 439 422C444 441 430 456 407 456L340 448Q326 476 349 575L189 549Q235 440 194 385Z',
    'M388 273Q415 291 447 286L430 338L385 323Z',
    'M282 372Q309 421 342 448L402 458L438 442L410 445L345 417Z',
    [409, 309, 1.12, -4],
    [433, 364, 1.29],
    [446, 396, 1.18, -5],
  )
  const curls = repeat(87, (t) => {
    const a = 4.21 - t * 3.76,
      radius = f(14 + r() * 21),
      x = 275 + Math.cos(a) * 148,
      y = 247 - Math.sin(a) * 113
    return group(
      circle(0, 0, radius, ink, 1, deep, 0.8) +
        line(
          'M0 -7C12 -3 7 12 -5 9C-27 6 -' +
            radius +
            ' -' +
            radius +
            ' 5 -' +
            radius +
            'Q' +
            radius +
            ' -' +
            radius +
            ' ' +
            radius +
            ' 0',
          mid,
          1.25,
          0.99,
        ) +
        arc(0, -4, radius * 0.73, tone, 0.7, r() * 0.43),
      translated(x + r() * 34 - 16, y + r() * 35 - 27, 'rotate(' + f(t * 498) + ')'),
    )
  })
  const hair =
    path('M175 366Q79 247 149 151C224 99 372 79 417 206L370 219L338 244L331 298L302 316L278 338L259 379Z', ink) +
    repeat(50, (t) =>
      group(
        circle(0, 0, 22, ink, 1, deep, 1.2) +
          line('M0 -8C2 -5 -7 -3 -4 5C2 11 16 -3 7 -11C-12 -31 -29 4 -13 13', mid, 1.26, 0.71),
        translated(162 + r() * 190, 158 + r() * 101, 'rotate(' + f(t * 408) + ')'),
      ),
    ) +
    curls +
    path('M146 327L305 263L279 358L246 369L183 386Z', url('mesh'), null, 0, 0.54)
  const visor =
    path(
      'M268 296L461 256Q485 253 478 285L467 319Q466 337 441 338L369 340L339 310L268 308Z',
      url('locks'),
      tone,
      1.5,
      0.8,
    ) +
    path('M337 281L466 256L449 335L371 338Z', tone, null, 0, 0.18) +
    line('M265 297L464 257Q482 259 476 286L468 307M353 279L375 332L461 325M264 305L324 295', light, 1.8) +
    repeat(14, (t) => line('M' + f(340 + 120 * t) + ' ' + f(289 - t * 24) + 'l2 ' + f(t * 6 + 1), light, 1.45)) +
    path('M425 269L448 264L401 327L381 329Z', light, null, 0, 0.18) +
    path('M389 276L402 273L373 306L368 300Z', light, null, 0, 0.45) +
    glint(377, 331, 2.6) +
    glint(461, 256, 1.9)
  const drape =
    'M-29 670L59 555L105 531L140 468L169 420L202 409L224 453L373 482L396 457L416 464L458 544L565 621L610 720V763H-34Z'
  const holes = repeat(9, (_, j) =>
    repeat(9, (t, i) => {
      const x = 38 + i * 50 + (j % 2) * 24,
        y = 538 + j * 30
      return group(
        path('M0 -15L17 11L-17 10Z', ink, tone, 0.84, 0.76),
        translated(
          x,
          y + Math.sin(i * 1.33) * 16,
          'rotate(' + f(i * 4 - 16) + ') scale(' + f(0.58 + r() * 0.54) + ')',
        ),
      )
    }),
  )
  return (
    path('M160 452Q189 381 249 395L335 456L405 471L366 518L227 496Z', ink, mid, 1.35) +
    group(
      face +
        hair +
        ear(306, 315, 1.16) +
        visor +
        arc(305, 351, 11, light, 2.8) +
        glint(309, 362, 1.8) +
        line('M300 362L277 388L264 380L258 422M205 378L204 417M393 394Q412 402 428 402', tone, 1.2),
      'rotate(-3 308 327)',
    ) +
    path(drape, url('fabric'), url('edge'), 2.4) +
    clip(
      'cape',
      drape,
      path('M216 396L282 462Q391 500 407 443L499 539L414 607L280 514L199 462Z', ink) +
        path('M69 492L320 555L407 604L528 519L615 617L540 720L354 731L289 661L-50 528Z', mid) +
        path('M93 464Q203 558 300 553L391 607L385 714L112 663L-3 673L19 571Z', url('edge')) +
        holes +
        path('M171 383L220 459L383 498L420 401L409 552L324 591L249 526L95 474Z', url('shadow'), tone, 2.3) +
        path('M281 547L446 481L440 551L348 620L327 615Z', url('fabric'), tone, 2) +
        path('M319 594L396 558L496 731L368 733Z', ink, light, 1.5) +
        line('M130 485L240 518L326 584L364 568M165 408L199 469L342 514M480 535L410 594L443 656', tone, 2.6) +
        repeat(24, (t) =>
          line('M' + f(295 + t * 132) + ' ' + f(558 - t * 58) + 'l8 17', tone, f(0.8 + r() * 1.65), 0.83),
        ) +
        arc(375, 614, 22, tone, 1.5) +
        arc(375, 614, 14, light, 1.8) +
        glint(375, 614, 4),
    ) +
    glint(416, 462, 2.4)
  )
}
function park() {
  const face = head(
    'M161 323Q113 208 227 165Q390 115 430 248Q439 268 434 288Q441 295 433 302Q432 323 450 345Q464 366 451 367L435 370L429 381L435 393L430 397L432 404L428 412L432 428Q442 456 408 452L348 447L331 460L334 566L183 530Q224 430 194 398Z',
    'M421 274L440 296L439 313L395 334L371 285Z',
    'M306 385Q307 421 346 448L412 463L425 443L375 436Z',
    [407, 309, 0.93, 6],
    [432, 367, 0.97],
    [431, 397, 0.94, 6],
    true,
  )
  const wrinkles =
    line(
      'M399 370Q390 390 402 400Q406 408 398 420M403 372Q396 390 406 401M400 423L414 435M387 251Q404 247 423 254M394 262Q410 258 424 262M405 269L428 271M370 317L355 323M366 326L346 335M375 328L352 349M421 328Q414 337 396 340M389 336Q370 365 353 370M320 387L346 418Q351 424 375 427M349 377Q378 369 388 348',
      ink,
      1.32,
      0.64,
    ) +
    line(
      'M404 378Q396 395 410 402M371 331L357 345M405 343L418 336M391 265L416 267M377 324L368 333',
      tone,
      0.9,
      0.67,
    ) +
    circle(397, 353, 1.35, ink, 0.8)
  const cap =
    'M191 400Q158 353 142 302C112 144 274 95 378 169L404 192L416 225Q389 219 377 205C365 237 329 256 310 267L292 314L272 316L246 353Q215 361 232 393Q207 387 191 400Z'
  const hair =
    group(
      circle(133, 318, 79, url('shadow'), 1, mid, 2) +
        repeat(32, (t) =>
          group(
            path('M-76 0Q-17 -63 69 0Q48 48 -76 0', deep, light, 0.79, 0.65),
            translated(133, 318, 'rotate(' + f(354 * t) + ')'),
          ),
        ) +
        arc(133, 318, 53, tone, 2.5) +
        arc(133, 318, 57, light, 1.1) +
        line('M53 325Q46 263 98 246M73 344Q147 382 163 308M115 370Q139 349 160 349', light, 1.2),
      'rotate(-28 134 321)',
    ) +
    path(cap, url('silver'), light, 1.52) +
    clip(
      'cap',
      cap,
      etch(
        [407, 172, 304, 73, 123, 163, 151, 310],
        [393, 197, 344, 248, 223, 258, 112, 253],
        65,
        ink,
        0.82,
        1.76,
        20,
      ) +
        etch(
          [405, 181, 307, 72, 123, 159, 149, 309],
          [375, 183, 333, 249, 242, 282, 133, 266],
          59,
          light,
          0.97,
          1.25,
          21,
        ) +
        etch(
          [320, 248, 236, 307, 190, 272, 125, 267],
          [253, 414, 228, 330, 185, 341, 158, 305],
          43,
          light,
          0.9,
          1.44,
          16,
        ) +
        path('M214 201L226 285L197 379L109 368L107 228Z', url('mesh'), null, 0, 0.48),
    ) +
    etch(
      [333, 155, 365, 187, 376, 259, 416, 260],
      [356, 152, 413, 167, 419, 196, 435, 244],
      12,
      light,
      0.82,
      1.4,
      19,
    ) +
    line(
      'M346 154Q270 106 190 152M181 192Q135 166 158 108M348 186Q363 264 282 307M317 259Q241 350 215 288M291 250Q236 347 252 382',
      light,
      0.88,
      0.88,
    ) +
    etch(
      [175, 309, 195, 347, 193, 390, 241, 396],
      [241, 310, 238, 347, 192, 377, 248, 385],
      15,
      light,
      0.65,
      1.23,
      12,
    ) +
    line('M115 221L164 318L220 419M119 219L169 313L225 416', tone, 2.35) +
    glint(116, 216, 3.8)
  const mantle = 'M-25 750L9 612L121 530L158 480L298 526L425 489L470 566L554 616L596 760Z'
  const pleat = repeat(33, (t, i) => {
    const a = 2.63 * (1 - t) + 0.28
    const at = (radius, height, phase) => [
      f(286 + Math.cos(a + phase) * radius),
      f(403 + Math.sin(a + phase) * height),
    ]
    const fold =
      'M' +
      at(193, 102, 0.065) +
      'L' +
      at(169, 112, 0) +
      'L' +
      at(216, 248, -0.012) +
      'L' +
      at(244, 251, 0.054) +
      'Z'
    const reverse =
      'M' +
      at(193, 102, 0.065) +
      'L' +
      at(180, 121, 0.094) +
      'L' +
      at(215, 250, 0.106) +
      'L' +
      at(244, 251, 0.054) +
      'Z'
    return (
      path(reverse, mid, tone, 0.7, 0.92) +
      path(fold, deep, tone, 1.3, 0.96) +
      path(fold, url('threads'), null, 0, 0.45) +
      line('M' + at(193, 102, 0.065) + 'L' + at(244, 251, 0.054), light, i % 3 ? 1.15 : 2.45, 0.63)
    )
  })
  const seeds = repeat(6, (t, i) => {
    const x = 119 + t * 349,
      y = 557 + Math.sin(t * 3) * 83
    return group(
      path('M-16 -33Q0 -39 16 -33L19 36Q0 51 -19 36Z', url('locks'), tone, 1.36, 0.92) +
        line('M-14 -25H13M11 -20L13 32M-15 29L-14 5', light, 0.84, 0.85) +
        circle(0, 6, 29, url('gleam')) +
        repeat(4, (u) =>
          group(
            path('M-3 7Q-15 -9 1 -12C8 -13 10 7 -3 7Z', tone, light, 1.7),
            translated(Math.sin(u * 9) * 8, -12 + u * 36, 'rotate(' + f(r() * 104) + ') scale(.57)'),
          ),
        ) +
        glint(4, 24, 1.8),
      translated(x, y, 'rotate(' + f((0.5 - t) * 80) + ')'),
    )
  })
  return (
    path('M99 438Q114 394 200 401L322 471L427 458L448 436L461 503L355 586H172Z', ink, mid, 1.6) +
    group(
      face + wrinkles + hair + ear(276, 318, 1.03) + circle(275, 351, 6, tone) + glint(274, 349, 2.6),
      'rotate(3 310 324)',
    ) +
    path(mantle, url('fabric'), tone, 1.9) +
    clip(
      'mantle',
      mantle,
      etch([91, 453, 97, 552, 27, 641, -3, 749], [341, 395, 486, 481, 540, 524, 604, 702], 48, mid, 0.91, 1.3, 23),
    ) +
    pleat +
    path('M79 499Q255 786 485 512L481 547Q290 808 90 545Z', deep, tone, 1.5) +
    seeds
  )
}
function qiao() {
  const face = head(
    'M191 361C118 251 218 136 340 164C402 181 426 214 431 264L445 298L438 311Q447 332 472 357Q476 368 445 371L446 386L452 394L448 401L449 408L443 417L449 438L441 454L403 464L365 458L365 535L189 567L208 421Z',
    'M383 266L418 281L452 293L441 326L420 332L349 292Z',
    'M282 361L312 420L367 458L408 464L442 452L453 432L401 445L313 398Z',
    [411, 314, 1.07, -5],
    [446, 367, 1.16],
    [447, 400, 1.05, 4],
  )
  const shave =
    'M209 402L186 382C174 367 123 312 150 228Q181 127 305 138C364 143 410 171 427 216L402 240L350 226L335 283L320 298L317 342L301 328L261 344L244 381Z'
  const beard = 'M304 332L319 342L332 375L385 410L444 418L447 443L438 454L400 464L363 457L310 422L286 373Z'
  const hair =
    path(shave, ink, mid, 1.64) +
    clip(
      'shave',
      shave,
      path('M116 106H460V408H116Z', url('mesh'), null, 0, 0.62) +
        etch(
          [206, 164, 259, 96, 368, 133, 449, 208],
          [110, 316, 160, 259, 291, 295, 323, 366],
          29,
          mid,
          0.53,
          1.77,
          26,
        ) +
        path('M123 285L349 234L314 304L135 369Z', url('fabric'), null, 0, 0.4) +
        line('M137 287L242 289L302 249L348 252M139 294L244 297L306 257L352 260', tone, 1.98, 0.89),
    ) +
    path(beard, ink, null, 0, 0.52) +
    path(beard, url('mesh'), null, 0, 0.81) +
    line(
      'M324 361L352 397L391 419M368 347L401 331L423 334M389 359L407 349M411 281L416 294M416 295L432 326L432 345',
      mid,
      1.43,
    ) +
    ear(293, 318, 1.11)
  const vest = 'M-16 785L17 598L108 543L142 412L196 390L231 435L369 492L406 469L487 581L546 621L596 769Z'
  const panel = 'M81 551L119 477L251 512L379 739L247 778L159 623Z'
  const fins = repeat(10, (t) =>
    group(
      path('M0 0L71 -13L110 -3L108 10L65 9L0 17Z', url('fabric'), tone, 0.87) +
        line('M4 4L75 -10L108 -1', light, 1.36, 0.76),
      translated(136 + t * 71, 525 + t * 184, 'rotate(15)'),
    ),
  )
  const tube = repeat(8, (t, i) => {
    const d =
      'M' +
      f(263 - 39 * t) +
      ' ' +
      f(340 - t * 17) +
      'C' +
      f(193 - 49 * t) +
      ' 326 ' +
      f(220 - 78 * t) +
      ' 460 ' +
      f(295 - 75 * t) +
      ' 515L' +
      f(414 - 84 * t) +
      ' ' +
      f(588 + 69 * t)
    return line(d, deep, 6) + line(d, tone, 2.7) + line(d, light, 1) + glint(414 - 84 * t, 588 + 69 * t, 1.73)
  })
  return (
    path('M154 444L176 400L240 391L358 471L402 473L354 506Z', deep, mid, 1.7) +
    group(face + hair, 'rotate(3 314 331)') +
    path(vest, url('fabric'), url('edge'), 2.2) +
    clip(
      'vest',
      vest,
      path('M118 393L180 366L249 430L358 472L409 442L469 552L425 606L285 523L150 460Z', ink, tone, 1.6) +
        path('M386 508L427 473L488 551L459 571L444 608Z', url('mesh')) +
        path('M54 531L234 447L399 596L407 692L235 781L23 679Z', ink, mid, 2) +
        line('M375 471L448 615L439 657L502 744M389 458L467 611L454 655L538 751', tone, 1.82) +
        path(panel, deep, tone, 1.88) +
        path(panel, url('threads'), null, 0, 0.55) +
        fins +
        line('M134 480L301 739M86 565L211 742M484 596L505 616L540 706', tone, 1.54) +
        line('M445 518L406 565L458 600L497 568', light, 1.54),
    ) +
    tube +
    path('M263 366L224 351L210 314L246 305Z', ink, tone, 1.34) +
    arc(239, 330, 19, tone, 1.4) +
    arc(239, 330, 13, light, 1.43) +
    glint(239, 330, 4.1) +
    line('M264 358L209 305L201 258', light, 1.5, 0.86) +
    glint(201, 258, 2.75) +
    glint(454, 586, 2.5)
  )
}
const portraits = [lin, lu, wen, lan, park, qiao]
for (const [i, draw] of portraits.entries()) {
  const [name, ...colors] = cast[i]
  ;[ink, deep, mid, tone, light] = colors.map((c) => '#' + c)
  skin = url('skin')
  seed = 24175 + i
  const art = space() + draw() + path('M0 0H600V750H0Z', url('fade'))
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750" width="600" height="750" stroke-linejoin="round" stroke-linecap="round"><title>' +
    name +
    '</title>' +
    defs() +
    group(art, i % 2 ? 'translate(600 0) scale(-1 1)' : '') +
    '</svg>\n'
  writeFileSync(new URL('../assets/p' + (i + 1) + '.svg', import.meta.url), svg)
}
