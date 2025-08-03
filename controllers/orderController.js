const Order = require('../models/Order');
const nodemailer = require('nodemailer'); // Thêm ở đầu file nếu chưa có
const User = require('../models/User'); // Đảm bảo có thể populate email
const PDFDocument = require('pdfkit'); // Sử dụng pdfkit để xuất PDF ở backend
const fs = require('fs');
const path = require('path');
const { Readable } = require('stream');

exports.createOrder = async (req, res) => {
  try {
    const { products, total, paymentInfo, userNote, coupon } = req.body;
    const order = new Order({ user: req.user.id, products, total, paymentInfo, userNote, coupon });
    await order.save();
    // Lấy thông tin user để gửi email
    const user = await User.findById(req.user.id);
    // Lấy thông tin sản phẩm chi tiết
    const populatedProducts = await Promise.all(products.map(async (item) => {
      const prod = await require('../models/Product').findById(item.product);
      return {
        name: prod?.name || '---',
        price: prod?.price || 0,
        quantity: item.quantity,
        total: (prod?.price || 0) * item.quantity
      };
    }));
    if (user && user.email) {
      // Tạo PDF hóa đơn bằng pdfkit
      const doc = new PDFDocument({ size: 'A4', margin: 40 });
      let buffers = [];
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', async () => {
        const pdfData = Buffer.concat(buffers);
        // Gửi email kèm file PDF
        const transporter = nodemailer.createTransport({
          service: 'gmail',
          auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
          }
        });
        await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: user.email,
          subject: 'Xác nhận đơn hàng',
          text: `Cảm ơn bạn đã đặt hàng. Đơn hàng tổng: ${total.toLocaleString()} VNĐ`,
          attachments: [
            {
              filename: 'invoice.pdf',
              content: pdfData
            }
          ]
        });
      });
      // Giao diện hóa đơn đẹp, căn giữa, bảng sản phẩm, thông tin đầy đủ
      // Nhúng font Roboto Unicode nếu có
      const robotoPath = path.join(__dirname, '../client/src/utils/Roboto-Regular.ttf');
      if (fs.existsSync(robotoPath)) {
        doc.registerFont('Roboto', robotoPath);
        doc.font('Roboto');
      }
      doc.fontSize(20).text('HÓA ĐƠN MUA HÀNG', { align: 'center', underline: true });
      doc.moveDown();
      doc.fontSize(12);
      doc.text(`Mã đơn hàng: ${order._id}`);
      doc.text(`Ngày: ${new Date(order.createdAt).toLocaleString()}`);
      doc.text(`Khách hàng: ${user.name}`);
      doc.text(`Email: ${user.email}`);
      doc.text(`SĐT: ${paymentInfo?.phone || ''}`);
      doc.text(`Địa chỉ: ${paymentInfo?.address || ''}`);
      doc.text(`Phương thức thanh toán: ${paymentInfo?.method === 'bank' ? 'Chuyển khoản' : 'Tiền mặt'}`);
      if (userNote) doc.text(`Ghi chú: ${userNote}`);
      if (coupon) doc.text(`Mã coupon: ${coupon.code} - Giảm: ${coupon.value?.toLocaleString()} VNĐ`);
      doc.moveDown();
      // Bảng sản phẩm
      doc.fontSize(13).text('Danh sách sản phẩm:', { underline: true });
      doc.moveDown(0.5);
      const tableTop = doc.y;
      const col1 = 40, col2 = 120, col3 = 320, col4 = 400, col5 = 480;
      doc.font('Roboto' in doc._fontFamilies ? 'Roboto' : 'Helvetica-Bold');
      doc.text('STT', col1, tableTop);
      doc.text('Tên sản phẩm', col2, tableTop);
      doc.text('Đơn giá', col3, tableTop);
      doc.text('Số lượng', col4, tableTop);
      doc.text('Thành tiền', col5, tableTop);
      doc.font('Roboto' in doc._fontFamilies ? 'Roboto' : 'Helvetica');
      let y = tableTop + 20;
      populatedProducts.forEach((item, idx) => {
        doc.text(idx + 1, col1, y);
        doc.text(item.name, col2, y, { width: 180 });
        doc.text(item.price.toLocaleString(), col3, y);
        doc.text(item.quantity, col4, y);
        doc.text(item.total.toLocaleString(), col5, y);
        y += 20;
      });
      doc.moveDown(2);
      doc.font('Roboto' in doc._fontFamilies ? 'Roboto' : 'Helvetica-Bold').fontSize(14).text(`TỔNG TIỀN: ${total.toLocaleString()} VNĐ`, { align: 'right' });
      doc.end();
    }
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server' });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate('user').populate('products.product');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server' });
  }
};

exports.getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).populate('products.product');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server' });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server' });
  }
};

exports.deleteOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    res.json({ message: 'Xóa đơn hàng thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server' });
  }
}; 