const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());

const PORT = 3200;

app.get('/api/ping', (req, res) => {
  res.json({ message: 'pong' });
});

app.get('/api/categories', (req, res) => {
  res.json([
    { _id: '1', name: 'Laptop Gaming' },
    { _id: '2', name: 'Laptop Văn phòng' },
    { _id: '3', name: 'Laptop Đồ họa' }
  ]);
});

app.get('/api/events', (req, res) => {
  res.json([
    { _id: '1', name: 'Khuyến mãi mùa hè', type: 'ad', isActive: true, banner: 'https://via.placeholder.com/800x400/ff0000/ffffff?text=Khuyến+mai+mu+a+he' },
    { _id: '2', name: 'Laptop mới ra mắt', type: 'ad', isActive: true, banner: 'https://via.placeholder.com/800x400/00ff00/ffffff?text=Laptop+moi+ra+mat' }
  ]);
});

app.listen(PORT, () => {
  console.log(`Test server running on port ${PORT}`);
  console.log(`Test endpoints:`);
  console.log(`- http://localhost:${PORT}/api/ping`);
  console.log(`- http://localhost:${PORT}/api/categories`);
  console.log(`- http://localhost:${PORT}/api/events`);
}); 