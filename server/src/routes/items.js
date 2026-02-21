// const express = require('express');
// const router = express.Router();
// const Item = require('../models/item');


// // ✅ CREATE ITEM
// router.post('/', async (req, res) => {
//   try {
//     const item = new Item(req.body);
//     const savedItem = await item.save();
//     res.status(201).json(savedItem);
//   } catch (err) {
//     res.status(400).json({ message: err.message });
//   }
// });


// // ✅ GET ALL ITEMS (optional)
// router.get('/', async (req, res) => {
//   try {
//     const items = await Item.find().sort({ createdAt: -1 });
//     res.json(items);
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });


// // ✅ GET ITEMS BY USER
// router.get('/user/:userId', async (req, res) => {
//   try {
//     const items = await Item.find({ userId: req.params.userId })
//       .sort({ createdAt: -1 });

//     res.json(items);
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });


// // ✅ GET USER SUMMARY (VERY IMPORTANT)
// router.get('/summary/:userId', async (req, res) => {
//   try {
//     const userId = req.params.userId;

//     const lostCount = await Item.countDocuments({
//       userId: userId,
//       status: 'reported'
//     });

//     const foundCount = await Item.countDocuments({
//       userId: userId,
//       status: 'available'
//     });

//     res.json({
//       lost: lostCount,
//       found: foundCount,
//       total: lostCount + foundCount
//     });

//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });


// // ✅ DELETE ITEM
// router.delete('/:id', async (req, res) => {
//   try {
//     await Item.findByIdAndDelete(req.params.id);
//     res.json({ message: 'Item deleted' });
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });

// module.exports = router;
