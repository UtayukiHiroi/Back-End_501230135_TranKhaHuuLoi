import React from 'react';
import { Card, CardContent, CardMedia, Typography, Button, Box, Stack, Tooltip } from '@mui/material';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import InfoIcon from '@mui/icons-material/Info';

const infoFields = [
  { key: 'cpu', label: 'CPU' },
  { key: 'ram', label: 'RAM' },
  { key: 'screen', label: 'Màn hình' },
];

const ProductCard = ({ product, onAddToCart, onViewDetail }) => {
  const specs = product.specs || {};
  return (
    <Card
      sx={{
        borderRadius: 3,
        boxShadow: 2,
        height: 320,
        width: '100%',
        minWidth: 220,
        maxWidth: 260,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        p: 2,
        transition: 'transform 0.18s, box-shadow 0.18s',
        cursor: 'pointer',
        position: 'relative',
        '&:hover': {
          boxShadow: 8,
          transform: 'translateY(-4px) scale(1.025)',
          border: '2px solid #1976d2',
          bgcolor: '#f0f7ff',
        },
      }}
      onClick={onViewDetail}
    >
      <Box sx={{ position: 'relative', width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', mb: 1 }}>
        <CardMedia
          component="img"
          image={product.image && product.image.startsWith('/uploads') ? product.image : product.image}
          alt={product.name}
          sx={{ objectFit: 'contain', bgcolor: '#fff', borderRadius: 2, maxHeight: 120, maxWidth: '100%', width: 'auto', mx: 'auto' }}
        />
        {/* Badge giảm giá */}
        {product.priceSale && product.priceOriginal && product.priceOriginal > product.priceSale && (
          <Box sx={{ position: 'absolute', top: 4, left: 4, bgcolor: 'error.main', color: '#fff', px: 1.2, py: 0.5, borderRadius: 2, fontWeight: 700, fontSize: 13, boxShadow: 2 }}>
            SALE
          </Box>
        )}
      </Box>
      <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', p: 0, width: '100%' }}>
        <Tooltip title={product.name} arrow>
          <Typography variant="subtitle1" fontWeight={700} gutterBottom noWrap sx={{ minHeight: 40, lineHeight: 1.2, textAlign: 'center', width: '100%' }}>
            {product.name}
          </Typography>
        </Tooltip>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1, flexWrap: 'wrap', maxHeight: 36, overflow: 'hidden', justifyContent: 'center', width: '100%' }}>
          {infoFields.map(f => specs[f.key] && (
            <Box key={f.key} sx={{ bgcolor: '#e3eafc', color: '#1976d2', px: 1, py: 0.2, borderRadius: 1, fontSize: 12, fontWeight: 600, mr: 0.5, mb: 0.5, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
              {f.label}: {specs[f.key]}
            </Box>
          ))}
        </Stack>
        <Box sx={{ mb: 1, textAlign: 'center', width: '100%' }}>
          {product.priceSale && product.priceOriginal && product.priceOriginal > product.priceSale ? (
            <>
              <Typography variant="h6" color="error" fontWeight={700} component="span" sx={{ mr: 1 }}>{product.priceSale?.toLocaleString()} ₫</Typography>
              <Typography variant="body2" color="text.secondary" component="span" sx={{ textDecoration: 'line-through', fontSize: 15 }}>{product.priceOriginal?.toLocaleString()} ₫</Typography>
            </>
          ) : (
            <Typography variant="h6" color="primary">{product.price?.toLocaleString()} ₫</Typography>
          )}
        </Box>
        <Button
          variant="outlined"
          size="small"
          startIcon={<InfoIcon />}
          sx={{ fontWeight: 600, borderRadius: 2, color: '#1976d2', borderColor: '#1976d2', '&:hover': { bgcolor: '#e3eafc', borderColor: '#1976d2' }, width: '100%' }}
          onClick={e => { e.stopPropagation(); onViewDetail(); }}
        >
          Chi tiết
        </Button>
      </CardContent>
    </Card>
  );
};

export default ProductCard; 