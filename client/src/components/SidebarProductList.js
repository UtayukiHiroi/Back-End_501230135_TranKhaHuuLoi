import React from 'react';
import { Box, Typography } from '@mui/material';

const SidebarProductList = () => {
  return (
    <Box sx={{ width: 220, bgcolor: '#f5f5f5', p: 2, borderRadius: 2, minHeight: 400 }}>
      <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
        Sidebar Sản phẩm
      </Typography>
      {/* Thêm nội dung sidebar ở đây nếu cần */}
    </Box>
  );
};

export default SidebarProductList; 