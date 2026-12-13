import { useId } from 'react'

// f: 0 (yeni ay) ile 1 (dolunay) arası aydınlık oranı.
function aydinlikYolu(f, r, cx, cy) {
  const rx = Math.abs(1 - 2 * f) * r
  const sweep = f < 0.5 ? 0 : 1
  return `M${cx} ${cy - r}A${r} ${r} 0 0 1 ${cx} ${cy + r}A${rx.toFixed(2)} ${r} 0 0 ${sweep} ${cx} ${cy - r}Z`
}

export default function Moon({ f = 0, etiket }) {
  const id = useId().replace(/:/g, '')
  const oran = Math.min(1, Math.max(0, f))
  return (
    <svg className="moon" viewBox="0 0 240 240" role="img" aria-label={etiket ?? `Ay yüzde ${Math.round(oran * 100)} aydınlık`}>
      <defs>
        <clipPath id={`m${id}`}><path d={aydinlikYolu(Math.max(oran, 0.001), 100, 120, 120)} /></clipPath>
        <radialGradient id={`g${id}`} cx=".62" cy=".4" r=".75">
          <stop offset="0" stopColor="#f6dba0" />
          <stop offset=".7" stopColor="#e3b768" />
          <stop offset="1" stopColor="#c99a4e" />
        </radialGradient>
      </defs>
      <circle cx="120" cy="120" r="100" fill="#16252c" stroke="#2c4048" strokeWidth="1.5" />
      {oran > 0.001 && (
        <g clipPath={`url(#m${id})`}>
          <rect width="240" height="240" fill={`url(#g${id})`} />
          <g fill="#b88a3f" opacity=".28">
            <circle cx="150" cy="88" r="16" /><circle cx="168" cy="140" r="11" /><circle cx="122" cy="156" r="19" />
            <circle cx="98" cy="96" r="9" /><circle cx="176" cy="104" r="7" /><circle cx="142" cy="190" r="8" />
          </g>
        </g>
      )}
    </svg>
  )
}

// Puan için küçük ay: 1-5 → artan aydınlık
const FAZ = [0, 0.14, 0.34, 0.56, 0.8, 1]
export function MiniAy({ n, dolu = true }) {
  return (
    <svg viewBox="0 0 240 240" className={'mini' + (dolu ? '' : ' sonuk')} aria-hidden="true">
      <circle cx="120" cy="120" r="104" fill="none" stroke="currentColor" strokeWidth="14" opacity=".45" />
      <path d={aydinlikYolu(FAZ[n] || 0.001, 104, 120, 120)} fill="currentColor" />
    </svg>
  )
}
