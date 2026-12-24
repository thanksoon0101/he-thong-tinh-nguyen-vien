import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, badge, hm, timeRange } from '../api.js';
import { IconPin } from '../icons.jsx';

const STATUS = {
  registered: ['Sắp diễn ra', 'info'],
  completed: ['Hoàn thành', 'ok'],
  absent: ['Vắng', 'bad'],
};

export default function MySchedule() {
  const [rows, setRows] = useState(null);
  const [msg, setMsg] = useState({});

  const load = () => api('GET', '/registrations/mine').then(setRows).catch((e) => setMsg({ error: e.message }));
  useEffect(() => { load(); }, []);

  async function cancel(id) {
    if (!window.confirm('Bạn chắc chắn muốn hủy ca này?')) return;
    setMsg({});
    try {
      const data = await api('DELETE', `/registrations/${id}`);
      setMsg({ ok: data.message });
      load();
    } catch (e) {
      setMsg({ error: e.message }); // BR03
    }
  }

  return (
    <>
      <h1>Lịch của tôi</h1>
      <p className="subtitle">Chỉ hủy được ca khi còn từ 24 giờ trở lên trước giờ bắt đầu.</p>
      {msg.ok && <p className="alert success">{msg.ok}</p>}
      {msg.error && <p className="alert error">{msg.error}</p>}
      {!rows && <p className="muted">Đang tải...</p>}
      {rows?.length === 0 && <div className="empty-box">Bạn chưa đăng ký ca nào. <Link to="/">Xem sự kiện</Link></div>}
      {rows?.map((r) => {
        const b = badge(r.start_at);
        const started = new Date(r.start_at) <= new Date();
        const ended = new Date(r.end_at) <= new Date();
        let [label, tone] = STATUS[r.status];
        if (r.status === 'registered' && ended) [label, tone] = ['Chờ Ban tổ chức chốt', 'warn'];
        else if (r.status === 'registered' && started) [label, tone] = ['Đang diễn ra', 'ok'];
        return (
          <div key={r.id} className="card event-card">
            <div className="date-badge"><strong>{b.day}</strong><span>{b.month}</span></div>
            <div className="grow">
              <div className="shift-head">
                <h3>{r.event_name}</h3>
                <span className={`chip ${tone}`}>{label}</span>
              </div>
              <p className="meta">{r.shift_name} · {timeRange(r.start_at, r.end_at)}</p>
              <p className="meta"><IconPin /> {r.location}</p>
              {r.check_in_at && (
                <p className="meta">Vào {hm(r.check_in_at)}{r.check_out_at && ` · Ra ${hm(r.check_out_at)}`}</p>
              )}
              {r.status === 'registered' && !ended && (
                <div className="actions">
                  <Link to="/scan" className="button small">Quét QR</Link>
                  {!started && <button className="secondary small" onClick={() => cancel(r.id)}>Hủy ca</button>}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
}
