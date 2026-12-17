import { useEffect, useState } from 'react';
import { toast, ask, valid } from './ui.js';
import { session } from './api.js';

// Real photos: the lead image of each Wikipedia article.
export const wiki = { Goa: 'Palolem Beach', Manali: 'Solang Valley', Alleppey: 'Kerala backwaters', Jaipur: 'Hawa Mahal', Ooty: 'Nilgiri Mountain Railway', Hampi: 'Hampi', 'Port Blair': 'Radhanagar Beach', Leh: 'Pangong Tso', Rishikesh: 'Lakshman Jhula', Araku: 'Borra Caves' };

export function Photo({ title, size = 960, className, children }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title))
      .then((r) => r.json())
      .then((d) => setUrl((d.originalimage?.width <= size ? d.originalimage.source : d.thumbnail?.source.replace(/\/\d+px-/, `/${size}px-`)) || ''))
      .catch(() => {});
  }, [title, size]);
  return <div className={'sc-pic ' + (className || '')} style={url ? { backgroundImage: `url("${url}")` } : null}>{children}</div>;
}

// name|city|type|icon|colour|travel|stay|food|activities|how you travel|hotel|specialities|day plan
const data = `Goa beaches|Goa|Beach|🏖️|#ff9a76|3200|3600|1500|1200|AC sleeper bus|3-star beach resort|Water sports;Night market;Seafood|Arrive, Calangute beach;Forts and water sports;Old Goa churches;Market and return
Manali snow|Manali|Mountains|🏔️|#6fb1ff|4200|4500|2000|2300|Volvo bus from Delhi|3-star valley-view hotel|Snow points;River rafting;Cafes|Arrive, Old Manali;Solang Valley;Atal Tunnel and Sissu;Rafting in Kullu;Return
Kerala backwaters|Alleppey|Nature|🛶|#3fae83|2600|3200|1100|900|Train in 3AC|Houseboat and homestay|Houseboat;Kerala meals;Village canoe|Board the houseboat;Canoe and villages;Beach and return
Jaipur lights|Jaipur|Heritage|🏰|#e07a8b|1800|2400|900|1100|Train in 3AC|Heritage-style haveli|Amber Fort;Bazaars;Rajasthani thali|City Palace and bazaars;Amber Fort;Nahargarh sunset
Ooty hills|Ooty|Mountains|🚂|#7dbb65|1900|2300|1000|800|Bus and toy train|3-star hill cottage|Toy train;Tea gardens;Lake boating|Toy train ride;Tea estates and lake;Doddabetta and return
Hampi ruins|Hampi|Heritage|🛕|#d99a4e|1600|1500|800|600|Overnight train|Riverside guesthouse|Stone temples;Coracle ride;Sunset point|Temple trail;Coracle and boulders;Vittala temple and return
Andaman islands|Port Blair|Beach|🐠|#2bb3c4|11500|8000|3500|4500|Return flight|3-star island resort|Snorkelling;Cellular Jail;Havelock|Arrive, Cellular Jail;Ferry to Havelock;Radhanagar beach;Snorkelling;Return
Ladakh road trip|Leh|Adventure|🏍️|#8d7bd9|10500|7000|3000|5000|Flight and shared SUV|Guesthouse and camps|Pangong lake;High passes;Monasteries|Rest and acclimatise;Monasteries;Nubra Valley;Nubra to Pangong;Pangong sunrise;Return
Rishikesh rush|Rishikesh|Adventure|🚣|#46a6a0|1700|1600|800|1900|Bus from Delhi|Riverside camp|Rafting;Ganga aarti;Bonfire|Camp and aarti;Rafting and bonfire;Waterfall and return
Araku valley|Araku|Nature|☕|#a9744f|1200|1800|800|500|Vistadome train from Vizag|Forest resort|Borra Caves;Coffee estates;Tribal museum|Train ride and caves;Coffee estates and return`;

export const tours = data.split('\n').map((row) => {
  const [name, place, type, icon, color, travel, stay, food, fun, mode, hotel, special, days] = row.split('|');
  const costs = { Travel: +travel, Hotel: +stay, Food: +food, Activities: +fun };
  const plan = days.split(';');
  return { name, place, type, icon, color, costs, mode, hotel, plan, special: special.split(';'), price: Object.values(costs).reduce((a, b) => a + b) };
});

