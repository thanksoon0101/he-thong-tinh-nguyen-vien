import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api, dmy, timeRange } from '../api.js';
import { IconPin, IconUsers } from '../icons.jsx';

export default function EventDetail() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [msg, setMsg] = useState({});

  const load = () => api('GET', `/events/${id}`).then(setEvent).catch((e) => setMsg({ error: e.message }));
  useEffect(() => { load(); }, [id]);

  async function register(shiftId) {
    setMsg({});
    try {
      const data = await api('POST', `/shifts/${shiftId}/register`);
      setMsg({ ok: data.message });
      load();
    } catch (e) {
      setMsg({ error: e.message }); // BR01, BR02, BR05
    }
  }

  if (!event) return msg.error ? <p className="alert error">{msg.error}</p> : <p className="muted">Đang tải...</p>;

  return (
    <>
      <Link to="/" className="back">‹ Sự kiện</Link>
      <div className="hero-card">
        <h1>{event.name}</h1>
        <p><IconPin /> {event.location}</p>
        <p>{dmy(event.start_at)} · {timeRange(event.start_at, event.end_at)}</p>
        {event.description && <p className="desc">{event.description}</p>}
      </div>
      {msg.ok && <p className="alert success">{msg.ok}</p>}
      {msg.error && <p className="alert error">{msg.error}</p>}
      <h2>Chọn ca</h2>
      {event.shifts.length === 0 && <div className="empty-box">Sự kiện chưa có ca.</div>}
      {event.shifts.map((s) => {
        const full = s.remaining <= 0;
        const mine = s.my_status === 'registered' || s.my_status === 'completed';
        const pct = Math.min(100, Math.round((s.registered / s.capacity) * 100));
        return (
          <div key={s.id} className={`card shift-card${mine ? ' is-mine' : ''}`}>
            <div className="shift-head">
              <div>
                <h3>{s.name}</h3>
                <p className="meta">{timeRange(s.start_at, s.end_at)} · {dmy(s.start_at)}</p>
              </div>
              {mine ? (
                <span className="chip ok">Đã đăng ký</span>
              ) : (
                <button disabled={full} onClick={() => register(s.id)}>{full ? 'Hết chỗ' : 'Đăng ký'}</button>
              )}
            </div>
            <div className="seats">
              <div className="bar"><span style={{ width: pct + '%' }} className={full ? 'full' : ''} /></div>
              <span className="meta"><IconUsers /> Còn {s.remaining}/{s.capacity} chỗ</span>
            </div>
          </div>
        );
      })}
    </>
  );
}
