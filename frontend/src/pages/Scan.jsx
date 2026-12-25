import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { api, isDemo, timeRange } from '../api.js';

// Quét mã QR bằng camera. Có ô nhập mã tay để thử trên máy tính không có camera.
export default function Scan() {
  const [msg, setMsg] = useState({});
  const [manual, setManual] = useState('');
  const busy = useRef(false);
  const [demoShifts, setDemoShifts] = useState([]);

  // Bản demo: không có camera thì bấm nút để giả lập quét mã của ca
  useEffect(() => {
    isDemo().then((demo) => {
      if (!demo) return;
      api('GET', '/registrations/mine').then((rows) =>
        setDemoShifts(rows.filter((r) => r.status === 'registered' && new Date(r.end_at) > new Date())
          .sort((a, b) => new Date(a.start_at) - new Date(b.start_at)).slice(0, 3))
      );
    });
  }, [msg]);

  async function demoScan(shiftId, type) {
    const tokens = await api('GET', `/demo/qr/${shiftId}`);
    send(tokens[type]);
  }

  async function send(token) {
    if (busy.current) return;
    busy.current = true;
    setMsg({});
    try {
      const data = await api('POST', '/registrations/scan', { token: token.trim() });
      setMsg({ ok: data.message });
    } catch (e) {
      setMsg({ error: e.message }); // BR04, BR06
    } finally {
      setTimeout(() => { busy.current = false; }, 2000);
    }
  }

  useEffect(() => {
    const scanner = new Html5Qrcode('reader');
    scanner
      .start({ facingMode: 'environment' }, { fps: 10, qrbox: 240 }, (text) => send(text))
      .catch(() => setMsg({ error: 'Không mở được camera. Bạn có thể nhập mã bên dưới.' }));
    return () => { scanner.isScanning && scanner.stop().catch(() => {}); };
  }, []);

  return (
    <>
      <h1>Quét QR điểm danh</h1>
      <p className="subtitle">Đưa camera vào mã QR mà Ban tổ chức đang mở. Mã vào quét được từ 15 phút trước đến 30 phút sau giờ bắt đầu ca.</p>
      <div className="scan-frame"><div id="reader" className="reader" /></div>
      {msg.ok && <p className="alert success">{msg.ok}</p>}
      {msg.error && <p className="alert error">{msg.error}</p>}
      <form className="inline-form" onSubmit={(e) => { e.preventDefault(); send(manual); }}>
        <input placeholder="Hoặc nhập mã dưới mã QR" value={manual} onChange={(e) => setManual(e.target.value)} />
        <button type="submit">Gửi</button>
      </form>
      {demoShifts.length > 0 && (
        <div className="card demo-scan">
          <h3>Bản demo: giả lập quét mã</h3>
          {demoShifts.map((r) => (
            <div key={r.id} className="row line">
              <span>{r.event_name} · {timeRange(r.start_at, r.end_at)}</span>
              <span className="actions tight">
                <button className="small" onClick={() => demoScan(r.shift_id, 'in')}>Quét mã vào</button>
                <button className="small secondary" onClick={() => demoScan(r.shift_id, 'out')}>Quét mã ra</button>
              </span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