const rs = (n) => '₹' + n.toLocaleString('en-IN');
const key = () => 'bookings:' + (session.user?._id || 'me');
export const load = () => { try { return JSON.parse(localStorage.getItem(key())) || []; } catch { return []; } };
const save = (list) => localStorage.setItem(key(), JSON.stringify(list));
const when = (t) => new Date(t).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export function Bookings() {
  const [list, setList] = useState(load);
  const [tab, setTab] = useState('Upcoming');
  const cancel = async (id) => {
    if (!(await ask('Cancel this booking?', 'Cancel booking'))) return;
    const next = list.map((b) => (b.id === id ? { ...b, cancelled: Date.now() } : b));
    setList(next); save(next); toast('Booking cancelled. Refund recorded.');
  };
  const today = new Date().toLocaleDateString('en-CA');
  const kind = (b) => (b.cancelled ? 'Cancelled' : b.date < today ? 'Completed' : 'Upcoming');
  const shown = list.filter((b) => kind(b) === tab);
  return (
    <section className="sc wp">
      <header className="tm-head"><h2>My <em>bookings</em></h2><p>Your tickets, travel dates and payments.</p></header>
      <div className="tabs">{['Upcoming', 'Completed', 'Cancelled'].map((t) => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t} ({list.filter((b) => kind(b) === t).length})</button>)}</div>
      {!shown.length && <p className="empty">No {tab.toLowerCase()} trips. <a href="#">Browse packages</a></p>}
      {shown.map((b) => {
        const t = tours.find((x) => x.name === b.name);
        const days = Math.ceil((new Date(b.date) - new Date(today)) / 864e5);
        return (
          <article className="ticket" key={b.id}>
            <Photo title={wiki[t?.place]} />
            <div className="t-main">
              <h3>{b.name}</h3>
              <p>{t?.mode} · {t?.hotel}</p>
              <div className="sc-facts">{[['Travel date', new Date(b.date).toLocaleDateString('en-IN', { dateStyle: 'medium' })], ['Traveller', b.person], ['Guests', b.people], ['Phone', b.phone]].map(([k, v]) => <div key={k}><small>{k}</small><b>{v}</b></div>)}</div>
              <small>Booked {when(b.at || 0)}</small>
            </div>
            <div className="t-stub">
              <span className={'sc-state ' + (b.cancelled ? 'off' : '')}>{b.cancelled ? 'Cancelled' : 'Confirmed'}</span>
              {kind(b) === 'Upcoming' && <p>{days ? `${days} days to go` : 'Leaving today'}</p>}
              <strong>{rs(b.total)}</strong><small>{b.method}, demo payment</small><small>ID {b.id}</small>
              {t && <a href={'#tour/' + t.place}>View itinerary</a>}
              {kind(b) === 'Upcoming' && <button className="link" onClick={() => cancel(b.id)}>Cancel booking</button>}
            </div>
          </article>
        );
      })}
    </section>
  );
}

function Checkout({ tour, onClose, onPaid }) {
  const [f, setF] = useState({ name: '', phone: '', date: '', people: 1, method: 'UPI' });
  const [step, setStep] = useState('form');
  const set = (e) => setF({ ...f, [e.target.name]: e.target.value });
  const total = tour.price * f.people;
  const pay = (e) => {
    if (!valid(e)) return; setStep('paying');
    setTimeout(() => { onPaid({ id: 'TM' + Date.now().toString().slice(-8), at: Date.now(), name: tour.name, date: f.date, people: f.people, person: f.name, phone: f.phone, method: f.method, total }); setStep('done'); toast('Booking confirmed'); }, 1500);
  };
  if (step === 'done') return (
    <div className="sc-done">
      <svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" /><path d="M14 27l8 8 16-17" /></svg>
      <h2>Booking confirmed</h2>
      <p>{tour.name}, {f.date}. Demo payment of {rs(total)}; no money was taken.</p>
      <button className="btn" onClick={onClose}>Done</button>
    </div>
  );
  return (
    <form className="sc-form" noValidate onSubmit={pay}>
      <h3>Book {tour.name}</h3>
      <input data-label="Traveller name" name="name" required placeholder="Traveller name" value={f.name} onChange={set} />
      <input data-label="Phone number" name="phone" required pattern="[0-9]{10}" placeholder="10-digit phone number" value={f.phone} onChange={set} />
      <input data-label="Travel date" name="date" type="date" required min={new Date().toISOString().slice(0, 10)} value={f.date} onChange={set} />
      <label>Travellers<input data-label="Number of travellers" name="people" type="number" min="1" max="20" required value={f.people} onChange={set} /></label>
      <select name="method" value={f.method} onChange={set}><option>UPI</option><option>Debit or credit card</option><option>Net banking</option></select>
      <small>Demo checkout. No card details are collected and no money is charged.</small>
      <button className="btn" disabled={step === 'paying'}>{step === 'paying' ? 'Processing…' : 'Pay ' + rs(total)}</button>
    </form>
  );
}

