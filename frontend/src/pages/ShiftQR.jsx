import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { api, dmy, hm, timeRange } from '../api.js';

// Ban tổ chức mở trên màn hình lớn cho sinh viên quét
export default function ShiftQR() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [type, setType] = useState('in');
  const [error, setError] = useState('');

  useEffect(() => {
    api('GET', `/shifts/${id}/qr`).then(setData).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p className="alert error">{error}</p>;
  if (!data) return <p className="muted">Đang tải...</p>;

  return (
    <div className="center">
      <Link to="/manage" className="back">‹ Quản lý sự kiện</Link>
      <h1>{data.shift.name}</h1>
      <p className="subtitle">{dmy(data.shift.start_at)} · {timeRange(data.shift.start_at, data.shift.end_at)}</p>
      <div className="tabs">
        <button className={type === 'in' ? '' : 'secondary'} onClick={() => setType('in')}>Mã vào</button>
        <button className={type === 'out' ? '' : 'secondary'} onClick={() => setType('out')}>Mã ra</button>
      </div>
      <div>
        <div className="qr"><QRCodeSVG value={data.tokens[type]} size={260} fgColor="#1c2a39" /></div>
      </div>
      {type === 'in' ? (
        <p><strong>Quét vào từ {hm(data.checkInOpens)} đến {hm(data.checkInCloses)}</strong></p>
      ) : (
        <p><strong>Quét khi rời ca, ca kết thúc lúc {hm(data.shift.end_at)}</strong></p>
      )}
      <p className="small-code">Mã nhập tay: {data.tokens[type]}</p>
    </div>
  );
}
