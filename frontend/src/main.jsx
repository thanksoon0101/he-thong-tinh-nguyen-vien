import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App.jsx';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  // HashRouter (đường dẫn dạng #/...) để chạy được cả khi nhúng trong Figma.
  // Không dùng StrictMode vì nó mở camera quét QR hai lần khi chạy dev.
  <HashRouter>
    <App />
  </HashRouter>
);
