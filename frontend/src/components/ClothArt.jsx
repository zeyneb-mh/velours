// Illustrations vectorielles des vêtements : une forme par type, colorée selon la teinte choisie.
import { tint } from '../utils/format.js';

const S = 'rgba(0,0,0,.16)'; // ombre
const L = 'rgba(255,255,255,.22)'; // reflet

const shapes = {
  tshirt: (c) => (<>
    <path d="M70 40 L100 52 L130 40 L172 62 L160 98 L140 90 L140 200 L60 200 L60 90 L40 98 L28 62 Z" fill={c} />
    <path d="M86 45 Q100 62 114 45" fill="none" stroke={S} strokeWidth="5" />
    <path d="M60 90 L60 200 L72 200 L72 96 Z" fill={S} />
  </>),
  shirt: (c) => (<>
    <path d="M72 38 L100 48 L128 38 L170 60 L162 140 L144 136 L140 204 L60 204 L56 136 L38 140 L30 60 Z" fill={c} />
    <path d="M100 48 L86 36 L72 38 L84 64 Z M100 48 L114 36 L128 38 L116 64 Z" fill={L} />
    <path d="M100 50 V204" stroke={S} strokeWidth="3" />
    {[80, 105, 130, 155, 180].map((y) => <circle key={y} cx="106" cy={y} r="3" fill={S} />)}
    <rect x="116" y="84" width="20" height="18" rx="2" fill="none" stroke={S} strokeWidth="3" />
  </>),
  hoodie: (c) => (<>
    <path d="M66 52 Q100 6 134 52 L174 74 L164 176 L146 172 L144 206 L56 206 L54 172 L36 176 L26 74 Z" fill={c} />
    <path d="M76 56 Q100 22 124 56 Q100 80 76 56 Z" fill={S} />
    <path d="M92 70 L90 108 M108 70 L110 108" stroke={L} strokeWidth="4" strokeLinecap="round" />
    <path d="M72 150 H128 L120 182 H80 Z" fill={S} />
  </>),
  sweater: (c) => (<>
    <path d="M70 40 Q100 56 130 40 L172 64 L166 186 L148 182 L146 204 L54 204 L52 182 L34 186 L28 64 Z" fill={c} />
    <path d="M82 42 Q100 66 118 42" fill="none" stroke={S} strokeWidth="7" />
    <path d="M54 190 H146 M34 178 L52 176 M166 178 L148 176" stroke={S} strokeWidth="6" />
    {[80, 100, 120].map((x) => <path key={x} d={`M${x} 90 L${x + 10} 110 L${x} 130`} fill="none" stroke={L} strokeWidth="3" />)}
  </>),
  jeans: (c) => (<>
    <path d="M58 30 H142 L150 210 H110 L100 92 L90 210 H50 Z" fill={c} />
    <path d="M58 30 H142 V44 H58 Z" fill={S} />
    <path d="M100 44 V92" stroke={S} strokeWidth="3" />
    <path d="M66 50 Q80 66 92 52 M134 50 Q120 66 108 52" fill="none" stroke={L} strokeWidth="3" />
  </>),
  shorts: (c) => (<>
    <path d="M52 50 H148 L160 150 H112 L100 102 L88 150 H40 Z" fill={c} />
    <path d="M52 50 H148 V64 H52 Z" fill={S} />
    <rect x="44" y="96" width="24" height="26" rx="3" fill={S} /><rect x="132" y="96" width="24" height="26" rx="3" fill={S} />
  </>),
  dress: (c) => (<>
    <path d="M80 30 L88 30 L92 60 L108 60 L112 30 L120 30 L126 88 L166 210 H34 L74 88 Z" fill={c} />
    <path d="M74 88 Q100 100 126 88 L128 98 Q100 112 72 98 Z" fill={S} />
    <path d="M70 150 Q100 140 130 150 M58 186 Q100 174 142 186" fill="none" stroke={L} strokeWidth="4" />
    {[[90, 130], [118, 162], [80, 192], [124, 120], [100, 172]].map(([x, y]) => <circle key={x + y} cx={x} cy={y} r="5" fill={L} />)}
  </>),
  skirt: (c) => (<>
    <path d="M66 50 H134 L168 196 H32 Z" fill={c} />
    <path d="M66 50 H134 V66 H66 Z" fill={S} />
    <path d="M84 66 L70 196 M116 66 L130 196" stroke={L} strokeWidth="4" />
  </>),
  blazer: (c) => (<>
    <path d="M70 34 L100 44 L130 34 L172 58 L166 190 L148 186 L146 210 L54 210 L52 186 L34 190 L28 58 Z" fill={c} />
    <path d="M70 34 L100 130 L84 140 L64 60 Z M130 34 L100 130 L116 140 L136 60 Z" fill={S} />
    <circle cx="100" cy="150" r="4" fill={S} /><circle cx="100" cy="170" r="4" fill={S} />
    <path d="M60 160 H86 M114 160 H140" stroke={S} strokeWidth="4" />
  </>),
  jacket: (c) => (<>
    <path d="M70 36 L100 46 L130 36 L174 60 L168 180 L150 176 L148 198 L52 198 L50 176 L32 180 L26 60 Z" fill={c} />
    <path d="M78 34 Q100 52 122 34 L122 44 Q100 62 78 44 Z" fill={S} />
    <path d="M100 50 V198" stroke={S} strokeWidth="4" />
    <rect x="52" y="182" width="96" height="16" fill={S} />
    <path d="M140 80 L152 92" stroke={L} strokeWidth="5" strokeLinecap="round" />
  </>),
  coat: (c) => (<>
    <path d="M70 28 L100 38 L130 28 L170 52 L166 210 L148 208 L148 226 L52 226 L52 208 L34 210 L30 52 Z" fill={c} />
    <path d="M70 28 L100 110 L88 118 L62 46 Z M130 28 L100 110 L112 118 L138 46 Z" fill={S} />
    <rect x="52" y="124" width="96" height="10" fill={S} />
    {[150, 176].map((y) => <g key={y}><circle cx="88" cy={y} r="4" fill={S} /><circle cx="112" cy={y} r="4" fill={S} /></g>)}
  </>),
  sneakers: (c) => (<>
    <path d="M30 140 Q40 96 76 92 L104 116 Q140 120 170 134 Q178 148 170 158 H34 Z" fill={c} />
    <path d="M30 158 H172 V172 Q100 180 30 172 Z" fill="#fff" stroke={S} strokeWidth="3" />
    <path d="M78 102 L96 124 M70 110 L90 130 M86 96 L102 118" stroke={S} strokeWidth="4" strokeLinecap="round" />
    <path d="M120 128 Q140 136 150 150" fill="none" stroke={S} strokeWidth="5" />
  </>),
  cap: (c) => (<>
    <path d="M50 130 Q50 60 110 60 Q160 62 160 130 Z" fill={c} />
    <path d="M40 130 H190 Q186 146 150 146 H44 Z" fill={c} />
    <path d="M40 130 H190 Q186 146 150 146 H44 Z" fill={S} />
    <circle cx="106" cy="60" r="6" fill={S} />
    <path d="M106 62 V128 M78 70 Q70 100 74 128 M134 70 Q144 100 140 128" stroke={S} strokeWidth="3" fill="none" />
  </>),
  bag: (c) => (<>
    <path d="M66 96 Q66 40 100 40 Q134 40 134 96" fill="none" stroke={c} strokeWidth="10" />
    <path d="M40 96 H160 L150 196 H50 Z" fill={c} />
    <path d="M40 96 H160 V112 H40 Z" fill={S} />
    <rect x="90" y="106" width="20" height="14" rx="3" fill="#d4af37" />
  </>),
};

export default function ClothArt({ type, color = '#888888', bg, size = '100%', className = '' }) {
  const draw = shapes[type] || shapes.tshirt;
  return (
    <svg className={className} viewBox="0 0 200 240" width={size} role="img" aria-label={type}
      style={{ background: bg === false ? 'transparent' : bg || tint(color), display: 'block' }}>
      <ellipse cx="100" cy="226" rx="70" ry="6" fill="rgba(0,0,0,.08)" />
      {draw(color)}
    </svg>
  );
}
