import React, { useState } from 'react';
import { Button, Menu, MenuItem, ListItemIcon, Typography, Box } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import CategoryIcon from '@mui/icons-material/Category';
import { useNavigate } from 'react-router-dom';

// Hàm phân loại danh mục cha/con từ mảng categories
function buildCategoryTree(categories) {
  const map = {};
  categories.forEach(cat => { map[cat._id] = { ...cat, children: [] }; });
  const tree = [];
  categories.forEach(cat => {
    if (cat.parent && map[cat.parent?._id || cat.parent]) {
      map[cat.parent?._id || cat.parent].children.push(map[cat._id]);
    } else {
      tree.push(map[cat._id]);
    }
  });
  return tree;
}

const MegaMenuCategory = ({ categories }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [subMenuAnchor, setSubMenuAnchor] = useState(null);
  const [subCategories, setSubCategories] = useState([]);
  const navigate = useNavigate();
  const tree = buildCategoryTree(categories);

  const handleOpen = (e) => setAnchorEl(e.currentTarget);
  const handleClose = () => { setAnchorEl(null); setSubMenuAnchor(null); };
  const handleCategoryClick = (cat) => {
    setAnchorEl(null);
    setSubMenuAnchor(null);
    navigate(`/products?category=${cat._id}`);
  };
  const handleSubMenuOpen = (e, children) => {
    setSubMenuAnchor(e.currentTarget);
    setSubCategories(children);
  };
  const handleSubMenuClose = () => setSubMenuAnchor(null);

  return (
    <>
      <Button
        color="inherit"
        startIcon={<MenuIcon />}
        onClick={handleOpen}
        sx={{ bgcolor: '#e53935', color: '#fff', fontWeight: 700, borderRadius: 2, px: 2, '&:hover': { bgcolor: '#b71c1c' } }}
      >
        Danh mục
      </Button>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleClose} onMouseLeave={handleClose}>
        <MenuItem onClick={() => handleCategoryClick({ _id: 'all' })}>
          <ListItemIcon><MenuIcon /></ListItemIcon>
          <Typography>Tất cả danh mục</Typography>
        </MenuItem>
        {tree.map(cat => (
          cat.children.length > 0 ? (
            <MenuItem
              key={cat._id}
              onMouseEnter={e => handleSubMenuOpen(e, cat.children)}
              onClick={() => handleCategoryClick(cat)}
              sx={{ justifyContent: 'space-between' }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <ListItemIcon>{cat.icon ? <CategoryIcon /> : <CategoryIcon />}</ListItemIcon>
                <Typography>{cat.name}</Typography>
              </Box>
              <span style={{ fontSize: 18, marginLeft: 8 }}>▶</span>
            </MenuItem>
          ) : (
            <MenuItem key={cat._id} onClick={() => handleCategoryClick(cat)}>
              <ListItemIcon>{cat.icon ? <CategoryIcon /> : <CategoryIcon />}</ListItemIcon>
              <Typography>{cat.name}</Typography>
            </MenuItem>
          )
        ))}
      </Menu>
      <Menu
        anchorEl={subMenuAnchor}
        open={Boolean(subMenuAnchor)}
        onClose={handleSubMenuClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        onMouseLeave={handleSubMenuClose}
      >
        {subCategories.map(sub => (
          <MenuItem key={sub._id} onClick={() => handleCategoryClick(sub)}>
            <ListItemIcon>{sub.icon ? <CategoryIcon /> : <CategoryIcon />}</ListItemIcon>
            <Typography>{sub.name}</Typography>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default MegaMenuCategory; 