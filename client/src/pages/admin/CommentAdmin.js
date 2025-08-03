import React, { useEffect, useState } from 'react';
import { 
  Container, 
  Typography, 
  Table, 
  TableHead, 
  TableRow, 
  TableCell, 
  TableBody, 
  Button, 
  IconButton, 
  Box, 
  Chip, 
  Rating, 
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import axios from 'axios';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import DeleteIcon from '@mui/icons-material/Delete';
import dayjs from 'dayjs';

const CommentAdmin = () => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [deleteDialog, setDeleteDialog] = useState({ open: false, commentId: null });

  useEffect(() => {
    fetchComments();
  }, []);

  const fetchComments = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/comments/admin/all', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setComments(res.data);
    } catch (err) {
      setMessage('Lỗi khi tải danh sách bình luận');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleApproval = async (commentId) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.put(`/api/comments/admin/${commentId}/toggle`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setMessage(res.data.message);
      fetchComments(); // Reload comments
      
      // Clear message after 3 seconds
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage('Lỗi khi thay đổi trạng thái bình luận');
    }
  };

  const handleDeleteComment = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/comments/admin/${deleteDialog.commentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setMessage('Đã xóa bình luận thành công');
      setDeleteDialog({ open: false, commentId: null });
      fetchComments(); // Reload comments
      
      // Clear message after 3 seconds
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage('Lỗi khi xóa bình luận');
    }
  };

  const openDeleteDialog = (commentId) => {
    setDeleteDialog({ open: true, commentId });
  };

  const closeDeleteDialog = () => {
    setDeleteDialog({ open: false, commentId: null });
  };

  if (loading) return <Container sx={{ mt: 8 }}><Typography>Đang tải...</Typography></Container>;

  return (
    <Container sx={{ mt: 8, mb: 10 }}>
      <Typography variant="h5" fontWeight={700} mb={2}>
        Quản lý bình luận & đánh giá
      </Typography>
      
      {message && (
        <Alert severity={message.includes('Lỗi') ? 'error' : 'success'} sx={{ mb: 2 }}>
          {message}
        </Alert>
      )}

      <Box sx={{ overflowX: 'auto', boxShadow: 2, borderRadius: 2, bgcolor: '#fff' }}>
        <Table>
          <TableHead sx={{ bgcolor: '#e3eafc' }}>
            <TableRow>
              <TableCell>Sản phẩm</TableCell>
              <TableCell>Người dùng</TableCell>
              <TableCell>Nội dung</TableCell>
              <TableCell>Đánh giá</TableCell>
              <TableCell>Ngày tạo</TableCell>
              <TableCell>Trạng thái</TableCell>
              <TableCell>Hành động</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {comments.map(comment => (
              <TableRow key={comment._id} hover>
                <TableCell>
                  <Typography variant="body2" fontWeight={600}>
                    {comment.product?.name || 'Sản phẩm đã xóa'}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {comment.user?.name || 'User đã xóa'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {comment.user?.email}
                  </Typography>
                </TableCell>
                <TableCell sx={{ maxWidth: 300 }}>
                  <Typography variant="body2" sx={{ 
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical'
                  }}>
                    {comment.content}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Rating value={comment.rating} readOnly size="small" />
                  <Typography variant="caption" display="block">
                    {comment.rating}/5 sao
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {dayjs(comment.createdAt).format('DD/MM/YYYY HH:mm')}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip 
                    label={comment.isApproved ? 'Hiển thị' : 'Ẩn'} 
                    color={comment.isApproved ? 'success' : 'default'}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <IconButton 
                    onClick={() => handleToggleApproval(comment._id)}
                    color={comment.isApproved ? 'warning' : 'primary'}
                    title={comment.isApproved ? 'Ẩn bình luận' : 'Hiện bình luận'}
                  >
                    {comment.isApproved ? <VisibilityOffIcon /> : <VisibilityIcon />}
                  </IconButton>
                  <IconButton 
                    onClick={() => openDeleteDialog(comment._id)}
                    color="error"
                    title="Xóa bình luận"
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        
        {comments.length === 0 && (
          <Box p={4} textAlign="center">
            <Typography color="text.secondary">
              Chưa có bình luận nào
            </Typography>
          </Box>
        )}
      </Box>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog.open} onClose={closeDeleteDialog}>
        <DialogTitle>Xác nhận xóa</DialogTitle>
        <DialogContent>
          <Typography>
            Bạn có chắc chắn muốn xóa bình luận này? Hành động này không thể hoàn tác.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDeleteDialog}>Hủy</Button>
          <Button onClick={handleDeleteComment} color="error" variant="contained">
            Xóa
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default CommentAdmin;
