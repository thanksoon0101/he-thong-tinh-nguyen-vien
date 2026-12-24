import { Routes, Route, Navigate, NavLink, useNavigate } from 'react-router-dom';
import { getUser, logout, isDemo } from './api.js';
import { resetDemo } from './mockApi.js';
import { useEffect, useState } from 'react';
import { IconCalendar, IconList, IconScan, IconClock, IconLogout, IconHeart } from './icons.jsx';
import Login from './pages/Login.jsx';
import Events from './pages/Events.jsx';
import EventDetail from './pages/EventDetail.jsx';
import MySchedule from './pages/MySchedule.jsx';
import Scan from './pages/Scan.jsx';
import Hours from './pages/Hours.jsx';
import ManageEvents from './pages/ManageEvents.jsx';
import ShiftQR from './pages/ShiftQR.jsx';
import Attendance from './pages/Attendance.jsx';

function Private({ children, role }) {
  const user = getUser();
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role && user.role !== 'admin') return <Navigate to="/" />;
  return children;
}

export default function App() {
  const user = getUser();
  const navigate = useNavigate();
  const isOrganizer = user && user.role !== 'student';
  const [demo, setDemo] = useState(false);
  useEffect(() => { isDemo().then(setDemo); }, []);

  return (
    <>
      {user && (
        <header className="topbar">
          <div className="brand"><span className="logo"><IconHeart /></span>Tình Nguyện+</div>
          {!isOrganizer && (
            <nav className="tabs-nav">
              <NavLink to="/" end><IconCalendar /><span>Sự kiện</span></NavLink>
              <NavLink to="/mine"><IconList /><span>Lịch của tôi</span></NavLink>
              <NavLink to="/scan"><IconScan /><span>Quét QR</span></NavLink>
              <NavLink to="/hours"><IconClock /><span>Giờ TN</span></NavLink>
            </nav>
          )}
          <div className="who">
            <span className="avatar">{user.full_name?.split(' ').pop()?.[0]?.toUpperCase()}</span>
            <span className="who-name">{user.full_name}</span>
            <button className="icon-btn" title="Đăng xuất" onClick={() => { logout(); navigate('/login'); }}>
              <IconLogout />
            </button>
          </div>
        </header>
      )}
      {demo && user && (
        <div className="demo-bar">
          Bản demo: dữ liệu mẫu lưu trên trình duyệt này.
          <button className="link" onClick={() => { resetDemo(); logout(); window.location.hash = '#/login'; window.location.reload(); }}>
            Làm mới dữ liệu
          </button>
        </div>
      )}
      <main className={user ? 'page' : ''}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Private>{isOrganizer ? <Navigate to="/manage" /> : <Events />}</Private>} />
          <Route path="/events/:id" element={<Private role="student"><EventDetail /></Private>} />
          <Route path="/mine" element={<Private role="student"><MySchedule /></Private>} />
          <Route path="/scan" element={<Private role="student"><Scan /></Private>} />
          <Route path="/hours" element={<Private role="student"><Hours /></Private>} />
          <Route path="/manage" element={<Private role="organizer"><ManageEvents /></Private>} />
          <Route path="/shifts/:id/qr" element={<Private role="organizer"><ShiftQR /></Private>} />
          <Route path="/shifts/:id/attendance" element={<Private role="organizer"><Attendance /></Private>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </>
  );
}
