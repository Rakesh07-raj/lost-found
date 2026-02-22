const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notification-controller');
const handleCheckAuthentication = require('../middlewares/auth');

router.get('/', handleCheckAuthentication, notificationController.getUserNotifications);
router.patch('/:id/read', handleCheckAuthentication, notificationController.markAsRead);
router.delete('/:id', handleCheckAuthentication, notificationController.deleteNotification);

module.exports = router;
