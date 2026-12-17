import { useEffect, useState, useRef } from 'react';
import { api, session, resizeImage } from './api.js';
import Landing from './Landing.jsx';

const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '');
const Avatar = ({ u, size = 36 }) =>
  u?.avatar ? <img className="av" style={{ width: size, height: size }} src={u.avatar} alt={u.name} />
    : <span className="av ph" style={{ width: size, height: size, fontSize: size / 2.2 }}>{(u?.name || '?')[0].toUpperCase()}</span>;

import { toast, valid, ask } from './ui.js';
import Profile from './Profile.jsx';
import LoginScene from './LoginScene.jsx';
import Showcase, { Bookings, TourPage, Photo, wiki } from './Showcase.jsx';
function useForm(init) {
  const [v, setV] = useState(init);
  return [v, (e) => setV({ ...v, [e.target.name]: e.target.value }), setV];
}

function Auth({ onDone, start = 'login', back }) {
  const [mode, setMode] = useState(start);
  const [f, set] = useForm({ name: '', email: '', password: '' });
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    if (!valid(e)) return; setErr(''); setBusy(true);
    try {
      const r = await api('/auth/' + (mode === 'forgot' ? 'reset' : mode), 'POST', f);
      if (mode === 'forgot') { setMode('login'); setNote('Password changed. Sign in with your new one.'); setBusy(false); }
      else { session.save(r.token, r.user); toast('Welcome, ' + r.user.name); onDone(); }
    }
    catch (x) { toast(x.message, true); setBusy(false); }
  };
  return (
    <div className="login">
    <LoginScene />
    <div className="hero">
      <button type="button" className="link" onClick={back}>← Back to home</button>
      <h1>{mode === 'login' ? 'Welcome back' : mode === 'register' ? 'Join tripmates' : 'Reset password'}</h1>
      <p>{note || (mode === 'login' ? 'Sign in to your tripmates account' : mode === 'register' ? 'Create an account and find your people.' : 'Enter your email and a new password.')}</p>
      <form className="card auth" noValidate onSubmit={submit}>
        {mode === 'register' && <label>Name<input data-label="Name" required minLength={2} name="name" placeholder="Your name" value={f.name} onChange={set} /></label>}
        <label>Email<input data-label="Email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" value={f.email} onChange={set} /></label>
        <label>{mode === 'forgot' ? 'New password' : 'Password'}
          <span className="pw">
            <input data-label="Password" name="password" type={show ? 'text' : 'password'} required minLength={6} placeholder="6+ characters" value={f.password} onChange={set} />
            <button type="button" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
          </span>
        </label>
        {mode === 'login' && <button type="button" className="link" onClick={() => { setMode('forgot'); setNote(''); setErr(''); }}>Forgot password?</button>}
        {err && <p className="err">{err}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : mode === 'register' ? 'Create account' : 'Change password'}</button>
        <button type="button" className="link" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setNote(''); setErr(''); }}>
          {mode === 'login' ? 'New here? Sign up' : mode === 'register' ? 'Have an account? Log in' : 'Back to sign in'}
        </button>
      </form>
    </div>
    </div>
  );
}

const toList = (v) => CATS.map((what) => ({ what, amount: Number(v[what]) })).filter((e) => e.amount > 0);
const Costs = ({ v, set }) => <div className="exp">{CATS.map((c) => <label key={c}><span>{c}</span><input type="number" min="0" placeholder="₹ 0" value={v[c] || ''} onChange={(e) => set({ ...v, [c]: e.target.value })} /></label>)}</div>;

const money = (b) => (!b ? 'Budget not added' : isNaN(b) ? b : 'About ₹' + Number(b).toLocaleString('en-IN') + ' per person');
const Place = ({ name }) => <Photo title={wiki[name] || name.trim()} className="tm-place" />;

function Who({ id, close }) {
  const [u, setU] = useState(null);
  useEffect(() => { api('/users/' + id).then(setU).catch((e) => { toast(e.message, true); close(); }); }, [id]);
  return (
    <div className="tm-over" onClick={close}>
      <div className="card tm-who" role="dialog" aria-modal="true" aria-label="Profile" onClick={(e) => e.stopPropagation()}>
        <button className="link" onClick={close}>Close</button>
        {!u ? <p>Loading...</p> : <>
          <div className="row"><Avatar u={u} size={64} /><div><h2>{u.name}</h2><small>{u.city}</small></div></div>
          <p>{u.bio || 'No bio yet.'}</p>
          <div className="row wrap">{u.tags?.map((v) => <span className="pill" key={v}>{v}</span>)}</div>
          <h3>Wishlist</h3><p>{u.wishes?.map((w) => w.text).join(', ') || 'Nothing added yet.'}</p>
          <h3>Memory wall</h3>
          <div className="tm-pics">{u.photos?.map((p) => <figure key={p.id}><img src={p.src} alt={p.caption || 'Trip memory'} /><figcaption>{p.caption}</figcaption></figure>)}</div>
          {!u.photos?.length && <p className="meta">No pictures yet.</p>}
        </>}
      </div>
    </div>
  );
}

