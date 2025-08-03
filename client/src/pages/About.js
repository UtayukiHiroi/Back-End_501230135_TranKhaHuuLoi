import React from 'react';
import { Container, Typography, Box, Divider, List, ListItem, ListItemText } from '@mui/material';

const About = () => (
  <Container maxWidth="md" sx={{ py: 6 }}>
    <Typography variant="h3" fontWeight={700} color="primary" gutterBottom>
      Giới thiệu về HyroiShop
    </Typography>
    <Typography variant="h5" fontWeight={500} sx={{ mb: 2 }}>
      HyroiShop - Hệ sinh thái mua sắm laptop hiện đại, uy tín
    </Typography>
    <Divider sx={{ my: 3 }} />
    <Typography variant="body1" sx={{ mb: 2 }}>
      <b>HyroiShop</b> là website thương mại điện tử chuyên cung cấp các dòng laptop chính hãng, đa dạng mẫu mã, giá cả cạnh tranh cùng dịch vụ hậu mãi tận tâm. Chúng tôi cam kết mang đến cho khách hàng trải nghiệm mua sắm công nghệ hiện đại, an toàn và tiện lợi nhất.
    </Typography>
    <Box sx={{ mb: 3 }}>
      <Typography variant="h6" fontWeight={600} color="secondary">Sứ mệnh</Typography>
      <Typography variant="body1">
        HyroiShop mong muốn trở thành địa chỉ tin cậy số 1 về laptop tại Việt Nam, giúp mọi khách hàng dễ dàng tiếp cận sản phẩm công nghệ chất lượng với giá tốt nhất.
      </Typography>
    </Box>
    <Box sx={{ mb: 3 }}>
      <Typography variant="h6" fontWeight={600} color="secondary">Giá trị cốt lõi</Typography>
      <List>
        <ListItem><ListItemText primary="Chính hãng 100%, bảo hành minh bạch" /></ListItem>
        <ListItem><ListItemText primary="Đa dạng sản phẩm, cập nhật liên tục" /></ListItem>
        <ListItem><ListItemText primary="Giá cạnh tranh, nhiều ưu đãi hấp dẫn" /></ListItem>
        <ListItem><ListItemText primary="Dịch vụ khách hàng tận tâm, chuyên nghiệp" /></ListItem>
        <ListItem><ListItemText primary="Giao hàng toàn quốc, thanh toán linh hoạt" /></ListItem>
      </List>
    </Box>
    <Box sx={{ mb: 3 }}>
      <Typography variant="h6" fontWeight={600} color="secondary">Dịch vụ của HyroiShop</Typography>
      <List>
        <ListItem><ListItemText primary="Bán lẻ laptop mới, laptop gaming, laptop văn phòng, đồ họa..." /></ListItem>
        <ListItem><ListItemText primary="Tư vấn chọn mua, build cấu hình theo nhu cầu" /></ListItem>
        <ListItem><ListItemText primary="Hỗ trợ trả góp, thanh toán đa dạng" /></ListItem>
        <ListItem><ListItemText primary="Bảo hành, sửa chữa, vệ sinh laptop" /></ListItem>
        <ListItem><ListItemText primary="Chính sách đổi trả linh hoạt, hỗ trợ khách hàng 24/7" /></ListItem>
      </List>
    </Box>
    <Box sx={{ mb: 3 }}>
      <Typography variant="h6" fontWeight={600} color="secondary">Cam kết của HyroiShop</Typography>
      <Typography variant="body1">
        - Sản phẩm chính hãng, nguồn gốc rõ ràng<br />
        - Giá tốt, nhiều chương trình khuyến mãi<br />
        - Hỗ trợ kỹ thuật, bảo hành tận nơi<br />
        - Đội ngũ tư vấn chuyên nghiệp, nhiệt tình<br />
      </Typography>
    </Box>
    <Divider sx={{ my: 3 }} />
    <Box>
      <Typography variant="h6" fontWeight={600} color="secondary">Thông tin liên hệ</Typography>
      <Typography variant="body1">
        Địa chỉ: 123 Đường ABC, Quận 1, TP.HCM<br />
        Email: support@hyroishop.vn<br />
        Hotline: 1900 9999<br />
        Website: <a href="https://hyroishop.vn" target="_blank" rel="noopener noreferrer">hyroishop.vn</a>
      </Typography>
    </Box>
  </Container>
);

export default About; 