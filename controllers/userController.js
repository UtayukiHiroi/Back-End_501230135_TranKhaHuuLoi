const User = require('../models/User');
const bcrypt = require('bcryptjs');
const fetch = require('node-fetch'); // Thêm ở đầu file nếu chưa có

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server' });
  }
};

exports.getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Không tìm thấy user' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server' });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const userId = req.params.id;
    
    // Kiểm tra user tồn tại
    const existingUser = await User.findById(userId);
    if (!existingUser) {
      return res.status(404).json({ message: 'Không tìm thấy user' });
    }
    
    const { name, email, password, role, fullName, phone, dob, address, profile } = req.body;
    const updateData = {};
    
    // Cập nhật tên
    if (name && name.trim()) {
      updateData.name = name.trim();
    }
    
    // Cập nhật email (kiểm tra trùng lặp)
    if (email && email.trim()) {
      const emailRegex = /^[\w-.]+@([\w-]+\.)+[\w-]{2,}$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ message: 'Email không hợp lệ' });
      }
      
      // Kiểm tra email đã tồn tại chưa (trừ user hiện tại)
      const emailExists = await User.findOne({ email, _id: { $ne: userId } });
      if (emailExists) {
        return res.status(400).json({ message: 'Email đã tồn tại' });
      }
      
      updateData.email = email.trim();
    }
    
    // Cập nhật họ tên đầy đủ
    if (fullName && fullName.trim()) {
      updateData.fullName = fullName.trim();
    }
    
    // Cập nhật số điện thoại
    if (phone) {
      const phoneRegex = /^0\d{9}$/;
      if (!phoneRegex.test(phone)) {
        return res.status(400).json({ message: 'Số điện thoại không hợp lệ. Phải là 10 số, bắt đầu bằng 0.' });
      }
      updateData.phone = phone;
    }
    
    // Cập nhật ngày sinh
    if (dob) {
      updateData.dob = dob;
    }
    
    // Cập nhật địa chỉ
    if (address && address.trim()) {
      updateData.address = address.trim();
    }
    
    // Cập nhật mật khẩu
    if (password && password.trim()) {
      if (password.length < 6) {
        return res.status(400).json({ message: 'Mật khẩu phải có ít nhất 6 ký tự' });
      }
      updateData.password = await bcrypt.hash(password, 10);
    }
    
    // Cập nhật vai trò
    if (role && ['user', 'admin'].includes(role)) {
      // Không cho phép thay đổi role của superadmin
      if (existingUser.email === 'superadmin@shop.com' && role !== 'admin') {
        return res.status(403).json({ message: 'Không thể thay đổi vai trò của superadmin' });
      }
      updateData.role = role;
    }
    
    // Cập nhật profile (không cho phép với superadmin)
    if (profile && existingUser.email !== 'superadmin@shop.com') {
      updateData.profile = profile;
    }
    
    // Cập nhật avatar từ file upload
    if (req.file) {
      // Kiểm tra định dạng file
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
      if (!allowedTypes.includes(req.file.mimetype)) {
        return res.status(400).json({ message: 'Chỉ chấp nhận file ảnh (JPEG, PNG, GIF)' });
      }
      
      // Kiểm tra kích thước file (tối đa 5MB)
      if (req.file.size > 5 * 1024 * 1024) {
        return res.status(400).json({ message: 'Kích thước file không được vượt quá 5MB' });
      }
      
      updateData.avatar = '/uploads/' + req.file.filename;
    }
    
    // Thực hiện cập nhật
    const user = await User.findByIdAndUpdate(userId, updateData, { 
      new: true,
      runValidators: true
    });
    
    if (!user) {
      return res.status(404).json({ message: 'Không tìm thấy user sau khi cập nhật' });
    }
    
    // Loại bỏ password khỏi response
    const userResponse = user.toObject();
    delete userResponse.password;
    
    res.json({
      success: true,
      message: 'Cập nhật user thành công',
      user: userResponse
    });
    
  } catch (err) {
    console.error('Update user error:', err);
    res.status(500).json({ 
      success: false,
      message: 'Lỗi server khi cập nhật user',
      error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
    });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'Không tìm thấy user' });
    res.json({ message: 'Xóa user thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server' });
  }
};

