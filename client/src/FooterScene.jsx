/* Animated footer strip: pack, travel, enjoy */
const Person = ({ x, y = 0, c, cls = '' }) => (
  <g transform={`translate(${x} ${y})`}><g className={cls}>
    <path d="M-6 100L-9 128M6 100L9 128" stroke="#2b2350" strokeWidth="7" strokeLinecap="round" />
    <rect x="-13" y="62" width="26" height="42" rx="12" fill={c} />
    <circle cy="48" r="12" fill="#f2b990" /><path d="M-12 46a12 12 0 0 1 24 0z" fill="#3a2418" />
    <path className="arm l" d="M-11 70L-27 88" stroke="#f2b990" strokeWidth="6" strokeLinecap="round" />
    <path className="arm r" d="M11 70L27 88" stroke="#f2b990" strokeWidth="6" strokeLinecap="round" />
  </g></g>
);

export default function FooterScene() {
  return (
    <div className="fs">
      <figure>
        <svg viewBox="0 0 260 150" role="img" aria-label="Friends packing a suitcase">
          <Person x={55} c="#ff7a59" cls="bend" />
          <rect className="shirt s1" x="112" y="72" width="26" height="16" rx="4" fill="#7c5cff" />
          <rect className="shirt s2" x="126" y="72" width="26" height="16" rx="4" fill="#14b8a6" />
          <path d="M96 106l-8-30h84l-8 30z" fill="#a8603a" /><rect x="94" y="104" width="72" height="26" rx="5" fill="#c9784a" />
          <path d="M112 104v26M148 104v26" stroke="#8a4b2e" strokeWidth="5" />
          <Person x={208} c="#ec4899" cls="bob" />
        </svg>
        <figcaption>Pack up</figcaption>
      </figure>
      <figure>
        <svg viewBox="0 0 260 150" role="img" aria-label="Friends driving a van past hills">
          <path d="M0 128L60 60l45 50 45-70 60 80 50-40v48z" fill="#4b3f86" />
          <path className="road" d="M0 138h260" stroke="#fff" strokeWidth="3" strokeDasharray="20 16" />
          <g className="van">
            <rect x="82" y="45" width="24" height="16" rx="4" fill="#14b8a6" /><rect x="110" y="39" width="30" height="22" rx="4" fill="#ff7a59" />
            <path d="M62 62h106l28 30v28H62z" fill="#ffc94d" />
            {[76, 108, 140].map((x, i) => <g key={x}><rect x={x} y="70" width="26" height="22" rx="4" fill="#dff1ff" /><circle cx={x + 13} cy="84" r="7" fill="#f2b990" /><path d={`M${x + 6} 83a7 7 0 0 1 14 0z`} fill={['#3a2418', '#7a3b1d', '#111'][i]} /></g>)}
            {[90, 168].map((x) => <g key={x} transform={`translate(${x} 122)`}><g className="wheel"><circle r="13" fill="#1a1433" /><path d="M-8 0H8M0-8V8" stroke="#cfc8f0" strokeWidth="3" /></g></g>)}
          </g>
        </svg>
        <figcaption>Hit the road</figcaption>
      </figure>
      <figure>
        <svg viewBox="0 0 260 150" role="img" aria-label="Friends dancing around a campfire">
          <circle cx="215" cy="28" r="14" fill="#fff1c2" />
          <Person x={55} c="#3b82f6" cls="jump" />
          <path d="M105 132l50-10M105 122l50 10" stroke="#8a4b2e" strokeWidth="7" strokeLinecap="round" />
          <path className="fire" d="M130 72c28 28 22 52 0 52s-28-22-10-38c0 12 6 14 10 12 6-8 2-18 0-26z" fill="#ff8a3d" />
          <path className="fire f2" d="M130 96c14 12 12 28 0 28s-14-14 0-28z" fill="#ffe066" />
          <Person x={205} c="#8bd450" cls="jump late" />
          <g fill="#ffd36e" fontSize="18"><text className="note" x="88" y="50">♪</text><text className="note n2" x="166" y="56">♫</text></g>
        </svg>
        <figcaption>Enjoy together</figcaption>
      </figure>
    </div>
  );
}