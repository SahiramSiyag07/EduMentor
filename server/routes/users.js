const express = require('express');
const { body } = require('express-validator');
const userController = require('../controllers/user.controller');
const { protect, admin } = require('../middleware/auth.middleware');
const multer = require('multer');
const router = express.Router();

const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }
});

router.get('/profile', protect, userController.getProfile);

router.put('/profile', [
  protect,
  body('name').optional().trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('phone').optional().trim().isMobilePhone('any').withMessage('Please provide a valid phone number'),
  body('bio').optional().trim().isLength({ max: 500 }).withMessage('Bio must be less than 500 characters'),
  body('education').optional().trim().isLength({ max: 200 }).withMessage('Education must be less than 200 characters'),
  body('experience').optional().isInt({ min: 0, max: 50 }).withMessage('Experience must be between 0 and 50 years'),
  body('hourlyRate').optional().isFloat({ min: 0, max: 1000 }).withMessage('Hourly rate must be between 0 and 1000'),
  body('subjects').optional().isArray().withMessage('Subjects must be an array')
], userController.updateProfile);

router.post('/avatar', [protect, upload.single('avatar')], userController.uploadAvatar);

router.get('/all', [protect, admin], userController.getAllUsers);

router.put('/:userId/role', [protect, admin], [
  body('role').isIn(['admin', 'student', 'teacher']).withMessage('Invalid role')
], userController.updateUserRole);

router.delete('/:userId', [protect, admin], userController.deleteUser);

router.post('/logout', protect, userController.logout);

module.exports = router;