function Bell({ open }) {
  const [list, setList] = useState([]);
  const [show, setShow] = useState(false);
  const load = () => api('/users/me/notes').then(setList).catch(() => {}); // a failed poll retries next time
  useEffect(() => { load(); const i = setInterval(load, 10000); return () => clearInterval(i); }, []);
  const unread = list.filter((n) => !n.read).length;
  const toggle = () => { setShow(!show); if (!show && unread) api('/users/me/notes/read', 'POST').then(load).catch(() => {}); };
  return (
    <div className="tm-bell">
      <button className="tm-icon" onClick={toggle} aria-expanded={show} aria-label={`Notifications, ${unread} unread`} title="Notifications">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></svg>
        {unread > 0 && <b>{unread}</b>}
      </button>
      {show && <div className="tm-notes">{list.map((n) => <button key={n._id} onClick={() => { setShow(false); open(n.trip); }}>{n.text}<small>{new Date(n.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</small></button>)}{!list.length && <p className="empty">No notifications yet.</p>}</div>}
    </div>
  );
}

function Extras({ t, id, act, me }) {
  const [r, setR] = useState({ rating: 5, text: '' });
  const ended = t.endDate && new Date(t.endDate) < new Date();
  return (
    <>
      <div className="card">
        <b>Ratings and feedback</b>
        {t.reviews?.map((x) => <div className="line" key={x._id}>{'★'.repeat(x.rating)} {x.text}<small>{x.user?.name}</small></div>)}
        {!t.reviews?.length && <p className="meta">{ended ? 'No reviews yet.' : 'Members can rate this trip after it ends.'}</p>}
        {ended && t.isMember && t.host._id !== me && <form className="row wrap" onSubmit={(e) => { e.preventDefault(); act(() => api(`/trips/${id}/reviews`, 'POST', r), 'Review saved'); }}>
          <select aria-label="Stars" value={r.rating} onChange={(e) => setR({ ...r, rating: Number(e.target.value) })}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}</select>
          <input className="grow" maxLength={300} aria-label="Feedback" placeholder="How was the trip and the host?" value={r.text} onChange={(e) => setR({ ...r, text: e.target.value })} /><button className="btn">Submit review</button>
        </form>}
      </div>
    </>
  );
}

function Trips({ open, draft }) {
  const [trips, setTrips] = useState([]);
  const [mine, setMine] = useState(false);
  const [show, setShow] = useState(false);
  const [f, set, reset] = useForm({ title: '', destination: '', startDate: '', endDate: '', spots: 3, companions: 0, budget: '', description: '' });
  const [err, setErr] = useState('');
  const [costs, setCosts] = useState({});
  const [q, setQ] = useState('');
  const [from, setFrom] = useState('');
  const [max, setMax] = useState('');
  const [only, setOnly] = useState(false);
  const [who, setWho] = useState(null);
  const load = () => api('/trips' + (mine ? '?mine=1' : '')).then(setTrips).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, [mine]);
  useEffect(() => { if (draft) { reset({ ...f, ...draft }); setShow(true); } }, [draft]);
  const post = async (e) => {
    if (!valid(e)) return;
    if (f.endDate < f.startDate) return toast('End date is before start date', true);
    try { const t = await api('/trips', 'POST', { ...f, expenses: toList(costs) }); setCosts({}); reset({ ...f, title: '', destination: '' }); setShow(false); toast('Trip posted. Others can join now.'); open(t._id); }
    catch (x) { toast(x.message, true); }
  };
  return (
    <div className="wp">
      <header className="tm-head"><h2>Group <em>trips</em></h2><p>Find people going your way, or post your own plan.</p></header>
      <div className="bar">
        <div className="tabs"><button className={!mine ? 'on' : ''} onClick={() => setMine(false)}>Explore</button><button className={mine ? 'on' : ''} onClick={() => setMine(true)}>My trips</button></div>
        <button className="btn" onClick={() => setShow(!show)}>{show ? 'Close' : '+ Post a trip'}</button>
      </div>
      {show && (
        <form className="card grid" noValidate onSubmit={post}>
          <input required data-label="Trip title" name="title" placeholder="Trip title" value={f.title} onChange={set} />
          <input required data-label="Destination" name="destination" placeholder="Where to?" value={f.destination} onChange={set} />
          <input required data-label="Start date" name="startDate" type="date" value={f.startDate} onChange={set} />
          <input required data-label="End date" name="endDate" type="date" value={f.endDate} onChange={set} />
          <input name="spots" type="number" min="1" placeholder="Spots for others" value={f.spots} onChange={set} />
          <label>People already with you<input name="companions" type="number" min="0" max="50" value={f.companions} onChange={set} /></label>
          <input required data-label="Approximate budget" name="budget" type="number" min="1" placeholder="Approx budget per person (₹)" value={f.budget} onChange={set} />
          <div className="wide"><b>Expected cost per person</b><Costs v={costs} set={setCosts} /></div>
          <textarea className="wide" name="description" placeholder="Tell people about the plan. You can even come with us!" value={f.description} onChange={set} />
          {err && <p className="err wide">{err}</p>}
          <button className="btn wide">Post trip</button>
        </form>
      )}
      {err && !show && <p className="err">{err}</p>}
      <input className="tm-find" type="search" aria-label="Search trips" placeholder="Search by destination or title" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="row wrap tm-filters">
        <label>Starts on or after<input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label>Maximum budget (₹)<input type="number" min="0" value={max} onChange={(e) => setMax(e.target.value)} /></label>
 <button className="btn ghost" aria-pressed={only} onClick={() => setOnly(!only)}>{only ? 'Show all trips' : 'Saved trips'}</button>
      </div>
      {!trips.length && <p className="empty">{mine ? 'You have not joined any trips yet.' : 'No trips yet. Post the first one!'}</p>}
      {trips.filter((t) => (!only || t.saved) && (t.title + ' ' + t.destination).toLowerCase().includes(q.toLowerCase()) && (!from || String(t.startDate).slice(0, 10) >= from) && (!max || (Number(t.budget) > 0 && Number(t.budget) <= Number(max)))).map((t) => (
        <div className="card" key={t._id}>
          <Place name={t.destination} />
          {t.pending > 0 && <button className="tm-alert" onClick={() => open(t._id)}>{t.pending} join {t.pending > 1 ? 'requests' : 'request'} waiting for you</button>}
          <button className="row tm-person" onClick={() => setWho(t.host._id)}><Avatar u={t.host} /><span><b>{t.title}</b><small>by {t.host?.name}</small></span></button>
          <p className="meta">{t.destination} · {fmt(t.startDate)}{t.endDate && ' – ' + fmt(t.endDate)} · <b>{money(t.budget)}</b></p>
          <p>{t.description}</p>
          <div className="row"><span className="pill">{t.members.length + (t.companions || 0)} going</span><span className="pill">{Math.max(0, t.spots - (t.members.length - 1))} spots left</span><span className="grow" /><button className="link" onClick={() => api(`/users/me/saved/${t._id}`, 'POST').then(load).catch((e) => toast(e.message, true))}>{t.saved ? 'Saved ✓' : 'Save'}</button><button className="btn ghost" onClick={() => open(t._id)}>View</button></div>
        </div>
      ))}
      {who && <Who id={who} close={() => setWho(null)} />}
    </div>
  );
}

