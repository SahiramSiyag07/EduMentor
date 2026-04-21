const express = require('express');
const teacherController = require('../controllers/teacher.controller');
const router = express.Router();

router.get('/public', teacherController.getPublicTeachers);
router.get('/', teacherController.getTeachers);
router.get('/subjects', teacherController.getSubjects);
router.get('/:teacherId', teacherController.getTeacherById);
router.get('/:teacherId/availability', teacherController.getTeacherAvailability);

module.exports = router;
