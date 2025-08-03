# Laptop Shop - Full Stack Application

## Cách khởi động dự án

### Phương pháp 1: Sử dụng script tự động (Khuyến nghị)
1. Chạy file `start-dev.bat` bằng cách double-click
2. Script sẽ tự động:
   - Cài đặt dependencies cho backend và frontend
   - Khởi động backend server trên port 3200
   - Khởi động frontend development server trên port 3000

### Phương pháp 2: Khởi động thủ công

#### Backend (Port 3200)
```bash
# Cài đặt dependencies
npm install

# Khởi động server
node server.js
```

#### Frontend (Port 3000)
```bash
# Di chuyển vào thư mục client
cd client

# Cài đặt dependencies
npm install

# Khởi động development server
npm start
```

## Khắc phục lỗi thường gặp

### Lỗi 404 khi gọi API
- **Nguyên nhân**: Backend server chưa được khởi động
- **Giải pháp**: Đảm bảo backend đang chạy trên port 3200

### Lỗi kết nối database
- **Nguyên nhân**: MongoDB chưa được kết nối
- **Giải pháp**: Kiểm tra connection string trong server.js

### Lỗi CORS
- **Nguyên nhân**: Frontend và backend chạy trên port khác nhau
- **Giải pháp**: Đã cấu hình proxy trong client/package.json

## Cấu trúc dự án

```
projectt2/
├── server.js              # Backend server
├── models/                # Database models
├── controllers/           # API controllers
├── routes/               # API routes
├── middleware/           # Authentication middleware
├── uploads/              # Uploaded files
├── client/               # Frontend React app
│   ├── src/
│   │   ├── pages/        # React pages
│   │   ├── components/   # React components
│   │   └── ...
│   └── package.json
└── package.json
```

## API Endpoints

- `/api/auth` - Authentication
- `/api/products` - Product management
- `/api/categories` - Category management
- `/api/events` - Event management
- `/api/banners` - Banner management
- `/api/brands` - Brand management
- `/api/coupons` - Coupon management
- `/api/users` - User management
- `/api/orders` - Order management

## Admin Access

- Email: `superadmin@shop.com`
- Password: `01425897`
- URL: `http://localhost:3000/admin` 