import { useEffect, useId, useState } from 'react';
import TripMap from './TripMap.jsx';

/* ================= scenes (stand-ins for place photos) ================= */
const SKY = { beach: ['#6a4cff', '#ff7b9c', '#ffd08a'], mountain: ['#7fb3ff', '#bfe0ff', '#f4f9ff'], desert: ['#ff8d6b', '#ffb878', '#ffe0a8'], forest: ['#8cc9a3', '#cfe9d6', '#f3fbf1'], city: ['#241660', '#a0408f', '#ff9a8b'], temple: ['#ff8f78', '#ffc48a', '#ffeaa8'] };
const L = {
  beach: <><circle cx="215" cy="98" r="30" fill="#fff1c2" /><rect y="106" width="300" height="94" fill="#2f5fc4" /><rect y="106" width="300" height="94" fill="#1b2f7a" opacity=".35" /><path d="M185 112h60M195 120h42M203 128h28" stroke="#ffe2a8" strokeWidth="3" strokeLinecap="round" opacity=".7" /><path d="M0 168C70 150 150 160 300 150V200H0z" fill="#f4d3a2" /><path d="M40 172C38 130 46 100 62 78" stroke="#4a2c1a" strokeWidth="4" fill="none" /><path d="M62 78c14-14 34-14 46-4-16-2-30 0-46 4zM62 78c-12-14-32-16-46-6 16-2 30 0 46 6z" fill="#1f6b4a" /></>,
  mountain: <><path d="M0 140L60 70l45 55 50-75 60 90 45-45 40 45v60H0z" fill="#8ea3dc" /><path d="M0 170L80 90l50 60 60-80 70 110v40H0z" fill="#5568b0" /><path d="M190 70l-18 24 12-6 8 10 8-10 12 6z" fill="#fff" /><path d="M0 185c40-30 70-10 110-26 60 24 120-10 190 20v21H0z" fill="#1d3557" /></>,
  desert: <><circle cx="80" cy="90" r="34" fill="#fff0c0" /><path d="M0 130C70 100 130 120 200 115S270 110 300 120V200H0z" fill="#e8a566" /><path d="M0 160C80 130 160 170 300 140V200H0z" fill="#cf7f45" /><path d="M0 190C100 170 200 195 300 175V200H0z" fill="#a95a2f" /></>,
  forest: <><path d="M0 120C60 90 110 110 160 95S260 100 300 90V200H0z" fill="#7fbf9a" /><rect y="150" width="300" height="50" fill="#5fa8c9" /><path d="M0 150C80 130 160 150 300 135V150H0z" fill="#2f7a5a" />{[20, 60, 100, 200, 245, 282].map((x) => <path key={x} d={`M${x} 160l-14 34h28zM${x} 140l-11 30h22z`} fill="#17533f" />)}</>,
  city: <><circle cx="235" cy="60" r="18" fill="#fff4d0" />{[[10, 90, 30], [44, 70, 28], [76, 100, 26], [106, 60, 34], [144, 84, 30], [178, 50, 26], [208, 96, 30], [242, 76, 28], [272, 104, 28]].map(([x, y, w]) => <g key={x}><rect x={x} y={y} width={w} height={200 - y} fill="#150d3d" />{[0, 1, 2].map((r) => <rect key={r} x={x + 6} y={y + 10 + r * 18} width="5" height="7" fill="#ffd36e" opacity=".85" />)}</g>)}</>,
  temple: <><circle cx="150" cy="80" r="40" fill="#fff0c0" opacity=".7" /><rect x="90" y="156" width="120" height="14" fill="#8a4b2e" /><rect x="102" y="142" width="96" height="14" fill="#8a4b2e" /><rect x="114" y="128" width="72" height="14" fill="#8a4b2e" /><rect x="126" y="114" width="48" height="14" fill="#8a4b2e" /><path d="M140 114l10-22 10 22z" fill="#6e3a22" /><rect y="168" width="300" height="32" fill="#4d2f20" /><rect x="30" y="120" width="10" height="52" fill="#6e3a22" /><rect x="260" y="120" width="10" height="52" fill="#6e3a22" /></>,
};
function Scene({ k }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1">{SKY[k].map((c, i) => <stop key={i} offset={i / 2} stopColor={c} />)}</linearGradient></defs>
      <rect width="300" height="200" fill={`url(#${id})`} />{L[k]}
    </svg>
  );
}
/* Real photos: each place pulls its lead photo from Wikipedia (free-licensed Commons images) at runtime.
   Optional: put your own /public/places/<slug>.jpg and it is shown on top. Drawn scene is the fallback. */
