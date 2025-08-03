import React from 'react';
import { Box, Typography, Stack, Link, IconButton, Divider } from '@mui/material';
import FacebookIcon from '@mui/icons-material/Facebook';
import YouTubeIcon from '@mui/icons-material/YouTube';
import GroupsIcon from '@mui/icons-material/Groups';
import EmailIcon from '@mui/icons-material/Email';
import LocalPhoneIcon from '@mui/icons-material/LocalPhone';
import PhoneIphoneIcon from '@mui/icons-material/PhoneIphone';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import PaymentsIcon from '@mui/icons-material/Payments';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import QrCodeIcon from '@mui/icons-material/QrCode';

const Footer = () => {
  // Thông tin liên hệ có thể lấy từ config hoặc cho phép admin chỉnh sửa
  const contact = {
    email: 'support@hyroishop.vn',
    hotline: '1900 9999',
    phone: '0707764478',
    fb: 'https://facebook.com/hyroishop',
    youtube: 'https://youtube.com/@hyroishop',
    zalo: 'https://zalo.me/123456789',
    group: 'https://facebook.com/groups/hyroishop',
    address: '123 Đường ABC, Quận 1, TP.HCM',
  };
  return (
    <Box sx={{ width: '100%', bgcolor: '#f8fafc', pt: 4, pb: 2, mt: 8, borderTop: '1px solid #e0e0e0' }}>
      <Box sx={{ maxWidth: 1400, mx: 'auto', px: 2 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={4} justifyContent="space-between" alignItems="flex-start" mb={3}>
          {/* Cột 1: Thông tin */}
          <Box>
            <Typography fontWeight={700} mb={1}>VỀ HYROI SHOP</Typography>
            <Link href="/about" underline="hover" color="inherit" display="block" mb={0.5}>Giới thiệu</Link>
            <Link href="#" underline="hover" color="inherit" display="block" mb={0.5}>Tuyển dụng</Link>
            <Link href="#" underline="hover" color="inherit" display="block" mb={0.5}>Liên hệ</Link>
            <Link href="https://www.google.com/maps/search/?api=1&query=123+Đường+ABC,+Quận+1,+TP.HCM" target="_blank" underline="hover" color="inherit" display="block">
              Địa chỉ: {contact.address}
            </Link>
            <Box sx={{ mt: 2 }}>
              <iframe
                title="Bản đồ shop"
                src="https://www.google.com/maps?q=123+Đường+ABC,+Quận+1,+TP.HCM&output=embed"
                width="100%"
                height="180"
                style={{ border: 0, borderRadius: 8 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </Box>
          </Box>
          {/* Cột 2: Chính sách */}
          <Box>
            <Typography fontWeight={700} mb={1}>CHÍNH SÁCH</Typography>
            <Link href="#" underline="hover" color="inherit" display="block" mb={0.5}>Chính sách bảo hành</Link>
            <Link href="#" underline="hover" color="inherit" display="block" mb={0.5}>Chính sách giao hàng</Link>
            <Link href="#" underline="hover" color="inherit" display="block">Chính sách bảo mật</Link>
          </Box>
          {/* Cột 3: Hướng dẫn */}
          <Box>
            <Typography fontWeight={700} mb={1}>HƯỚNG DẪN</Typography>
            <Link href="#" underline="hover" color="inherit" display="block" mb={0.5}>Hướng dẫn mua hàng</Link>
            <Link href="#" underline="hover" color="inherit" display="block" mb={0.5}>Hướng dẫn thanh toán</Link>
            <Link href="#" underline="hover" color="inherit" display="block">Hướng dẫn trả góp</Link>
          </Box>
          {/* Cột 4: Liên hệ */}
          <Box>
            <Typography fontWeight={700} mb={1}>LIÊN HỆ</Typography>
            <Stack direction="row" alignItems="center" spacing={1} mb={0.5}>
              <EmailIcon fontSize="small" />
              <Typography fontSize={15}>{contact.email}</Typography>
            </Stack>
            <Stack direction="row" alignItems="center" spacing={1} mb={0.5}>
              <LocalPhoneIcon fontSize="small" />
              <Typography fontSize={15}>{contact.hotline}</Typography>
            </Stack>
            <Stack direction="row" alignItems="center" spacing={1} mb={0.5}>
              <PhoneIphoneIcon fontSize="small" />
              <Typography fontSize={15}>{contact.phone}</Typography>
            </Stack>
          </Box>
        </Stack>
        <Divider sx={{ my: 2 }} />
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={4} justifyContent="space-between" alignItems="center">
          {/* Thanh toán */}
          <Box>
            <Typography fontWeight={700} mb={1}>CÁCH THỨC THANH TOÁN</Typography>
            <Stack direction="row" spacing={2} alignItems="center">
              <PaymentsIcon fontSize="large" titleAccess="ZaloPay" />
              <QrCodeIcon fontSize="large" titleAccess="Momo" />
              <CreditCardIcon fontSize="large" titleAccess="Visa/ATM" />
              <AccountBalanceIcon fontSize="large" titleAccess="ATM ngân hàng" />
              <Typography fontWeight={600} fontSize={16}>Tiền mặt</Typography>
            </Stack>
          </Box>
          {/* Kết nối */}
          <Box>
            <Typography fontWeight={700} mb={1}>KẾT NỐI VỚI CHÚNG TÔI</Typography>
            <Stack direction="row" spacing={2}>
              <IconButton href={contact.fb} target="_blank" color="primary"><FacebookIcon fontSize="large" /></IconButton>
              <IconButton href={contact.youtube} target="_blank" color="error"><YouTubeIcon fontSize="large" /></IconButton>
              <IconButton href={contact.zalo} target="_blank" color="info"><img src="https://upload.wikimedia.org/wikipedia/commons/9/91/Icon_of_Zalo.svg" alt="zalo" width={28} /></IconButton>
              <IconButton href={contact.group} target="_blank" color="primary"><GroupsIcon fontSize="large" /></IconButton>
            </Stack>
          </Box>
        </Stack>
        <Typography variant="body2" color="text.secondary" align="center" mt={4}>
          &copy; {new Date().getFullYear()} Hyroi Shop. All rights reserved.
        </Typography>
      </Box>
    </Box>
  );
};

export default Footer; 