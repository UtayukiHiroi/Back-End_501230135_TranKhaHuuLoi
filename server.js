require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const User = require('./models/User');
const bcrypt = require('bcryptjs');
const path = require('path');
const couponRoutes = require('./routes/coupon');
const categoryRoutes = require('./routes/category');
const eventRoutes = require('./routes/event');
const bannerRoutes = require('./routes/banner');
const brandRoutes = require('./routes/brand');
const marqueeRoutes = require('./routes/marquee');
const commentRoutes = require('./routes/comment');

const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));

const PORT = process.env.PORT || 3200;
const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://itc:01425897@cluster0.lcxvq.mongodb.net/laptop?retryWrites=true&w=majority&appName=Cluster0';
const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';

async function createDefaultAdmin() {
  try {
    const adminEmail = 'superadmin@shop.com';
    const adminName = 'Super Admin';
    const adminPassword = '01425897';
    const hashed = await bcrypt.hash(adminPassword, 10);
    // Xóa toàn bộ user có role admin
    await User.deleteMany({ role: 'admin' });
    await User.create({ name: adminName, email: adminEmail, password: hashed, role: 'admin' });
    console.log('Super admin recreated:', adminEmail);
  } catch (err) {
    console.error('Error creating admin:', err.message);
  }
}

async function seedSuperAdmin() {
  try {
    const adminEmail = 'superadmin@shop.com';
    const adminName = 'Super Admin';
    const adminPassword = '01425897Az';
    const hashed = await bcrypt.hash(adminPassword, 10);
    // Xóa toàn bộ user có email superadmin@shop.com
    await User.deleteMany({ email: adminEmail });
    await User.create({ name: adminName, email: adminEmail, password: hashed, role: 'admin', isVerified: true });
    console.log('Super admin recreated:', adminEmail);
  } catch (err) {
    console.error('Error creating superadmin:', err.message);
  }
}

// Khởi động server trước, sau đó kết nối MongoDB
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  
  // Kết nối MongoDB sau khi server đã khởi động
  mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(async (conn) => {
      console.log('MongoDB connected');
      // Kiểm tra quyền user hiện tại
      try {
        const adminDb = mongoose.connection.db.admin();
        const info = await adminDb.command({ connectionStatus: 1 });
        const authUser = info.authInfo.authenticatedUsers[0];
        console.log('Đang kết nối với user:', authUser.user, 'database:', authUser.db);
        // Thử ghi test vào collection test_write
        try {
          await mongoose.connection.db.collection('test_write').insertOne({ test: 'ok', time: new Date() });
          console.log('User có quyền ghi vào database.');
        } catch (err) {
          console.warn('CẢNH BÁO: User KHÔNG có quyền ghi vào database!', err.message);
        }
      } catch (err) {
        console.warn('Không kiểm tra được quyền user:', err.message);
      }
      await createDefaultAdmin();
      await seedSuperAdmin();
    })
    .catch(err => {
      console.error('MongoDB connection error:', err);
      console.log('Server vẫn hoạt động nhưng không có database. Một số chức năng có thể bị lỗi.');
    });
});

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/product');
const userRoutes = require('./routes/user');
const orderRoutes = require('./routes/order');
const dashboardRoutes = require('./routes/dashboard');

app.get('/api/ping', (req, res) => {
  res.json({ message: 'pong' });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/users', userRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/brands', brandRoutes);
app.use('/api/marquees', marqueeRoutes);
app.use('/api/comments', commentRoutes);
app.use('/uploads', express.static('uploads'));

// Endpoint tạm thời để seed lại admin qua API
app.post('/api/dev/seed-admin', async (req, res) => {
  try {
    const adminEmail = 'admin@shop.com';
    const adminName = 'admin';
    const adminPassword = '01425897';
    const hashed = await bcrypt.hash(adminPassword, 10);
    await User.deleteMany({ email: adminEmail });
    await User.create({ name: adminName, email: adminEmail, password: hashed, role: 'admin' });
    res.json({ message: 'Admin recreated', email: adminEmail, password: adminPassword });
  } catch (err) {
    res.status(500).json({ message: 'Seed admin error', error: err.message });
  }
});

// Endpoint kiểm tra ghi database
app.get('/api/dev/test-db-write', async (req, res) => {
  try {
    await mongoose.connection.db.collection('test_write').insertOne({ test: 'manual', time: new Date() });
    res.json({ message: 'Ghi vào database thành công!' });
  } catch (err) {
    res.status(500).json({ message: 'KHÔNG ghi được vào database!', error: err.message });
  }
});

// Serve static files from React build
app.use(express.static(path.join(__dirname, 'client', 'build')));

// Serve React app for any unknown route (not API or uploads)
app.get(/^\/(?!api|uploads).*/, (req, res) => {
  res.sendFile(path.join(__dirname, 'client', 'build', 'index.html'));
}); 