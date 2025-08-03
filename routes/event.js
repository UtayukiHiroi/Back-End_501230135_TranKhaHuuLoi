const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const { auth, isAdmin } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

router.post('/', auth, isAdmin, upload.single('banner'), eventController.createEvent);
router.get('/', eventController.getAllEvents);
router.get('/:id', eventController.getEvent);
router.put('/:id', auth, isAdmin, upload.single('banner'), eventController.updateEvent);
router.delete('/:id', auth, isAdmin, eventController.deleteEvent);

module.exports = router; 