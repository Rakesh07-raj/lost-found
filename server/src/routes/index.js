const express = require('express');
const router = express.Router();

// Import route modules
const userRouter = require('./user-route');
const lostRouter = require('./lost-routes');
const foundRouter = require('./found-routes');
const adminRoutes = require("./admin-route");
// const itemRouter = require('./item-routes');

const notificationRouter = require('./notification-routes');

// Mount routes
router.use('/user', userRouter);
router.use('/lost', lostRouter);
router.use('/found', foundRouter);
router.use('/notifications', notificationRouter);
router.use("/admin", adminRoutes);

module.exports = router;
