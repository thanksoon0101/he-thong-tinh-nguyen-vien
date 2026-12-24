import { useEffect, useState } from 'react';
import { api, dmy, timeRange } from '../api.js';

export default function Hours() {
  const [total, setTotal] = useState(null);
  const [rows, setRows] = useState([]);

  useEffect(() => {
    api('GET', '/registrations/hours').then((d) => setTotal(d.totalHours));
    api('GET', '/registrations/mine').then((d) => setRows(d.filter((r) => r.check_in_at)));
  }, []);

  if (total === null) return <p className="muted">Đang tải...</p>;
  const done = rows.filter((r) => r.check_out_at).length;

  return (
    <>
      <h1>Giờ tình nguyện</h1>
      <div className="stat-card">
        <span>Tổng giờ đã được cộng</span>
        <strong>{total}<small> giờ</small></strong>
        <span>{done} ca hoàn thành</span>
      </div>
      <h2>Lịch sử điểm danh</h2>
      {rows.length === 0 && <div className="empty-box">Chưa có ca nào được điểm danh.</div>}
      {rows.map((r) => (
        <div key={r.id} className="card shift-head">
          <div>
            <h3>{r.event_name}</h3>
            <p className="meta">{r.shift_name} · {dmy(r.start_at)} · {timeRange(r.start_at, r.end_at)}</p>
          </div>
          {r.check_out_at ? (
            <span className="chip ok">+{Number(r.hours)} giờ</span>
          ) : (
            <span className="chip warn">Thiếu điểm danh ra</span>
          )}
        </div>
      ))}
      <p className="note">Chỉ những ca có đủ điểm danh vào và ra mới được cộng giờ.</p>
    </>
  );
}
