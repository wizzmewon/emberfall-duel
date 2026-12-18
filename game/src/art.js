// Emberfall Duel — original card art. Each creature/spell is a small hand-drawn SVG scene
// built from shapes (no images, no network), tinted by its suit so cards read at a glance.

const S = (inner) => `<svg viewBox="0 0 120 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${inner}</svg>`;
const sky = (a, b) => `<defs><linearGradient id="g${a}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="120" height="84" fill="url(#g${a})"/>`;
const stars = `<circle cx="14" cy="12" r="1.6" fill="#fff8"/><circle cx="98" cy="9" r="1.3" fill="#fff7"/><circle cx="66" cy="16" r="1.1" fill="#fff6"/><circle cx="34" cy="7" r="1" fill="#fff5"/>`;
const ground = (c) => `<path d="M0 70 Q30 60 60 68 T120 66 L120 84 L0 84 Z" fill="${c}"/>`;

export const ART = {
  imp: S(sky('#5e2410', '#2a0f06') + stars +
    `<path d="M44 66 Q40 38 60 30 Q80 38 76 66 Q60 74 44 66Z" fill="#ff7a45"/>
     <path d="M46 34 L36 14 L54 26Z M74 34 L84 14 L66 26Z" fill="#ffb347"/>
     <circle cx="52" cy="46" r="3.4" fill="#2a0f06"/><circle cx="68" cy="46" r="3.4" fill="#2a0f06"/>
     <path d="M50 58 Q60 64 70 58" stroke="#2a0f06" stroke-width="3" fill="none" stroke-linecap="round"/>
     <path d="M76 62 Q96 58 92 40" stroke="#ff7a45" stroke-width="5" fill="none" stroke-linecap="round"/>
     <path d="M92 40 L98 28 L88 30Z" fill="#ffd166"/>` + ground('#1c0a04')),
  hound: S(sky('#4a1e0c', '#200c04') + stars +
    `<ellipse cx="58" cy="56" rx="30" ry="14" fill="#8a4b2a"/>
     <circle cx="88" cy="44" r="13" fill="#a35a32"/><path d="M96 40 L112 46 L97 54Z" fill="#a35a32"/>
     <path d="M80 34 L74 18 L88 28Z" fill="#6e3a1e"/><circle cx="90" cy="42" r="2.6" fill="#ffd166"/>
     <path d="M34 64 L30 78 M48 68 L46 80 M72 68 L74 80 M84 62 L88 78" stroke="#6e3a1e" stroke-width="6" stroke-linecap="round"/>
     <path d="M30 50 Q14 44 16 30" stroke="#ff7a45" stroke-width="6" fill="none" stroke-linecap="round"/>
     <path d="M44 44 Q58 34 74 44 L70 52 Q58 44 48 52Z" fill="#ffb347"/>` + ground('#180903')),
  brute: S(sky('#3d1508', '#180702') + stars +
    `<path d="M34 84 L40 40 Q60 24 80 40 L86 84Z" fill="#5a4038"/>
     <path d="M46 52 L58 62 L48 72 M70 46 L64 58 L76 66" stroke="#ff7a45" stroke-width="3.4" fill="none" stroke-linecap="round"/>
     <circle cx="52" cy="40" r="3" fill="#ffd166"/><circle cx="68" cy="40" r="3" fill="#ffd166"/>
     <path d="M34 48 Q16 56 20 74 L34 70Z M86 48 Q104 56 100 74 L86 70Z" fill="#4a342c"/>
     <path d="M50 26 Q60 12 70 26 Q60 20 50 26Z" fill="#ff7a45"/>` + ground('#120501')),
  phoenix: S(sky('#6e2a10', '#2a0f06') + stars +
    `<path d="M60 74 Q44 54 52 36 Q60 24 68 36 Q76 54 60 74Z" fill="#ffb347"/>
     <path d="M52 44 Q22 30 12 8 Q38 14 54 30Z M68 44 Q98 30 108 8 Q82 14 66 30Z" fill="#ff7a45"/>
     <circle cx="60" cy="32" r="8" fill="#ffd166"/><path d="M66 32 L78 36 L66 40Z" fill="#e85d2a"/>
     <circle cx="62" cy="30" r="2" fill="#2a0f06"/>
     <path d="M54 72 Q48 84 40 82 M60 74 Q60 86 54 84 M66 72 Q72 84 80 82" stroke="#ff7a45" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  flare: S(sky('#7a3410', '#331304') + stars +
    `<circle cx="60" cy="42" r="17" fill="#ffd166"/><circle cx="60" cy="42" r="11" fill="#fff3c4"/>
     <path d="M60 6 L66 24 L54 24Z M60 78 L66 60 L54 60Z M24 42 L42 48 L42 36Z M96 42 L78 48 L78 36Z
            M34 16 L46 30 L38 36Z M86 16 L74 30 L82 36Z M34 68 L46 54 L38 48Z M86 68 L74 54 L82 48Z" fill="#ff7a45"/>`),
  storm: S(sky('#4a2410', '#1c0a04') + stars +
    `<path d="M18 30 Q34 12 54 22 Q66 8 86 18 Q104 24 100 38 Q84 48 60 42 Q34 48 18 30Z" fill="#3a2b33"/>
     <path d="M38 44 L28 66 L40 62 L32 82 L54 54 L42 56 L50 44Z" fill="#ffd166"/>
     <path d="M78 44 L70 62 L80 58 L74 74 L92 52 L82 54 L88 44Z" fill="#ffb347"/>
     <circle cx="24" cy="58" r="2.4" fill="#ff7a45"/><circle cx="102" cy="62" r="2.4" fill="#ff7a45"/><circle cx="60" cy="70" r="2" fill="#ffd166"/>`),
  sprite: S(sky('#0d4a5e', '#06222e') + stars +
    `<path d="M60 18 Q76 40 76 54 Q76 70 60 70 Q44 70 44 54 Q44 40 60 18Z" fill="#7fd8ec"/>
     <circle cx="53" cy="52" r="3" fill="#06222e"/><circle cx="67" cy="52" r="3" fill="#06222e"/>
     <path d="M53 62 Q60 67 67 62" stroke="#06222e" stroke-width="2.6" fill="none" stroke-linecap="round"/>
     <path d="M44 50 Q28 44 24 30 Q40 32 46 42Z M76 50 Q92 44 96 30 Q80 32 74 42Z" fill="#bdeef9" opacity=".85"/>` + ground('#04161e')),
  turtle: S(sky('#0a3d50', '#05202c') + stars +
    `<path d="M22 68 Q26 36 60 32 Q94 36 98 68Z" fill="#1d7a6e"/>
     <path d="M38 44 L52 38 L58 52 L46 60 L34 54Z M66 38 L82 44 L84 58 L70 60 L62 50Z" fill="#27a08c"/>
     <circle cx="104" cy="58" r="9" fill="#5fce7a"/><circle cx="107" cy="55" r="2" fill="#05202c"/>
     <path d="M30 68 L24 80 M88 68 L94 80" stroke="#1d7a6e" stroke-width="7" stroke-linecap="round"/>
     <path d="M50 30 L56 16 L64 28 L72 14 L76 30" stroke="#7fd8ec" stroke-width="4" fill="none" stroke-linejoin="round"/>` + ground('#03141b')),
  serpent: S(sky('#08303f', '#03141c') + stars +
    `<path d="M14 78 Q40 58 58 66 Q84 76 88 48 Q90 28 74 22" stroke="#1d8aa8" stroke-width="15" fill="none" stroke-linecap="round"/>
     <circle cx="72" cy="22" r="11" fill="#27a8c8"/><path d="M80 16 L96 22 L81 30Z" fill="#27a8c8"/>
     <circle cx="74" cy="19" r="2.6" fill="#ffd166"/>
     <path d="M58 52 L50 36 L66 44Z M34 64 L24 50 L40 56Z" fill="#7fd8ec"/>
     <circle cx="26" cy="26" r="3" fill="#bdeef966"/><circle cx="100" cy="52" r="4" fill="#bdeef955"/><circle cx="44" cy="14" r="2.4" fill="#bdeef966"/>`),
  frost: S(sky('#123f57', '#071e2c') + stars +
    `<g stroke="#bdeef9" stroke-width="4" stroke-linecap="round">
       <path d="M60 10 L60 74 M32 26 L88 58 M88 26 L32 58"/>
       <path d="M60 10 L50 22 M60 10 L70 22 M60 74 L50 62 M60 74 L70 62"/>
     </g><circle cx="60" cy="42" r="7" fill="#e8fbff"/>`),
  wave: S(sky('#0d4a5e', '#06222e') + stars +
    `<path d="M4 84 L4 44 Q34 18 62 30 Q96 44 88 66 Q82 80 66 74 Q54 68 62 56 Q68 46 80 52 Q66 34 44 40 Q18 48 16 84Z" fill="#1d8aa8"/>
     <path d="M4 44 Q34 18 62 30 Q88 40 90 58 Q76 40 52 38 Q24 40 10 60Z" fill="#7fd8ec"/>
     <circle cx="98" cy="30" r="3" fill="#bdeef9"/><circle cx="108" cy="44" r="2.4" fill="#bdeef9"/><circle cx="88" cy="18" r="2" fill="#bdeef9"/>`),
  pup: S(sky('#14532d', '#07240f') + stars +
    `<ellipse cx="56" cy="58" rx="27" ry="14" fill="#7a9a5a"/>
     <circle cx="84" cy="46" r="13" fill="#8fb36a"/><path d="M92 42 L106 48 L93 55Z" fill="#8fb36a"/>
     <path d="M76 36 Q68 22 80 18 Q88 28 84 38Z" fill="#5fce7a"/><circle cx="86" cy="44" r="2.6" fill="#07240f"/>
     <circle cx="46" cy="48" r="7" fill="#5fce7a"/><circle cx="62" cy="44" r="5.4" fill="#3f9e57"/><circle cx="34" cy="56" r="5" fill="#3f9e57"/>
     <path d="M36 70 L34 80 M76 70 L78 80" stroke="#7a9a5a" stroke-width="6" stroke-linecap="round"/>` + ground('#051a0a')),
  dryad: S(sky('#1a5c33', '#08280f') + stars +
    `<path d="M60 84 Q54 56 58 40 L62 40 Q66 56 60 84Z" fill="#6e4a2a"/>
     <circle cx="60" cy="30" r="11" fill="#c9e7b8"/>
     <path d="M48 26 Q34 8 20 14 Q32 28 46 32Z M72 26 Q86 8 100 14 Q88 28 74 32Z M60 20 Q60 4 72 2 Q70 16 62 22Z" fill="#5fce7a"/>
     <circle cx="56" cy="30" r="2" fill="#08280f"/><circle cx="64" cy="30" r="2" fill="#08280f"/>
     <path d="M56 52 Q38 48 30 34 M64 52 Q82 48 90 34" stroke="#6e4a2a" stroke-width="5" fill="none" stroke-linecap="round"/>
     <path d="M30 34 L24 26 M90 34 L96 26" stroke="#e8b34b" stroke-width="3.4" stroke-linecap="round"/>` + ground('#051a0a')),
  oak: S(sky('#12452a', '#061f0e') + stars +
    `<path d="M52 84 L56 48 L64 48 L68 84Z" fill="#5a3d22"/>
     <circle cx="60" cy="30" r="24" fill="#2e7d46"/><circle cx="38" cy="40" r="15" fill="#35965a"/><circle cx="82" cy="40" r="15" fill="#35965a"/>
     <circle cx="53" cy="52" r="2.8" fill="#ffd166"/><circle cx="67" cy="52" r="2.8" fill="#ffd166"/>
     <path d="M52 62 Q60 57 68 62" stroke="#3a2812" stroke-width="3" fill="none" stroke-linecap="round"/>
     <path d="M54 58 Q34 54 26 40 M66 58 Q86 54 94 40" stroke="#5a3d22" stroke-width="6" fill="none" stroke-linecap="round"/>` + ground('#04160a')),
  bloom: S(sky('#1a5c33', '#08280f') + stars +
    `<path d="M60 84 Q58 62 60 48" stroke="#3f9e57" stroke-width="5" fill="none"/>
     <path d="M60 66 Q42 62 36 48 Q54 50 60 62Z M60 72 Q78 68 84 54 Q66 56 60 68Z" fill="#5fce7a"/>
     <g fill="#ff9ec4"><circle cx="60" cy="26" r="11"/><circle cx="44" cy="38" r="10"/><circle cx="76" cy="38" r="10"/><circle cx="50" cy="48" r="9"/><circle cx="70" cy="48" r="9"/></g>
     <circle cx="60" cy="38" r="8" fill="#ffd166"/>`),
  growth: S(sky('#14532d', '#07240f') + stars +
    `<path d="M60 84 Q60 54 60 34" stroke="#5fce7a" stroke-width="6" fill="none" stroke-linecap="round"/>
     <path d="M60 58 Q36 54 28 34 Q52 38 60 52Z M60 46 Q84 42 92 22 Q68 26 60 40Z" fill="#5fce7a"/>
     <path d="M60 34 L48 20 L56 20 L60 8 L64 20 L72 20Z" fill="#ffd166"/>` + ground('#051a0a')),
  moth: S(sky('#4a3808', '#201603') + stars +
    `<ellipse cx="60" cy="48" rx="9" ry="20" fill="#e8d9b0"/>
     <path d="M52 38 Q20 16 12 34 Q20 54 52 52Z M68 38 Q100 16 108 34 Q100 54 68 52Z" fill="#c9a84c"/>
     <path d="M52 54 Q30 58 28 72 Q44 74 54 62Z M68 54 Q90 58 92 72 Q76 74 66 62Z" fill="#a8893a"/>
     <circle cx="34" cy="38" r="5" fill="#6b4a08"/><circle cx="86" cy="38" r="5" fill="#6b4a08"/>
     <path d="M56 30 Q48 16 38 14 M64 30 Q72 16 82 14" stroke="#e8d9b0" stroke-width="3" fill="none" stroke-linecap="round"/>
     <circle cx="60" cy="48" r="4" fill="#ffd166"/>`),
  knight: S(sky('#5c430c', '#241a04') + stars +
    `<path d="M44 84 L48 44 L72 44 L76 84Z" fill="#8a93a8"/>
     <path d="M48 44 Q60 30 72 44 L72 54 L48 54Z" fill="#aeb8cc"/>
     <path d="M60 30 Q76 16 92 20 Q78 32 64 36Z" fill="#ff7a45"/>
     <path d="M52 48 L68 48" stroke="#241a04" stroke-width="4" stroke-linecap="round"/>
     <path d="M76 50 L102 26" stroke="#e8eef7" stroke-width="5" stroke-linecap="round"/>
     <path d="M70 58 L80 68" stroke="#e8b34b" stroke-width="5" stroke-linecap="round"/>
     <path d="M60 58 L66 68 L60 78 L54 68Z" fill="#ffd166"/>` + ground('#170f02')),
  oracle: S(sky('#3d2c5e', '#170e2a') + stars +
    `<path d="M38 84 Q42 44 60 34 Q78 44 82 84Z" fill="#4a3870"/>
     <circle cx="60" cy="30" r="13" fill="#d9c9f2"/>
     <path d="M46 28 Q60 8 74 28 L68 18 Q60 12 52 18Z" fill="#2c1f4a"/>
     <circle cx="55" cy="30" r="2.4" fill="#170e2a"/><circle cx="65" cy="30" r="2.4" fill="#170e2a"/>
     <circle cx="60" cy="58" r="11" fill="#7fd8ec" opacity=".9"/><path d="M54 52 Q60 46 66 52" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>
     <path d="M40 60 Q48 66 52 62 M80 60 Q72 66 68 62" stroke="#d9c9f2" stroke-width="5" fill="none" stroke-linecap="round"/>` + ground('#0d0719')),
  starfall: S(sky('#33235c', '#120a26') + stars +
    `<path d="M18 8 L52 52" stroke="#ffd166" stroke-width="5" stroke-linecap="round"/>
     <path d="M52 52 L44 40 L56 42 L50 30 L62 44 L72 38 L64 52 L74 58 L60 60 L62 72 L52 62 L42 70 L46 58Z" fill="#ffd166"/>
     <path d="M78 4 L96 30" stroke="#e8b34b" stroke-width="3.6" stroke-linecap="round"/>
     <path d="M96 30 L90 22 L98 24 L96 14 L104 26 L112 24 L104 32 L110 40 L100 38 L98 48 L94 38 L84 42 L90 34Z" fill="#e8b34b"/>
     <path d="M30 20 L44 44" stroke="#fff3c4" stroke-width="2.6" stroke-linecap="round"/>` + ground('#0a0518')),
};

export const artFor = (card) => ART[card.art] || ART.starfall;
