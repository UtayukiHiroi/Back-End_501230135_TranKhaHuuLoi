const express = require('express');
const router = express.Router();
const marqueeController = require('../controllers/marqueeController');

router.get('/', marqueeController.getAllMarquees);
router.get('/:id', marqueeController.getMarqueeById);
router.post('/', marqueeController.createMarquee);
router.put('/:id', marqueeController.updateMarquee);
router.delete('/:id', marqueeController.deleteMarquee);

module.exports = router; 