const CATS = ['Travel', 'Food', 'Hotel', 'Activities', 'Shopping', 'Other'];

function Trip({ id, back }) {
  const [t, setT] = useState(null);
  const [edit, setEdit] = useState(null); // host's expense draft
  const [join, setJoin] = useState({ name: session.user?.name || '', phone: '', age: '', note: '' });
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const [who, setWho] = useState(null);
  const box = useRef(null);
  const [draft, setDraft] = useState(null);
  const saveTrip = (e) => { e.preventDefault(); act(async () => { await api(`/trips/${id}`, 'PUT', draft); setDraft(null); }, 'Trip updated'); };
  const cancelTrip = async () => {
    if (!(await ask('Cancel this trip for everyone?', 'Cancel trip'))) return;
    try { await api(`/trips/${id}`, 'DELETE'); toast('Trip cancelled'); back(); } catch (x) { toast(x.message, true); }
  };
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [t?.messages.length, t?.isMember]);
  const me = session.user?._id;
  const load = () => api('/trips/' + id).then(setT).catch((e) => setErr(e.message));
  useEffect(() => { load(); const i = setInterval(load, 4000); return () => clearInterval(i); }, [id]); // simple polling keeps chat fresh
  const act = async (fn, ok) => { try { await fn(); await load(); if (ok) toast(ok); } catch (e) { toast(e.message, true); } };
  if (!t) return <><button className="link" onClick={back}>← Back</button><p className="empty">{err || 'Loading...'}</p></>;

  const total = t.expenses.reduce((a, e) => a + e.amount, 0);
  const host = t.host._id === me;

  return (
    <>
      <button className="link" onClick={back}>← Back</button>
      <div className="card">
        <Place name={t.destination} />
        <h2>{t.title}</h2>
        <p className="meta">{t.destination} · {fmt(t.startDate)}{t.endDate && ' – ' + fmt(t.endDate)} · <b>{money(t.budget)}</b></p>
        <p>{t.description}</p>
        <p className="meta">Host rating: {t.hostRating || 'no reviews yet'}</p>
        <div className="row wrap">{t.members.map((m) => <button className="pill tm-person" key={m._id} onClick={() => setWho(m._id)}><Avatar u={m} size={20} /> {m.name}{m._id === t.host._id && ' (host)'}</button>)}</div>
        <div className="row" style={{ marginTop: 12 }}>
          {t.isMember && t.host._id !== me && <button className="btn ghost" onClick={() => act(() => api(`/trips/${id}/leave`, 'POST'))}>Leave</button>}
        </div>
        {t.companions > 0 && <p className="meta">+ {t.companions} already with the host</p>}
        {t.requested && <p className="meta">Request sent. Waiting for the host to approve it.</p>}
        {err && <p className="err">{err}</p>}
      </div>
      {host && (
        <div className="card tm-req">
          <b>Join requests ({t.requests?.filter((r) => !r.approved).length || 0} waiting)</b>
          {!t.requests?.length && <p className="empty">No requests yet. They show up here when someone asks to join.</p>}
          {[...(t.requests || [])].sort((a, b) => a.approved - b.approved).map((r) => <div className="row wrap line" key={r._id}><span className="grow">{r.name}, {r.age} · {r.phone}{r.note && <small> {r.note}</small>}</span>
            {r.approved ? <small>Approved</small> : [true, false].map((ok) => <button key={String(ok)} className="btn ghost" onClick={() => act(() => api(`/trips/${id}/requests/${r._id}`, 'POST', { approve: ok }))}>{ok ? 'Approve' : 'Decline'}</button>)}</div>)}
        </div>
      )}
      <div className="card">
        <b>Expected cost per person</b>
        {edit ? <Costs v={edit} set={setEdit} /> : t.expenses.map((e) => <div className="row line" key={e._id}><span className="grow">{e.what}</span><b>₹{e.amount.toLocaleString('en-IN')}</b></div>)}
        {!edit && (t.expenses.length ? <div className="total"><span>Total</span><b>₹{total.toLocaleString('en-IN')}</b></div> : <p className="empty">Expenses not added</p>)}
        {host && <button className="btn ghost" onClick={() => { if (!edit) return setEdit(Object.fromEntries(t.expenses.map((e) => [e.what, e.amount]))); act(async () => { await api(`/trips/${id}/expenses`, 'PUT', { expenses: toList(edit) }); setEdit(null); }, 'Expenses saved'); }}>{edit ? 'Save expenses' : 'Edit expenses'}</button>}
      </div>
      {!t.isMember && !t.requested && (
        <form className="card grid" onSubmit={(e) => { e.preventDefault(); act(() => api(`/trips/${id}/join`, 'POST', join), 'Request sent to the host'); }}>
          <b className="wide">Ask to join. Only the host sees these details.</b>
          {[['name', 'Your name', 'text'], ['phone', 'Phone number', 'tel'], ['age', 'Age (18 or above)', 'number'], ['note', 'Note (optional)', 'text']].map(([k, label, type]) =>
            <input key={k} type={type} min={k === 'age' ? 18 : undefined} required={k !== 'note'} aria-label={label} placeholder={label} value={join[k]} onChange={(e) => setJoin({ ...join, [k]: e.target.value })} />)}
          <button className="btn wide">Send request</button>
        </form>
      )}
      {(t.plan || host) && <div className="card">
        <b>Day-by-day plan</b>
        {t.plan ? <p style={{ whiteSpace: 'pre-line' }}>{t.plan}</p> : <p className="meta">Use Edit trip to add a plan.</p>}
      </div>}
      {host && (draft ? (
        <form className="card grid" onSubmit={saveTrip}>
          {[['title', 'Title'], ['destination', 'Destination'], ['startDate', 'Start date', 'date'], ['endDate', 'End date', 'date'], ['spots', 'Spots for others', 'number'], ['companions', 'People already with you', 'number'], ['budget', 'Budget per person (₹)', 'number']].map(([k, label, type]) =>
            <label key={k}>{label}<input type={type} required={!['companions', 'budget'].includes(k)} min={type === 'number' ? (k === 'companions' ? 0 : 1) : undefined} value={draft[k]} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} /></label>)}
          {[['description', 'Description', 600], ['plan', 'Plan, one line per day', 2000]].map(([k, label, n]) =>
            <label className="wide" key={k}>{label}<textarea maxLength={n} value={draft[k]} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} /></label>)}
          <button className="btn">Save changes</button><button type="button" className="btn ghost" onClick={() => setDraft(null)}>Discard changes</button>
        </form>
      ) : (
        <div className="row">
          <button className="btn ghost" onClick={() => setDraft({ title: t.title, destination: t.destination, startDate: String(t.startDate || '').slice(0, 10), endDate: String(t.endDate || '').slice(0, 10), spots: t.spots, companions: t.companions || 0, budget: t.budget || '', description: t.description, plan: t.plan || '' })}>Edit trip</button>
          <button className="link" onClick={cancelTrip}>Cancel trip</button>
        </div>
      ))}
      {t.isMember && (
        <div className="card">
              <div className="tm-chat" ref={box}>{t.messages.length ? t.messages.map((m) => (
                <div key={m._id} className={'tm-msg' + (m.user?._id === me ? ' me' : '')}>
                  {m.user?._id !== me && <Avatar u={m.user} size={30} />}
                  <div>{m.user?._id !== me && <b>{m.user?.name}</b>}<span>{m.text}</span><time>{new Date(m.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</time></div>
                </div>)) : <p className="empty">No messages yet. Say hello.</p>}</div>
              <form className="row" onSubmit={(e) => { e.preventDefault(); const v = text.trim(); if (!v) return; setText(''); act(() => api(`/trips/${id}/messages`, 'POST', { text: v })); }}>
                <input className="grow" maxLength={500} aria-label="Message" value={text} onChange={(e) => setText(e.target.value)} placeholder="Message the group" /><button className="btn">Send</button>
              </form>
        </div>
      )}
      <Extras key={id} t={t} id={id} act={act} me={me} />
      {who && <Who id={who} close={() => setWho(null)} />}
    </>
  );
}

