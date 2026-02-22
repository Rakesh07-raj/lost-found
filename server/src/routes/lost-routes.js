const express = require('express');
const router = express.Router();

const lostController = require('../controllers/lost-controller');
const handleCheckAuthentication = require('../middlewares/auth');
const upload = require('../middlewares/upload');

/*
|--------------------------------------------------------------------------
| PUBLIC ROUTES
|--------------------------------------------------------------------------
*/

// Get all lost items
// GET /api/lost
router.get('/', lostController.getAllLostItems);

// Search lost items
// GET /api/lost/search?query=...
router.get('/search', lostController.searchLostItems);

// Get single lost item by ID (DETAIL PAGE)
// GET /api/lost/:id
router.get('/:id', lostController.getLostItemById);

/*
|--------------------------------------------------------------------------
| AUTHENTICATED ROUTES
|--------------------------------------------------------------------------
*/

// Get logged-in user's lost items
// GET /api/lost/user/:userId
router.get(
  '/user/:userId',
  handleCheckAuthentication,
  lostController.getUserLostItems
);

// Create new lost item
// POST /api/lost
router.post(
  '/',
  handleCheckAuthentication,
  upload.array('photos', 5),
  lostController.createLostItem
);

// Update lost item
// PUT /api/lost/:id
router.put(
  '/:id',
  handleCheckAuthentication,
  upload.array('photos', 5),
  lostController.updateLostItem
);

// Delete lost item
// DELETE /api/lost/:id
router.delete(
  '/:id',
  handleCheckAuthentication,
  lostController.deleteLostItem
);

// Mark item as found
// PATCH /api/lost/:id/mark-found
router.patch(
  '/:id/mark-found',
  handleCheckAuthentication,
  lostController.markAsFound
);

// Verify current user found this lost item
// PATCH /api/lost/:id/verify-found
router.patch(
  '/:id/verify-found',
  handleCheckAuthentication,
  lostController.verifyFoundItem
);

// Close lost item case (Mark recovered)
router.patch(
  '/:id/close',
  handleCheckAuthentication,
  lostController.closeLostItem
);

module.exports = router;
