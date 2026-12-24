import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, getUser, dmy, timeRange } from '../api.js';

const emptyEvent = { name: '', location: '', description: '', startAt: '', endAt: '' };
const emptyShift = { name: '', startAt: '', endAt: '', capacity: 10 };

// Ban tổ chức: tạo sự kiện, thêm ca, mở mã QR và danh sách điểm danh
export default function ManageEvents() {
  const me = getUser();
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(emptyEvent);
  const [msg, setMsg] = useState({});
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const load = () => api('GET', '/events').then((all) => setEvents(all.filter((e) => e.organizer_id === me.id)));
  useEffect(() => { load(); }, []);

  async function createEvent(e) {
    e.preventDefault();
    setMsg({});
    try {
      await api('POST', '/events', form);
      setForm(emptyEvent);
      setMsg({ ok: 'Đã tạo sự kiện' });
      load();
    } catch (err) {
      setMsg({ error: err.message });
    }
  }

  return (
    <>
      <h1>Quản lý sự kiện</h1>
      <p className="subtitle">Tạo sự kiện, chia ca, mở mã QR điểm danh và chốt vắng sau ca.</p>
      <form className="card" onSubmit={createEvent}>
        <h2>Tạo sự kiện mới</h2>
        <label>Tên sự kiện<input value={form.name} onChange={set('name')} required /></label>
        <label>Địa điểm<input value={form.location} onChange={set('location')} required /></label>
        <label>Mô tả<textarea value={form.description} onChange={set('description')} /></label>
        <div className="row">
          <label>Bắt đầu<input type="datetime-local" value={form.startAt} onChange={set('startAt')} required /></label>
          <label>Kết thúc<input type="datetime-local" value={form.endAt} onChange={set('endAt')} required /></label>
        </div>
        {msg.ok && <p className="alert success">{msg.ok}</p>}
        {msg.error && <p className="alert error">{msg.error}</p>}
        <button type="submit">Tạo sự kiện</button>
      </form>
      {events.length === 0 && <p className="empty-box">Bạn chưa tạo sự kiện nào.</p>}
      {events.map((e) => <EventShifts key={e.id} event={e} />)}
    </>
  );
}

function EventShifts({ event }) {
  const [detail, setDetail] = useState(null);
  const [form, setForm] = useState(emptyShift);
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const load = () => api('GET', `/events/${event.id}`).then(setDetail);
  useEffect(() => { load(); }, [event.id]);

  async function addShift(e) {
    e.preventDefault();
    setError('');
    try {
      await api('POST', `/events/${event.id}/shifts`, form);
      setForm(emptyShift);
      load();
    } catch (err) {
      setError(err.message); // BR01: số chỗ > 0
    }
  }

  return (
    <div className="card">
      <h3>{event.name}</h3>
      <p className="meta">{event.location} · {dmy(event.start_at)} · {timeRange(event.start_at, event.end_at)}</p>
      {detail?.shifts.map((s) => (
        <div key={s.id} className="row line">
          <span><strong>{s.name}</strong> · {dmy(s.start_at)} {timeRange(s.start_at, s.end_at)} · {s.registered}/{s.capacity} người</span>
          <span className="actions tight">
            <Link to={`/shifts/${s.id}/qr`} className="button small">Mã QR</Link>
            <Link to={`/shifts/${s.id}/attendance`} className="button small ghost">Điểm danh</Link>
          </span>
        </div>
      ))}
      <form className="shift-form" onSubmit={addShift}>
        <label>Tên ca<input placeholder="Ví dụ: Ca sáng" value={form.name} onChange={set('name')} required /></label>
        <label>Bắt đầu<input type="datetime-local" value={form.startAt} onChange={set('startAt')} required /></label>
        <label>Kết thúc<input type="datetime-local" value={form.endAt} onChange={set('endAt')} required /></label>
        <label>Số chỗ<input type="number" min="1" value={form.capacity} onChange={set('capacity')} required /></label>
        <button type="submit">Thêm ca</button>
      </form>
      {error && <p className="alert error">{error}</p>}
    </div>
  );
}
