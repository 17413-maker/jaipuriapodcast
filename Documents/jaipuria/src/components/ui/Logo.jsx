// src/components/ui/Logo.jsx
// Jaipuria Podcast logo — Navy shield + Gold lion + Blue mic + text

export default function Logo({ size = 'md', showText = true, className = '' }) {
  const sizes = {
    xs:  { shield: 28, text: 'text-xs' },
    sm:  { shield: 36, text: 'text-sm' },
    md:  { shield: 44, text: 'text-base' },
    lg:  { shield: 60, text: 'text-xl' },
    xl:  { shield: 80, text: 'text-2xl' },
    '2xl':{ shield: 120, text: 'text-4xl' },
  }
  const s = sizes[size] || sizes.md

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {/* Shield + Lion + Mic SVG */}
      <svg
        width={s.shield}
        height={Math.round(s.shield * 1.15)}
        viewBox="0 0 100 115"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Jaipuria Podcast Logo"
      >
        {/* Shield outline */}
        <path
          d="M50 5 L90 20 L90 60 C90 82 72 100 50 110 C28 100 10 82 10 60 L10 20 Z"
          fill="white"
          stroke="#0f2d6b"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        {/* Shield inner border */}
        <path
          d="M50 12 L84 25 L84 60 C84 79 68 96 50 105 C32 96 16 79 16 60 L16 25 Z"
          fill="white"
          stroke="#0f2d6b"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeDasharray="0"
        />

        {/* Lion body (simplified heraldic lion) */}
        {/* Body */}
        <ellipse cx="42" cy="62" rx="16" ry="20" fill="#f5a623"/>
        {/* Head */}
        <circle cx="52" cy="38" r="14" fill="#f5a623"/>
        {/* Mane */}
        <circle cx="52" cy="38" r="17" fill="#d97706" opacity="0.6"/>
        <circle cx="52" cy="38" r="13" fill="#f5a623"/>
        {/* Face */}
        <circle cx="48" cy="36" r="2" fill="#7c2d12"/>
        <circle cx="56" cy="36" r="2" fill="#7c2d12"/>
        <path d="M48 42 Q52 45 56 42" stroke="#7c2d12" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
        {/* Nose */}
        <ellipse cx="52" cy="40" rx="2" ry="1.5" fill="#7c2d12"/>
        {/* Whiskers */}
        <line x1="43" y1="39" x2="50" y2="40" stroke="#7c2d12" strokeWidth="0.8"/>
        <line x1="43" y1="41" x2="50" y2="41" stroke="#7c2d12" strokeWidth="0.8"/>
        <line x1="61" y1="39" x2="54" y2="40" stroke="#7c2d12" strokeWidth="0.8"/>
        <line x1="61" y1="41" x2="54" y2="41" stroke="#7c2d12" strokeWidth="0.8"/>

        {/* Front right paw raised */}
        <ellipse cx="60" cy="60" rx="5" ry="7" fill="#f5a623" transform="rotate(-20 60 60)"/>
        <ellipse cx="64" cy="55" rx="4" ry="5" fill="#f5a623" transform="rotate(-30 64 55)"/>

        {/* Back legs */}
        <ellipse cx="34" cy="75" rx="5" ry="8" fill="#f5a623" transform="rotate(10 34 75)"/>
        <ellipse cx="50" cy="78" rx="5" ry="8" fill="#f5a623" transform="rotate(-5 50 78)"/>

        {/* Tail */}
        <path d="M26 65 Q15 55 20 45 Q22 38 28 42" stroke="#f5a623" strokeWidth="4" fill="none" strokeLinecap="round"/>
        <ellipse cx="27" cy="41" rx="5" ry="6" fill="#d97706"/>

        {/* Microphone (blue, top-right of shield) */}
        {/* Mic body */}
        <rect x="68" y="22" width="14" height="22" rx="7" fill="#1563ea"/>
        {/* Mic grille lines */}
        <line x1="71" y1="27" x2="79" y2="27" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
        <line x1="71" y1="31" x2="79" y2="31" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
        <line x1="71" y1="35" x2="79" y2="35" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
        {/* Mic stand arc */}
        <path d="M68 44 Q75 52 82 44" stroke="#0f2d6b" strokeWidth="2" fill="none" strokeLinecap="round"/>
        {/* Mic stand pole */}
        <line x1="75" y1="52" x2="75" y2="58" stroke="#0f2d6b" strokeWidth="2" strokeLinecap="round"/>
        {/* Mic base */}
        <line x1="70" y1="58" x2="80" y2="58" stroke="#0f2d6b" strokeWidth="2.5" strokeLinecap="round"/>
      </svg>

      {/* Text */}
      {showText && (
        <div className="flex flex-col leading-tight">
          <span className={`font-display font-extrabold text-navy-600 dark:text-white ${s.text} tracking-tight`}>
            JAIPURIA
          </span>
          <span className={`font-display font-extrabold text-brand-500 ${s.text} tracking-tight -mt-0.5`}>
            PODCAST
          </span>
          {size !== 'xs' && size !== 'sm' && (
            <span className="text-[9px] font-semibold text-gold-600 dark:text-gold-400 uppercase tracking-widest mt-0.5">
              The Student Voice Portal
            </span>
          )}
        </div>
      )}
    </div>
  )
}
