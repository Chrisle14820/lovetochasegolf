export default function Hero({ stats }: { stats: string }) {
  return (
    <header className="hero">
      <div className="wrap">
        <div>
          <h1>Pre-owned golf clubs, DFW</h1>
          <p>
            Every club has a tag number. Tap the ones you want and copy a
            message to send me on Facebook. Local pickup in Arlington.
          </p>
          <ul className="how">
            <li>
              <b>1</b> Find your clubs
            </li>
            <li>
              <b>2</b> Tap to add them
            </li>
            <li>
              <b>3</b> Copy and message me
            </li>
          </ul>
          <div className="stats">{stats}</div>
        </div>
        <svg
          className="art"
          viewBox="0 0 320 220"
          role="img"
          aria-label="Golf flag on a green with a ball and price tag"
        >
          <defs>
            <radialGradient id="gr" cx="50%" cy="40%" r="60%">
              <stop offset="0" stopColor="#3f9a68" />
              <stop offset="1" stopColor="#1f6b45" />
            </radialGradient>
            <radialGradient id="ba" cx="38%" cy="35%" r="70%">
              <stop offset="0" stopColor="#fff" />
              <stop offset="1" stopColor="#cfd8d2" />
            </radialGradient>
          </defs>
          <ellipse cx="160" cy="178" rx="150" ry="34" fill="#0d3121" />
          <ellipse cx="160" cy="170" rx="146" ry="32" fill="url(#gr)" />
          <ellipse cx="190" cy="168" rx="16" ry="5" fill="#0b2418" />
          <rect x="188" y="40" width="4" height="128" rx="2" fill="#e9eee9" />
          <path d="M192 42 L262 60 L192 80 Z" fill="#f4c430" />
          <path d="M192 42 L262 60 L240 61 Z" fill="#ffd85c" />
          <ellipse
            cx="110"
            cy="176"
            rx="15"
            ry="4"
            fill="#0b2418"
            opacity=".5"
          />
          <circle cx="108" cy="162" r="13" fill="url(#ba)" />
          <g fill="#b9c6be">
            <circle cx="103" cy="158" r="1.4" />
            <circle cx="109" cy="156" r="1.4" />
            <circle cx="114" cy="160" r="1.4" />
            <circle cx="106" cy="165" r="1.4" />
            <circle cx="112" cy="166" r="1.4" />
          </g>
          <g transform="translate(36 70) rotate(-12)">
            <rect width="88" height="40" rx="6" fill="#f4c430" />
            <circle cx="12" cy="20" r="4" fill="#14432f" />
            <text
              x="22"
              y="27"
              fontWeight="700"
              fontSize="20"
              fill="#2b2100"
              style={{ fontFamily: "var(--cond)" }}
            >
              WG-09
            </text>
          </g>
          <path
            d="M48 70 C40 50 60 40 70 52"
            fill="none"
            stroke="#e9eee9"
            strokeWidth="2"
          />
        </svg>
      </div>
    </header>
  );
}