export default function Showcase({ onPlan }) {
  const [q, setQ] = useState('');
  const [type, setType] = useState('All');
  const [max, setMax] = useState(35000);
  const [sort, setSort] = useState('top');
  const covers = ['Munnar', 'Pangong Tso', 'Valley of Flowers National Park', 'Radhanagar Beach'];
  const [cover, setCover] = useState(() => +localStorage.getItem('cover') || 0);
  const next = () => { const i = (cover + 1) % covers.length; localStorage.setItem('cover', i); setCover(i); };

  const list = tours.filter((t) => (type === 'All' || t.type === type) && t.price <= max
    && [t.name, t.place, ...t.special].join(' ').toLowerCase().includes(q.trim().toLowerCase()));
  if (sort !== 'top') list.sort((a, b) => sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : a.plan.length - b.plan.length);

  return (
    <section className="sc">
      <Photo title={covers[cover]} size={1920} className="banner">
        <div className="lamps" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <i key={i} />)}</div>
        <h2>Hello, {session.user?.name || 'traveller'}</h2>
        <p>Where to next?</p>
        <button className="swap" onClick={next}>Change cover</button>
        <button className="btn" onClick={() => onPlan({})}>Plan your own trip</button>
      </Photo>

      <h3>Top tour packages <small>Sample estimates per person</small></h3>
      <div className="sc-filters">
        <input placeholder="Search place or activity" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={type} onChange={(e) => setType(e.target.value)}>
          {['All', 'Beach', 'Mountains', 'Heritage', 'Nature', 'Adventure'].map((x) => <option key={x}>{x}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="top">Top picks</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="short">Shortest first</option>
        </select>
        <label>Budget up to {rs(max)}<input type="range" min="5000" max="35000" step="1000" value={max} onChange={(e) => setMax(+e.target.value)} /></label>
      </div>

      {!list.length && <p className="empty">No packages match. Raise the budget or clear the search.</p>}
      <div className="sc-grid">
        {list.map((t) => (
          <button className="sc-card" key={t.name} onClick={() => { location.hash = 'tour/' + t.place; }}>
            <Photo title={wiki[t.place]} />
            <span><b>{t.name}</b><small>{t.plan.length} days, {t.type}</small></span>
            <span><strong>{rs(t.price)}</strong><small>per person</small></span>
          </button>
        ))}
      </div>

    </section>
  );
}

export function TourPage({ place }) {
  const [booking, setBooking] = useState(false);
  const t = tours.find((x) => x.place === place);
  useEffect(() => { window.scrollTo(0, 0); setBooking(false); }, [place]);
  if (!t) return <p className="empty">Package not found. <a href="#">Back to trips</a></p>;
  return (
    <section className="sc">
      <a href="#">← All packages</a>
      <Photo title={wiki[t.place]} size={1920} className="banner">
        <h2>{t.name}</h2>
        <p>{t.place} · {t.plan.length} days · {t.type}</p>
      </Photo>
      <div className="sc-cols">
        <div className="card">
          <h3>About this trip</h3>
          <p>Travel: {t.mode}<br />Stay: {t.hotel} (shared room)</p>
          <div className="sc-tags">{t.special.map((x) => <span key={x}>{x}</span>)}</div>
          <h3>Day by day</h3>
          <ol className="sc-line">{t.plan.map((d, i) => <li key={d}><small>Day {i + 1}</small>{d}</li>)}</ol>
          <a href={'https://en.wikipedia.org/wiki/' + wiki[t.place]} target="_blank" rel="noreferrer">Photo source: Wikipedia</a>
        </div>
        <aside className="card">
          {booking ? <Checkout tour={t} onPaid={(b) => save([b, ...load()])} onClose={() => { location.hash = ''; }} /> : <>
            <h3>{rs(t.price)} <small>per person, sample estimate</small></h3>
            {Object.entries(t.costs).map(([k, v]) => <div className="sc-cost" key={k}><span>{k}</span><b>{rs(v)}</b></div>)}
            <button className="btn" onClick={() => setBooking(true)}>Book now</button>
          </>}
        </aside>
      </div>
    </section>
  );
}