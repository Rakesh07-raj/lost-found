const express = require('express');
const router = express.Router();
const Lost = require('../models/lostitem.js');

router.get('/stats', async (req, res) => {
  try {
    const total = await Lost.countDocuments();

    const lost = await Lost.countDocuments({ status: 'lost' });
    const found = await Lost.countDocuments({ status: 'found' });
    const returned = await Lost.countDocuments({ status: 'returned' });
    const claimed = await Lost.countDocuments({ status: 'claimed' });

    res.json({
      total,
      lost,
      found,
      returned,
      claimed
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch admin stats' });
  }
});

module.exports = router;
