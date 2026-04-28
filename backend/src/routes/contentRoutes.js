const express = require('express');
const router = express.Router();
const upload = require('../middlewares/uploadMiddleware');
const { authMiddleware, roleMiddleware } = require('../middlewares/authMiddleware');
const {
  uploadContent,
  getMyContent,
  getPendingContent,
  getAllContent,
  reviewContent,
  getLiveContent
} = require('../controllers/contentController');

// Teacher routes
router.post('/upload', authMiddleware, roleMiddleware(['teacher']), upload.single('file'), uploadContent);
router.get('/my-content', authMiddleware, roleMiddleware(['teacher']), getMyContent);

// Principal routes
router.get('/pending', authMiddleware, roleMiddleware(['principal']), getPendingContent);
router.get('/all', authMiddleware, roleMiddleware(['principal']), getAllContent);
router.put('/review/:id', authMiddleware, roleMiddleware(['principal']), reviewContent);

// Public broadcasting API
router.get('/live/:teacherId', getLiveContent);

module.exports = router;