export default function App() {
  const [authed, setAuthed] = useState(!!session.token);
  const [entry, setEntry] = useState(null); // null = landing page, 'login' | 'register' = auth screen
  const [page, setPage] = useState('trips');
  const [tripId, setTripId] = useState(null);
  const [draft, setDraft] = useState(null);
  const [hash, setHash] = useState(location.hash);
  useEffect(() => { const f = () => setHash(location.hash); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  const place = hash.startsWith('#tour/') ? decodeURIComponent(hash.slice(6)) : '';
  if (!authed) return entry ? <Auth start={entry} back={() => setEntry(null)} onDone={() => setAuthed(true)} /> : <Landing onStart={setEntry} />;
  const go = (p) => { location.hash = ''; setPage(p); setTripId(null); };
  return (
    <div className="app">
      <header className="nav solid">
        <a href="#" className="brand" onClick={() => go('trips')}>✈ tripmates</a>
        <nav>{[['trips', 'Home'], ['group', 'Group trips'], ['my bookings', 'Bookings'], ['profile', 'Profile']].map(([p, label]) => <a key={p} href="#" className={page === p ? 'on' : ''} onClick={(e) => { e.preventDefault(); go(p); }}>{label}</a>)}</nav>
        <Bell open={(id) => { location.hash = ''; setPage('group'); setTripId(id); }} />
        <div className="nav-r"><button className="lbtn sm sun" onClick={() => { session.clear(); location.hash = ''; setAuthed(false); }}>Log out</button></div>
      </header>
      <main>
        {place ? <TourPage place={place} /> : <>
        {page === 'trips' && <Showcase onPlan={(d) => { setDraft(d); go('group'); }} />}
        {page === 'group' && (tripId ? <Trip id={tripId} back={() => setTripId(null)} /> : <Trips open={setTripId} draft={draft} />)}
        {page === 'my bookings' && <Bookings />}
        {page === 'profile' && <Profile />}
        </>}
      </main>
    </div>
  );
}