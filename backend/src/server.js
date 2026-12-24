require('dotenv').config();
const app = require('./app');

if (!process.env.JWT_SECRET) {
  console.error('Thiếu JWT_SECRET trong file .env');
  process.exit(1);
}

const port = Number(process.env.PORT || 4000);
app.listen(port, () => console.log(`API chạy ở http://localhost:${port}`));
