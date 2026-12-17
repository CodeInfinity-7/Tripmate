const trips = [
  ['Hampi', 'Temples and boulder trails', '3 spots left', 'A', 'K'],
  ['Coorg', 'Coffee estate weekend', '2 spots left', 'S', 'R'],
  ['Gokarna', 'Beach trek and camping', '4 spots left', 'M', 'D'],
];

// boulders, coffee hills, sea
const art = [
  <><path d="M0 90V70H250V90Z" fill="#8a4b3a" /><circle cx="60" cy="66" r="24" fill="#b86b4b" /><circle cx="95" cy="72" r="18" fill="#a05a43" /><path d="M150 70V46H160L175 22L190 46H200V70Z" fill="#6d3b35" /></>,
  <><path d="M0 60Q60 20 130 58T250 40V90H0Z" fill="#3f8f5f" /><path d="M0 75Q80 45 160 72T250 66V90H0Z" fill="#236344" /></>,
  <><path d="M0 52H250V90H0Z" fill="#2c86a8" /><path d="M0 70Q70 58 130 74T250 70V90H0Z" fill="#f3d29b" /><path d="M150 90L175 62L200 90Z" fill="#e0663f" /></>,
];

export default function LoginScene() {
  return (
    <div className="ls" aria-hidden="true">
      <svg viewBox="0 0 600 700" preserveAspectRatio="none">
        <path className="ls-route" d="M60 650C300 620 80 420 300 370S560 230 420 60" />
        <g>
          <path transform="scale(.75 1)" d="M26 0Q24 -5 14 -5H4L-10 -28H-18L-10 -5H-22L-28 -14H-34L-30 0L-34 14H-28L-22 5H-10L-18 28H-10L4 5H14Q24 5 26 0Z" fill="#fff" />
          <animateMotion dur="14s" repeatCount="indefinite" rotate="auto" path="M60 650C300 620 80 420 300 370S560 230 420 60" />
        </g>
      </svg>
      {trips.map(([place, note, spots, ...who], i) => (
        <div key={place} className={'ls-trip t' + i}>
          <svg className="ls-art" viewBox="0 0 250 90" preserveAspectRatio="xMidYMid slice">
            <rect width="250" height="90" fill={['#ffc98b', '#bfe3f0', '#ffb3a0'][i]} />
            <circle cx="205" cy="26" r="14" fill="#fff4c2" />
            {art[i]}
          </svg>
          <b>{place}</b>
          <span>{note}</span>
          <div>{who.map((w) => <i key={w}>{w}</i>)}<em>{spots}</em></div>
        </div>
      ))}
    </div>
  );
}