const WIKI = { goa: 'Palolem_Beach', manali: 'Manali,_Himachal_Pradesh', jaisalmer: 'Jaisalmer_Fort', munnar: 'Munnar', mumbai: 'Marine_Drive,_Mumbai', hampi: 'Hampi', bali: 'Tanah_Lot', ladakh: 'Pangong_Tso', udaipur: 'Lake_Pichola', rishikesh: 'Rishikesh', alleppey: 'Alappuzha', ooty: 'Ooty', jaipur: 'Hawa_Mahal', varkala: 'Varkala', darjeeling: 'Darjeeling', gokarna: 'Gokarna,_Karnataka' };
const cache = {};
const loadWiki = (slug) => (cache[slug] ||= fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${WIKI[slug]}`)
  .then((r) => (r.ok ? r.json() : null))
  .then((d) => (d && d.thumbnail ? d.thumbnail.source.replace(/\/\d+px-/, '/960px-') : null))
  .catch(() => null));
function Photo({ k, slug, alt = '', className = '' }) {
  const [src, setSrc] = useState(null);
  const [failed, setFailed] = useState([]);
  useEffect(() => { let live = true; setSrc(null); if (WIKI[slug]) loadWiki(slug).then((u) => live && setSrc(u)); return () => { live = false; }; }, [slug]);
  // Never remove <img> nodes by hand: React must own the DOM. Skip failed URLs through state instead.
  const urls = [src, `/places/${slug}.jpg`].filter((u) => u && !failed.includes(u));
  return (
    <div className={'photo ' + className}><Scene k={k} />
      {urls.map((u) => <img key={u} src={u} alt={alt} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed((f) => [...f, u])} />)}
    </div>
  );
}
const PLACES = [
  { n: 'Goa', k: 'beach', s: 'goa', c: '128 trips' }, { n: 'Manali', k: 'mountain', s: 'manali', c: '94 trips' }, { n: 'Jaisalmer', k: 'desert', s: 'jaisalmer', c: '61 trips' },
  { n: 'Munnar', k: 'forest', s: 'munnar', c: '77 trips' }, { n: 'Mumbai', k: 'city', s: 'mumbai', c: '110 trips' }, { n: 'Hampi', k: 'temple', s: 'hampi', c: '58 trips' },
  { n: 'Bali', k: 'beach', s: 'bali', c: '83 trips' }, { n: 'Ladakh', k: 'mountain', s: 'ladakh', c: '69 trips' },
];

const MORE = [['Udaipur','temple','udaipur',72],['Rishikesh','mountain','rishikesh',88],['Alleppey','forest','alleppey',66],['Ooty','forest','ooty',54],['Jaipur','desert','jaipur',97],['Varkala','beach','varkala',49],['Darjeeling','mountain','darjeeling',45],['Gokarna','beach','gokarna',63]].map(([n,k,s,c]) => ({ n, k, s, c: c + ' trips' }));

/* ================= small pieces ================= */
const ICON = { pin: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z', chat: 'M21 12a8 8 0 0 1-11.5 7.2L4 20l1.1-4.2A8 8 0 1 1 21 12z', wallet: 'M3 7h15a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM3 7l12-3v3M16 14h2', bag: 'M5 8h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2zM9 8V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3' };
const Icon = ({ n }) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={n in ICON ? ICON[n] : n} /></svg>;
const GR = [['#7c5cff', '#c9a8ff'], ['#ff7a59', '#ffc27a'], ['#14b8a6', '#8be9d8'], ['#ec4899', '#ffb3d1'], ['#3b82f6', '#a5c8ff']];
const Av = ({ n, i = 0, s = 24 }) => <span className="lav" style={{ width: s, height: s, fontSize: s * 0.4, background: `linear-gradient(135deg,${GR[i % 5][0]},${GR[i % 5][1]})` }}>{n.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>;
const Mark = () => <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><defs><linearGradient id="mk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8b6cff" /><stop offset="1" stopColor="#ff8ab3" /></linearGradient></defs><rect width="32" height="32" rx="9" fill="url(#mk)" /><path d="M8 17l16-7-5 14-3-6z" fill="#fff" /></svg>;

/* ================= realistic phone ================= */
const Device = ({ children, className = '' }) => (
  <div className={'dev ' + className}><i className="bl b1" /><i className="bl b2" /><i className="bl b3" /><i className="bl br" />
    <div className="bez"><div className="scr"><div className="island" /><div className="glare" />{children}<div className="homebar" /></div></div></div>
);
const Status = () => <div className="sb"><b>9:41</b><span><i className="sig" /><i className="bat" /></span></div>;
const Tab = ({ on = 0 }) => <div className="tabbar">{['pin', 'chat', 'wallet', 'bag'].map((n, i) => <span key={n} className={i === on ? 'on' : ''}><Icon n={n} /></span>)}</div>;

const TripsScreen = () => (
  <div className="app"><Status />
    <div className="ap-h"><div><small>Good morning</small><b>Explore trips</b></div><Av n="Puli Moulya" s={30} /></div>
    <div className="ap-search">Search destinations</div>
    <div className="chips"><i className="on">All</i><i>Beach</i><i>Treks</i><i>Weekend</i></div>
    {[[0, 'Weekend in Goa', 'Ananya', '4 spots left'], [1, 'Manali snow trek', 'Kabir', '2 spots left']].map(([p, t, h, sp], j) => (
      <div className="tcard" key={t}><Photo k={PLACES[p].k} slug={PLACES[p].s} /><div className="tc-b"><b>{t}</b><small>by {h} · {sp}</small>
        <div className="tc-r"><span className="stack"><Av n="Ananya Rao" i={j} s={20} /><Av n="Ravi K" i={j + 1} s={20} /><Av n="Sneha I" i={j + 2} s={20} /></span><span className="join">Join</span></div></div></div>
    ))}
    <Tab on={0} />
  </div>
);
const ChatScreen = () => (
  <div className="app"><Status />
    <div className="ap-h"><div><small>4 members</small><b>Goa crew</b></div><span className="stack"><Av n="Ananya Rao" i={0} s={24} /><Av n="Ravi K" i={1} s={24} /><Av n="Sneha I" i={2} s={24} /></span></div>
    <div className="msgs">
      <p className="m">Leaving Friday night, 9 pm sharp</p>
      <p className="m me">Booked the stay near Baga</p>
      <p className="m">Nice! Adding it to expenses</p>
      <p className="m me">Anyone up for a sunrise scooter ride?</p>
      <p className="m">Count me in</p>
    </div>
    <div className="inp">Message the group<span>↑</span></div>
  </div>
);
const ExpScreen = () => (
  <div className="app"><Status />
    <div className="ap-h"><div><small>Goa crew</small><b>Expenses</b></div></div>
    <div className="tot"><small>Total spent</small><b>₹10,200</b><small>₹2,550 each · 4 people</small></div>
    {[['Stay near Baga', 'Ananya', 6000], ['Fuel + tolls', 'Ravi', 2400], ['Dinner', 'Sneha', 1800]].map(([w, p, a], i) => (
      <div className="exr" key={w}><Av n={p + ' X'} i={i} s={26} /><span><b>{w}</b><small>paid by {p}</small></span><em>₹{a}</em></div>))}
    <div className="settle">Ravi owes <b>₹1,800</b> to Ananya</div>
    <Tab on={2} />
  </div>
);

/* ================= string lights + memories ================= */
const SEG = [[[-10, 30], [150, 140], [310, 50]], [[310, 50], [460, 150], [610, 50]], [[610, 50], [760, 150], [910, 50]], [[910, 50], [1060, 150], [1210, 30]]];
const q = ([a, c, b], t) => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
const WIRE = SEG.map(([a, c, b]) => `${SEG[0] === [a, c, b] ? '' : ''}M${a[0]} ${a[1]}Q${c[0]} ${c[1]} ${b[0]} ${b[1]}`).join('');
const BULBS = SEG.flatMap((s, i) => [0.12, 0.28, 0.72, 0.88].map((t, j) => ({ p: q(s, t), c: ['#ffd27a', '#ff9ec7', '#9be7ff', '#ffb86b'][(i + j) % 4], d: (i * 4 + j) * 0.37 })));
const MEM = [
  { s: 0, p: PLACES[0], cap: 'Sunrise in Goa', date: 'Jan 2026', rot: -4 }, { s: 1, p: PLACES[1], cap: 'First snow, Manali', date: 'Dec 2025', rot: 3 },
  { s: 2, p: PLACES[2], cap: 'Desert camp nights', date: 'Nov 2025', rot: -2 }, { s: 3, p: PLACES[5], cap: 'Hampi with the gang', date: 'Oct 2025', rot: 4 },
];

const PEOPLE = [
  { n: 'Ananya Rao', c: 'Hyderabad', t: 'Weekend in Goa', tags: ['Beaches', 'Food'], p: 0 }, { n: 'Ravi Kumar', c: 'Bengaluru', t: 'Araku road trip', tags: ['Road trips', 'Photos'], p: 3 },
  { n: 'Sneha Iyer', c: 'Chennai', t: 'Hampi backpackers', tags: ['Heritage', 'Budget'], p: 5 }, { n: 'Kabir Shah', c: 'Pune', t: 'Manali trek', tags: ['Trekking', 'Camping'], p: 1 },
];
const FEATS = [
  ['pin', 'Post or join trips', 'Share where you are headed. Others see your plan, dates and budget, and join with one tap.'],
  ['chat', 'Group chat per trip', 'Every trip gets its own chat, so plans and meeting points stay in one place.'],
  ['wallet', 'Split expenses fairly', 'Log who paid what. The app totals it and shows exactly who owes whom.'],
  ['bag', 'Tour packages', 'Browse ready-made tours from local guides and agencies, or publish your own.'],
];

const Marquee = ({ rev, list }) => (
  <div className="marq"><div className={'track' + (rev ? ' rev' : '')}>{[...list, ...list].map((p, i) => (
    <div className="pcard" key={i}><Photo k={p.k} slug={p.s} alt={p.n} /><div className="pc-l"><b>{p.n}</b><small>{p.c}</small></div></div>))}</div></div>
);

const LINKS = [['places', 'Places', 'pin'], ['map', 'Map', 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15'], ['features', 'Features', 'bag'], ['memories', 'Memories', 'M4 8h3l2-3h6l2 3h3v11H4zM12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'], ['people', 'People', 'chat']];
function TopBar({ onStart }) {
  const [at, setAt] = useState('');
  const [prog, setProg] = useState(0);
  useEffect(() => {
    const on = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      setProg(max > 0 ? Math.min(1, scrollY / max) : 0);
      setAt(LINKS.map((l) => l[0]).filter((id) => document.getElementById(id)?.getBoundingClientRect().top < innerHeight * 0.4).pop() || '');
    };
    on(); addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  return (
    <header className={'nav' + (prog > 0.01 ? ' solid' : '')}>
      <a href="#top" className="brand"><Mark />tripmates</a>
      <nav>{LINKS.map(([id, label, ic]) => <a key={id} href={'#' + id} className={at === id ? 'on' : ''} aria-label={label}><Icon n={ic} /><span>{label}</span></a>)}</nav>
      <div className="nav-r"><button className="lnk" onClick={() => onStart('login')}>Log in</button><button className="lbtn sm sun" onClick={() => onStart('register')}>Get started</button></div>
      <div className="route" aria-hidden="true"><i style={{ width: prog * 100 + '%' }} /><b style={{ left: prog * 100 + '%' }}>✈</b></div>
    </header>
  );
}

/* ================= travellers on the road ================= */
/* ================= visited route ================= */
const STOPS = [[PLACES[0], 'Jan 2026'], [PLACES[5], 'Mar 2026'], [PLACES[1], 'Jun 2026'], [PLACES[2], 'Oct 2026']];
const Journey = () => (
  <ol className="trail">
    {STOPS.map(([p, d]) => <li key={p.n}><Photo k={p.k} slug={p.s} alt={p.n} /><b>{p.n}</b><small>Visited {d}</small></li>)}
    <li className="next"><span><Icon n="pin" /></span><b>Your next place</b><small>Not planned yet</small></li>
  </ol>
);

export default function Landing({ onStart }) {
  return (
    <div className="lp">
      <TopBar onStart={onStart} />

      <section className="lphero" id="top">
        <div className="glow g1" /><div className="glow g2" />
        <div className="hero-in">
          <div className="hero-t">
            <span className="eyebrow">Travel together, not alone</span>
            <h1>Find your people.<br /><em>Go places.</em></h1>
            <p>Post your trip, let fellow travellers join, chat in one place and split every expense. Built for modern nomads and weekend wanderers.</p>
            <div className="hero-c"><button className="lbtn" onClick={() => onStart('register')}>Get started free</button><a className="lbtn ghost" href="#features">See how it works</a></div>
            <ul className="trust"><li>Free to join</li><li>Group chat built in</li><li>Expense splitting</li></ul>
          </div>
          <div className="hero-a">
            <Device className="d-hero"><TripsScreen /></Device>
            <div className="float f1"><Av n="Ananya Rao" i={0} s={34} /><span><b>Ananya joined your trip</b><small>Weekend in Goa · just now</small></span></div>
            <div className="float f2"><span className="ok">✓</span><span><b>₹1,800 settled</b><small>Ravi paid Ananya</small></span></div>
            <div className="float f3"><Icon n="chat" /><span><b>3 new messages</b><small>Goa crew</small></span></div>
          </div>
        </div>
      </section>

      <section className="sec places" id="places">
        <div className="head"><span className="eyebrow dark">Where travellers are headed</span><h2>Trips posted every day, to places you will love</h2></div>
        <Marquee list={PLACES} /><Marquee rev list={MORE} />
      </section>

      <TripMap Photo={Photo} loadPhoto={loadWiki} onStart={onStart} />

      <section className="sec feats" id="features">
        <div className="head"><span className="eyebrow dark">Everything for the trip</span><h2>One app from the first idea to the last bill</h2></div>
        <div className="fgrid">{FEATS.map(([i, t, d]) => <div className="fcard" key={t}><span className="fic"><Icon n={i} /></span><h3>{t}</h3><p>{d}</p></div>)}</div>
        <div className="phones"><Device className="d-side l"><ChatScreen /></Device><Device className="d-mid"><TripsScreen /></Device><Device className="d-side r"><ExpScreen /></Device></div>
      </section>

      <section className="mem" id="memories">
        <div className="stars" />
        <div className="head light"><span className="eyebrow">Memories</span><h2>Every trip becomes a memory worth keeping</h2><p>Pin your best moments on your own string of lights, and share them with the people who were there.</p></div>
        <div className="lights">
          <svg viewBox="0 0 1200 200" aria-hidden="true"><path d={WIRE} fill="none" stroke="#3a3358" strokeWidth="2.5" />
            {BULBS.map((b, i) => <g key={i} style={{ animationDelay: b.d + 's' }} className="bulb"><circle cx={b.p[0]} cy={b.p[1] + 6} r="11" fill={b.c} opacity=".3" /><circle cx={b.p[0]} cy={b.p[1] + 6} r="4.5" fill={b.c} /></g>)}</svg>
          {MEM.map((m, i) => { const [x, y] = q(SEG[m.s], 0.5); return (
            <div className="hangm" key={m.cap} style={{ left: x / 12 + '%', top: y / 4.3 + '%', '--r': m.rot + 'deg', animationDelay: -i * 1.3 + 's' }}>
              <span className="peg" /><div className="pol"><Photo k={m.p.k} slug={m.p.s} alt={m.cap} /><p>{m.cap}</p><small>{m.date}</small></div></div>); })}
        </div>
        <div className="mem-c"><button className="lbtn" onClick={() => onStart('register')}>Start your memory wall</button></div>
      </section>

      <section className="sec people" id="people">
        <div className="head"><span className="eyebrow dark">Meet new people</span><h2>Your next travel buddy is already planning a trip</h2></div>
        <div className="pgrid">{PEOPLE.map((u, i) => (
          <article className="ucard" key={u.n}><Photo k={PLACES[u.p].k} slug={PLACES[u.p].s} className="ban" />
            <Av n={u.n} i={i} s={64} /><b>{u.n}</b><small>{u.c}</small><span className="tp">{u.t}</span>
            <div className="tags">{u.tags.map((t) => <i key={t}>{t}</i>)}</div><button className="lbtn sm w" onClick={() => onStart('register')}>Say hi</button></article>))}</div>
      </section>

      <section className="cta"><h2>Your next trip starts with one post.</h2><Journey /><button className="lbtn light" onClick={() => onStart('register')}>Create your free account</button></section>
      <footer className="foot">
        <div className="ground"><div className="f-in">
          <div><a href="#top" className="brand"><Mark />tripmates</a><p>Someone is heading your way. Go together.</p></div>
          <div className="f-l">{LINKS.map(([id, label]) => <a key={id} href={'#' + id}>{label}</a>)}<button onClick={() => onStart('login')}>Log in</button></div>
          <small>© 2026 Tripmates. Place photos via Wikimedia Commons.</small>
        </div></div>
      </footer>
    </div>
  );
}