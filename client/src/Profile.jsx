import { useEffect, useState } from 'react';
import { api, session, resizeImage } from './api.js';
import { toast, ask, valid } from './ui.js';

const vibes = ['mountain person', 'beach bum', 'chai over coffee', 'sunrise chaser', 'foodie', 'solo era', 'squad trips', 'budget queen'];

export default function Profile() {
  const key = 'wall:' + (session.user?._id || 'me');
  const [u, setU] = useState(null);
  const [wall, setWall] = useState({});
  const [caption, setCaption] = useState('');
  const [wish, setWish] = useState('');
  const { photos = [], wishes = [], tags = [] } = wall;

  useEffect(() => { api('/users/me').then((me) => {
    setU(me);
    let old = {}; try { old = JSON.parse(localStorage.getItem(key)) || {}; } catch { /* nothing saved */ }
    if (!me.tags?.length && !me.wishes?.length && !me.photos?.length && (old.tags || old.wishes || old.photos)) { setWall(old); api('/users/me', 'PUT', old).catch((e) => toast(e.message, true)); }
    else setWall({ tags: me.tags, wishes: me.wishes, photos: me.photos });
  }).catch((e) => toast(e.message, true)); }, []);
  const keep = (patch) => {
    const next = { ...wall, ...patch };
    if ((next.photos?.length || 0) > 12) { toast('Your wall holds 12 pictures. Remove one first.', true); return false; }
    setWall(next); api('/users/me', 'PUT', patch).catch((e) => toast(e.message, true)); return true;
  };
  if (!u) return <p className="empty">Loading...</p>;

  const face = async (e) => { try { setU({ ...u, avatar: await resizeImage(e.target.files[0]) }); toast('Press Save profile to keep the new photo'); } catch (x) { toast(x.message, true); } };
  const pin = async (e) => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    try { if (keep({ photos: [{ id: Date.now(), src: await resizeImage(file, 600), caption: caption.trim() }, ...photos] })) { setCaption(''); toast('Memory added'); } }
    catch (x) { toast(x.message, true); }
  };
  const drop = async (id) => { if (await ask('Remove this picture from your wall?', 'Remove')) keep({ photos: photos.filter((x) => x.id !== id) }); };
  const slots = Math.max(6, Math.ceil((photos.length + 1) / 3) * 3);
  const save = async (e) => {
    if (!valid(e)) return;
    try { const r = await api('/users/me', 'PUT', { name: u.name, city: u.city, bio: u.bio, avatar: u.avatar }); session.save(session.token, { ...session.user, name: r.name, avatar: r.avatar }); toast('Profile saved'); }
    catch (x) { toast(x.message, true); }
  };
  const addWish = (e) => { if (!valid(e)) return; if (keep({ wishes: [...wishes, { id: Date.now(), text: wish.trim() }] })) { setWish(''); toast('Added to your wishlist'); } };

  return (
    <section>
      <div className="card who">
        <label className="face" title="Change photo">
          {u.avatar ? <img src={u.avatar} alt="" /> : <span>{(u.name || '?')[0].toUpperCase()}</span>}
          <input hidden type="file" accept="image/*" onChange={face} />
        </label>
        <div><h2>{u.name}</h2><p>{u.bio || 'collecting sunsets, not things ✨'}</p></div>
      </div>
      <div className="sc-cols">
        <form className="card form" noValidate onSubmit={save}>
          <h3>About you</h3>
          <input data-label="Name" required minLength={2} placeholder="Name" value={u.name} onChange={(e) => setU({ ...u, name: e.target.value })} />
          <input placeholder="Home city" value={u.city} onChange={(e) => setU({ ...u, city: e.target.value })} />
          <textarea placeholder="Bio" maxLength={300} value={u.bio} onChange={(e) => setU({ ...u, bio: e.target.value })} />
          <div className="chips">{vibes.map((v) => <button type="button" key={v} className={tags.includes(v) ? 'on' : ''} onClick={() => keep({ tags: tags.includes(v) ? tags.filter((x) => x !== v) : [...tags, v] })}>{v}</button>)}</div>
          <button className="btn">Save profile</button>
        </form>
        <div className="card">
          <h3>Wishlist</h3>
          <form className="row" noValidate onSubmit={addWish}>
            <input data-label="Place" required placeholder="Where do you want to go?" value={wish} onChange={(e) => setWish(e.target.value)} />
            <button className="btn">Add</button>
          </form>
          {!wishes.length && <p className="empty">Nothing yet. Add your first dream place.</p>}
          {wishes.map((w) => (
            <div className="row line" key={w.id}>
              <label className="grow row"><input type="checkbox" checked={!!w.done} onChange={() => keep({ wishes: wishes.map((x) => (x.id === w.id ? { ...x, done: !x.done } : x)) })} /><span className={w.done ? 'done' : ''}>{w.text}</span></label>
              <button className="link" onClick={() => keep({ wishes: wishes.filter((x) => x.id !== w.id) })}>Remove</button>
            </div>
          ))}
        </div>
      </div>
      <div className="wall">
        <h2>Memory wall</h2>
        <p>Type a caption if you like, then tap an empty frame to add your picture.</p>
        <input maxLength={40} placeholder="Caption for your next photo" value={caption} onChange={(e) => setCaption(e.target.value)} />
        <div className="pins">{Array.from({ length: slots }, (_, i) => {
          const m = photos[photos.length - 1 - i];
          return (
            <div className="slot" key={m?.id || 'empty' + i}>
              {m ? <figure><img src={m.src} alt={m.caption || 'Trip memory'} /><figcaption>{m.caption || 'A good day'}</figcaption><button className="link" onClick={() => drop(m.id)}>Remove</button></figure>
                : <figure><label tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.click()}>+ Add photo<input hidden type="file" accept="image/*" onChange={pin} /></label><figcaption>&nbsp;</figcaption></figure>}
            </div>
          );
        })}</div>
      </div>
    </section>
  );
}