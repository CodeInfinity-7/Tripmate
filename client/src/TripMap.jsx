import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

/* Sample listings: swap for real trips from your API later. */
const SPOTS = [
  ['mumbai', 'Mumbai', 'Marine Drive weekend', 'city', 18.944, 72.823, 6500, 3, 14],
  ['goa', 'Goa', 'Beach house in Palolem', 'beach', 15.01, 74.023, 8500, 4, 20],
  ['hampi', 'Hampi', 'Ruins and boulders walk', 'heritage', 15.335, 76.46, 5500, 3, 9],
  ['munnar', 'Munnar', 'Tea hills escape', 'hills', 10.089, 77.06, 7800, 4, 11],
  ['jaisalmer', 'Jaisalmer', 'Desert camp nights', 'heritage', 26.916, 70.908, 9800, 4, 8],
  ['manali', 'Manali', 'Snow trek crew', 'hills', 32.24, 77.189, 12500, 5, 16],
  ['darjeeling', 'Darjeeling', 'Toy train and sunrise', 'hills', 27.041, 88.266, 11000, 4, 7],
].map(([s, name, title, type, lat, lng, price, days, going]) => ({ s, name, title, type, ll: [lat, lng], price, days, going }));

/* point t (0..1) on a curved path between two places */
const arc = (a, b, t) => {
  const c = [(a[0] + b[0]) / 2 + Math.abs(b[1] - a[1]) * 0.25 + 1, (a[1] + b[1]) / 2];
  return [0, 1].map((i) => (1 - t) ** 2 * a[i] + 2 * (1 - t) * t * c[i] + t * t * b[i]);
};

export default function TripMap({ Photo, loadPhoto, onStart }) {
  const box = useRef(null), map = useRef(null), popup = useRef(null), markers = useRef({}), plane = useRef(null), path = useRef(null), here = useRef(SPOTS[0]);
  const [node] = useState(() => document.createElement('div'));
  const [sel, setSel] = useState(SPOTS[0]);
  const [auto, setAuto] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const m = (map.current = L.map(box.current, { scrollWheelZoom: false }).setView([21.5, 79], 5));
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap contributors', className: 'tm-tiles' }).addTo(m);
    path.current = L.polyline([], { color: '#7c5cff', weight: 2.5, dashArray: '6 8' }).addTo(m);
    plane.current = L.marker(SPOTS[0].ll, { interactive: false, zIndexOffset: 1000, icon: L.divIcon({ className: 'tm-plane', iconSize: [34, 34], html: '<svg viewBox="0 0 24 24"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.500z"/></svg>' }) }).addTo(m);
    popup.current = L.popup({ closeButton: false, autoClose: false, closeOnClick: false, autoPan: false, minWidth: 230, maxWidth: 230, offset: [0, -20] }).setContent(node);
    SPOTS.forEach((p) => {
      const mk = L.marker(p.ll, { title: p.name, icon: L.divIcon({ className: 'tm-pin', iconSize: [44, 44], html: `<span>${p.name[0]}</span>` }) })
        .on('click', () => { setAuto(false); setSel(p); }).addTo(m);
      markers.current[p.s] = mk;
      loadPhoto(p.s).then((u) => { const el = mk.getElement()?.firstChild; if (u && el) { el.style.backgroundImage = `url("${u}")`; el.textContent = ''; } });
    });
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 });
    io.observe(box.current);
    return () => { io.disconnect(); m.remove(); };
  }, []);

  /* fly from the last place to the selected one, then show its card */
  useEffect(() => {
    if (!sel) return;
    const m = map.current, from = here.current.ll, to = sel.ll;
    Object.entries(markers.current).forEach(([k, mk]) => mk.getElement()?.classList.toggle('on', k === sel.s));
    const open = () => { here.current = sel; popup.current.setLatLng(to).openOn(m); setTimeout(() => m.panInside(to, { paddingTopLeft: [130, 340], paddingBottomRight: [130, 40] }), 50); };
    if (here.current.s === sel.s) { open(); return; }
    m.closePopup();
    m.flyToBounds(L.latLngBounds(from, to), { padding: [90, 90], maxZoom: 6, duration: 0.8 });
    let raf, start;
    const step = (now) => {
      start ??= now;
      const t = Math.min(1, (now - start) / 2200);
      const pos = arc(from, to, t), next = arc(from, to, Math.min(1, t + 0.02));
      plane.current.setLatLng(pos);
      path.current.setLatLngs(Array.from({ length: 41 }, (_, i) => arc(from, to, (i / 40) * t)));
      const svg = plane.current.getElement()?.firstChild;
      if (svg && t < 1) svg.style.transform = `rotate(${(Math.atan2(next[1] - pos[1], next[0] - pos[0]) * 180) / Math.PI}deg)`;
      if (t < 1) raf = requestAnimationFrame(step); else open();
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [sel]);

  /* auto tour while the map is on screen */
  useEffect(() => {
    if (!auto || !seen) return;
    const i = setTimeout(() => setSel(SPOTS[(SPOTS.indexOf(sel) + 1) % SPOTS.length]), 5500);
    return () => clearTimeout(i);
  }, [auto, seen, sel]);

  return (
    <section className="sec tm" id="map">
      <div className="head"><span className="eyebrow dark">Trip map</span><h2>Pick a point and fly there</h2></div>
      <div className="tm-wrap">
        <div className="tm-map" ref={box} />
        <button className="tm-play" onClick={() => setAuto(!auto)}>{auto ? 'Pause tour' : 'Play tour'}</button>
      </div>
      {sel && createPortal(
        <div className="tm-card">
          <Photo key={sel.s} k={sel.type === 'beach' ? 'beach' : sel.type === 'hills' ? 'mountain' : sel.type === 'city' ? 'city' : 'temple'} slug={sel.s} alt={sel.name} />
          <b>{sel.title}</b>
          <small>📍 {sel.name} · {sel.days} days · {sel.going} going</small>
          <div><strong>₹{sel.price.toLocaleString('en-IN')}</strong><button onClick={() => onStart('register')}>Join trip</button></div>
        </div>, node)}
    </section>
  );
}