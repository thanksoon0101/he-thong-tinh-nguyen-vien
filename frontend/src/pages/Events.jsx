import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, badge, dmy, hm } from '../api.js';
import { IconPin } from '../icons.jsx';

export default function Events() {
  const [events, setEvents] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('GET', '/events').then(setEvents).catch((e) => setError(e.message));
  }, []);

  return (
    <>
      <h1>Sự kiện sắp diễn ra</h1>
      <p className="subtitle">Chọn một sự kiện để xem các ca còn chỗ.</p>
      {error && <p className="alert error">{error}</p>}
      {!events && !error && <p className="muted">Đang tải...</p>}
      {events?.length === 0 && <div className="empty-box">Chưa có sự kiện nào. Bạn quay lại sau nhé.</div>}
      {events?.map((e) => {
        const b = badge(e.start_at);
        return (
          <Link key={e.id} to={`/events/${e.id}`} className="card event-card">
            <div className="date-badge"><strong>{b.day}</strong><span>{b.month}</span></div>
            <div className="grow">
              <h3>{e.name}</h3>
              <p className="meta">{hm(e.start_at)} – {hm(e.end_at)} · {dmy(e.start_at)}</p>
              <p className="meta"><IconPin /> {e.location}</p>
              <p className="org">{e.organizer}</p>
            </div>
            <span className="chev">›</span>
          </Link>
        );
      })}
    </>
  );
}
