import { useEffect, useState } from 'react';
import { api, saveLogin, goHome, isDemo } from '../api.js';
import { IconHeart } from '../icons.jsx';

export default function Login() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ fullName: '', studentCode: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [demo, setDemo] = useState(false);
  useEffect(() => { isDemo().then(setDemo); }, []);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function quick(email) {
    const data = await api('POST', '/auth/login', { email, password: '123456' });
    saveLogin(data);
    goHome();
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      const data = await api('POST', mode === 'login' ? '/auth/login' : '/auth/register', form);
      saveLogin(data);
      goHome();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="login-wrap">
      <div className="login-hero">
        <span className="logo big"><IconHeart /></span>
        <h1>Tình Nguyện+</h1>
        <p>Đăng ký ca tình nguyện, điểm danh bằng mã QR và theo dõi giờ tình nguyện của bạn.</p>
      </div>
      <form className="card login-card" onSubmit={submit}>
        <h2>{mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'}</h2>
        {mode === 'register' && (
          <>
            <label>Họ tên<input value={form.fullName} onChange={set('fullName')} required /></label>
            <label>Mã sinh viên<input value={form.studentCode} onChange={set('studentCode')} /></label>
          </>
        )}
        <label>Email trường<input type="email" placeholder="ten@thanglong.edu.vn" value={form.email} onChange={set('email')} required /></label>
        <label>Mật khẩu<input type="password" value={form.password} onChange={set('password')} required /></label>
        {error && <p className="alert error">{error}</p>}
        <button type="submit" className="full">{mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'}</button>
        <button type="button" className="link center-text" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login' ? 'Chưa có tài khoản? Tạo tài khoản' : 'Đã có tài khoản? Đăng nhập'}
        </button>
        {demo && mode === 'login' && (
          <div className="demo-login">
            <p>Bản demo, vào nhanh với vai:</p>
            <div className="actions">
              <button type="button" className="secondary" onClick={() => quick('an@thanglong.edu.vn')}>Sinh viên</button>
              <button type="button" className="secondary" onClick={() => quick('btc@thanglong.edu.vn')}>Ban tổ chức</button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