exports.promoteToAdmin = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { role: 'admin' }, { new: true });
    if (!user) return res.status(404).json({ message: 'Không tìm thấy user' });
    res.json({ message: 'Đã bổ nhiệm user thành admin', user });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    if (!userId) {
      return res.status(401).json({ message: 'Token không hợp lệ hoặc hết hạn. Vui lòng đăng nhập lại.' });
    }
    
    // Lấy user hiện tại để kiểm tra email
    const currentUser = await User.findById(userId);
    if (!currentUser) {
      return res.status(404).json({ message: 'Không tìm thấy user' });
    }
    
    const { name, password, fullName, phone, dob, address, profile, email } = req.body;
    const updateData = {};
    let isSuperAdmin = currentUser.email === 'superadmin@shop.com';
    
    // Cập nhật tên
    if (name && name.trim()) {
      updateData.name = name.trim();
    }
    
    // Cập nhật họ tên đầy đủ
    if (fullName && fullName.trim()) {
      updateData.fullName = fullName.trim();
    }
    
    // Cập nhật số điện thoại
    if (phone) {
      const phoneRegex = /^0\d{9}$/;
      if (!phoneRegex.test(phone)) {
        return res.status(400).json({ message: 'Số điện thoại không hợp lệ. Phải là 10 số, bắt đầu bằng 0.' });
      }
      updateData.phone = phone;
    }
    
    // Cập nhật ngày sinh
    if (dob) {
      updateData.dob = dob;
    }
    
    // Cập nhật địa chỉ
    if (address) {
      if (!isSuperAdmin) {
        if (!address || address.trim().length < 6) {
          return res.status(400).json({ message: 'Địa chỉ phải tối thiểu 6 ký tự.' });
        }
        // Kiểm tra địa chỉ thực bằng OpenStreetMap Nominatim
        try {
          const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`;
          const geoRes = await fetch(nominatimUrl, { 
            headers: { 'User-Agent': 'projectt2/1.0' },
            timeout: 5000 // Thêm timeout để tránh treo
          });
          const geoData = await geoRes.json();
          if (!geoData || geoData.length === 0) {
            return res.status(400).json({ message: 'Địa chỉ không hợp lệ hoặc không tồn tại trên bản đồ. Vui lòng nhập lại.' });
          }
        } catch (geoError) {
          console.warn('Lỗi kiểm tra địa chỉ:', geoError.message);
          // Nếu lỗi API địa chỉ, vẫn cho phép cập nhật nhưng ghi log
        }
      }
      updateData.address = address.trim();
    }
    
    // Cập nhật profile
    if (profile && !isSuperAdmin) {
      updateData.profile = profile;
    }
    
    // Cập nhật avatar từ file upload
    if (req.file) {
      // Kiểm tra định dạng file
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
      if (!allowedTypes.includes(req.file.mimetype)) {
        return res.status(400).json({ message: 'Chỉ chấp nhận file ảnh (JPEG, PNG, GIF)' });
      }
      
      // Kiểm tra kích thước file (tối đa 5MB)
      if (req.file.size > 5 * 1024 * 1024) {
        return res.status(400).json({ message: 'Kích thước file không được vượt quá 5MB' });
      }
      
      updateData.avatar = '/uploads/' + req.file.filename;
    }
    
    // Cập nhật mật khẩu
    if (password && password.trim()) {
      if (password.length < 6) {
        return res.status(400).json({ message: 'Mật khẩu phải có ít nhất 6 ký tự' });
      }
      updateData.password = await bcrypt.hash(password, 10);
    }
    
    // Nếu là superadmin thì luôn luôn xác thực
    if (isSuperAdmin) {
      updateData.isVerified = true;
    }
    
    // Cập nhật user
    const user = await User.findByIdAndUpdate(userId, updateData, { 
      new: true,
      runValidators: true // Chạy validation của mongoose
    });
    
    if (!user) {
      return res.status(404).json({ message: 'Không tìm thấy user' });
    }
    
    // Loại bỏ password khỏi response
    const userResponse = user.toObject();
    delete userResponse.password;
    
    res.json({
      success: true,
      message: 'Cập nhật thông tin thành công',
      user: userResponse
    });
    
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ 
      success: false,
      message: 'Lỗi server khi cập nhật thông tin', 
      error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
    });
  }
};