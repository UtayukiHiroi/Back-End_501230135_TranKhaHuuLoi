import React, { useEffect, useState } from 'react';
import { Box, Typography } from '@mui/material';
import axios from 'axios';

const Marquee = () => {
  const [marquees, setMarquees] = useState([]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const fetchMarquees = async () => {
      try {
        const res = await axios.get('/api/marquees');
        setMarquees(res.data.filter(m => m.isActive));
      } catch (err) {
        console.error('Error fetching marquees:', err);
      }
    };
    fetchMarquees();
  }, []);

  useEffect(() => {
    if (marquees.length > 1) {
      const timer = setInterval(() => {
        setCurrent(c => (c + 1) % marquees.length);
      }, 5000); // Chuyển nội dung mỗi 5 giây
      return () => clearInterval(timer);
    }
  }, [marquees]);

  if (marquees.length === 0) return null;

  return (
    <Box sx={{ 
      bgcolor: '#111',
      color: '#fff',
      py: 1,
      px: 2,
      overflow: 'hidden',
      position: 'relative',
    }}>
      <Box sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: 1,
        position: 'relative',
        zIndex: 2
      }}>
        <Typography sx={{ 
          fontWeight: 700, 
          fontSize: 18,
          whiteSpace: 'nowrap',
          animation: 'marquee 16s linear infinite',
          '@keyframes marquee': {
            '0%': { transform: 'translateX(100vw)' },
            '100%': { transform: 'translateX(-100%)' }
          },
        }}>
          {marquees[current]?.content}
        </Typography>
      </Box>
      {marquees.length > 1 && (
        <Box sx={{ 
          position: 'absolute', 
          right: 16, 
          top: '50%', 
          transform: 'translateY(-50%)',
          display: 'flex',
          gap: 0.5,
          zIndex: 3
        }}>
          {marquees.map((_, idx) => (
            <Box 
              key={idx} 
              sx={{ 
                width: 6, 
                height: 6, 
                borderRadius: '50%', 
                bgcolor: idx === current ? '#fff' : 'rgba(255,255,255,0.5)', 
                transition: 'all 0.3s' 
              }} 
            />
          ))}
        </Box>
      )}
    </Box>
  );
};

export default Marquee; 