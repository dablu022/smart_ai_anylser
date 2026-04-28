const express = require('express');
const multer = require('multer');
const { uploadAndAnalyze, matchJob, getHistory, getResume } = require('../controllers/resumeController');

const router = express.Router();

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and DOCX files are allowed'));
    }
  }
});

router.post('/upload', upload.single('resume'), uploadAndAnalyze);
router.post('/match-job', matchJob);
router.get('/history', getHistory);
router.get('/:id', getResume);

module.exports = router;
