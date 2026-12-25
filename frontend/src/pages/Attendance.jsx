import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api, dmy, hm, timeRange } from '../api.js';

const STATUS = {
  registered: ['Đã đăng ký', 'info'],
  completed: ['Hoàn thành', 'ok'],
  absent: ['Vắng', 'bad'],
};

export default function Attendance() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [msg, setMsg] = useState({});

  const load = () => api('GET', `/shifts/${id}/attendance`).then(setData).catch((e) => setMsg({ error: e.message }));
  useEffect(() => { load(); }, [id]);

  async function close() {
    if (!window.confirm('Chốt vắng cho những người chưa điểm danh vào?')) return;
    setMsg({});
    try {
      const res = await api('POST', `/shifts/${id}/close`);
      setMsg({ ok: res.message });
      load();
    } catch (e) {
      setMsg({ error: e.message }); // "Ca chưa kết thúc"
    }
  }

  if (!data) return msg.error ? <p className="alert error">{msg.error}</p> : <p className="muted">Đang tải...</p>;
  const checkedIn = data.rows.filter((r) => r.check_in_at).length;

  return (
    <>
      <Link to="/manage" className="back">‹ Quản lý sự kiện</Link>
      <h1>Điểm danh: {data.shift.name}</h1>
      <p className="subtitle">{dmy(data.shift.start_at)} · {timeRange(data.shift.start_at, data.shift.end_at)} · {checkedIn}/{data.rows.length} người đã điểm danh vào</p>
      {msg.ok && <p className="alert success">{msg.ok}</p>}
      {msg.error && <p className="alert error">{msg.error}</p>}
      {data.rows.length === 0 ? (
        <div className="empty-box">Chưa có ai đăng ký ca này.</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Họ tên</th><th>MSSV</th><th>Vào</th><th>Ra</th><th>Giờ</th><th>Trạng thái</th></tr>
            </thead>
            <tbody>
              {data.rows.map((r) => {
                const [label, tone] = STATUS[r.status];
                return (
                  <tr key={r.id}>
                    <td>{r.full_name}</td>
                    <td>{r.student_code}</td>
                    <td>{r.check_in_at ? hm(r.check_in_at) : '–'}</td>
                    <td>{r.check_out_at ? hm(r.check_out_at) : '–'}</td>
                    <td>{r.hours ?? '–'}</td>
                    <td><span className={`chip ${tone}`}>{label}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <button onClick={close}>Chốt vắng sau ca</button>
    </>
  );
}
