const LostItem = require('../models/lostitem');

// Get all lost items
exports.getAllLostItems = async (req, res) => {
  try {
    const lostItems = await LostItem.find()
      .populate('userId', 'name email')
      .populate('claimedBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json(lostItems);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching lost items', error: error.message });
  }
};

// Get lost items by user
exports.getUserLostItems = async (req, res) => {
  try {
    const { userId } = req.params;
    const lostItems = await LostItem.find({ userId })
      .sort({ createdAt: -1 });

    res.status(200).json(lostItems);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user lost items', error: error.message });
  }
};

// Get single lost item by ID
exports.getLostItemById = async (req, res) => {
  try {
    const { id } = req.params;
    const lostItem = await LostItem.findById(id)
      .populate('userId', 'name email phone')
      .populate('claimedBy', 'name email phone');

    if (!lostItem) {
      return res.status(404).json({ message: 'Lost item not found' });
    }

    res.status(200).json(lostItem);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching lost item', error: error.message });
  }
};

// Create new lost item
exports.createLostItem = async (req, res) => {
  try {
    console.log('Request body:', req.body);
    console.log('Request files:', req.files);
    console.log('Request user:', req.user);

    // Process form data
    const lostItemData = {
      title: req.body.title,
      category: req.body.category,
      description: req.body.description,
      dateLost: req.body.dateLost,
      timeLost: req.body.timeLost || null,
      location: req.body.location,
      reward: req.body.reward === 'yes' || req.body.reward === true,
      rewardAmount: req.body.value ? Number(req.body.value) : null,
      userId: req.user._id, // From auth middleware
      images: req.files ? req.files.map(file => file.path) : [],
      contactEmail: req.body.contactEmail || req.user.email,
      contactPhone: req.body.contactPhone || null,
    };

    console.log('Processed lostItemData:', lostItemData);

    const lostItem = new LostItem(lostItemData);
    await lostItem.save();

    res.status(201).json({
      message: 'Lost item reported successfully',
      lostItem,
    });
  } catch (error) {
    console.error('Error creating lost item:', error);
    res.status(500).json({ msg: 'Error creating lost item', error: error.message });
  }
};

// Update lost item
exports.updateLostItem = async (req, res) => {
  try {
    const { id } = req.params;
    const lostItem = await LostItem.findById(id);

    if (!lostItem) {
      return res.status(404).json({ message: 'Lost item not found' });
    }

    // Check if user owns this item
    if (lostItem.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this item' });
    }

    Object.assign(lostItem, req.body);

    if (req.files && req.files.length > 0) {
      lostItem.images = req.files.map(file => file.path);
    }

    await lostItem.save();

    res.status(200).json({
      message: 'Lost item updated successfully',
      lostItem,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating lost item', error: error.message });
  }
};

// Delete lost item
exports.deleteLostItem = async (req, res) => {
  try {
    const { id } = req.params;
    const lostItem = await LostItem.findById(id);

    if (!lostItem) {
      return res.status(404).json({ message: 'Lost item not found' });
    }

    // Check if user owns this item
    if (lostItem.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this item' });
    }

    await LostItem.findByIdAndDelete(id);

    res.status(200).json({ message: 'Lost item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting lost item', error: error.message });
  }
};

// Mark as found
exports.markAsFound = async (req, res) => {
  try {
    const { id } = req.params;
    const lostItem = await LostItem.findById(id);

    if (!lostItem) {
      return res.status(404).json({ message: 'Lost item not found' });
    }

    lostItem.status = 'found';
    await lostItem.save();

    res.status(200).json({
      message: 'Item marked as found',
      lostItem,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating status', error: error.message });
  }
};

// Verify I found this
exports.verifyFoundItem = async (req, res) => {
  try {
    const { id } = req.params;
    const lostItem = await LostItem.findById(id);

    if (!lostItem) {
      return res.status(404).json({ message: 'Lost item not found' });
    }

    if (lostItem.status === 'found') {
      return res.status(400).json({ message: 'This item has already been found' });
    }

    if (lostItem.userId.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot claim your own lost item' });
    }

    lostItem.claimedBy = req.user._id;
    lostItem.status = 'recovery-pending';
    await lostItem.save();

    // Notify the OWNER that someone claims to have found their item
    const Notification = require('../models/notification');
    await Notification.create({
      recipient: lostItem.userId,
      title: 'Item Found Report',
      message: `Someone has reported finding your item "${lostItem.title}". Admin is verifying the report.`,
      type: 'info',
      relatedItem: lostItem._id,
      itemModel: 'LostItem'
    });

    res.status(200).json({
      message: 'Thank you! Admin will verify your report, then you and the owner will be notified.',
      lostItem,
    });
  } catch (error) {
    res.status(500).json({ message: 'Operation failed', error: error.message });
  }
};

// Search lost items
exports.searchLostItems = async (req, res) => {
  try {
    const { query, category, location } = req.query;

    let filter = {};

    if (query) {
      filter.$or = [
        { title: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } },
      ];
    }

    if (category) {
      filter.category = category;
    }

    if (location) {
      filter.location = { $regex: location, $options: 'i' };
    }

    const lostItems = await LostItem.find(filter)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json(lostItems);
  } catch (error) {
    res.status(500).json({ message: 'Error searching lost items', error: error.message });
  }
};

// Close case
exports.closeLostItem = async (req, res) => {
  try {
    const item = await LostItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    // Only owner can close
    if (item.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the owner can close this case' });
    }

    item.status = 'closed';
    await item.save();
    res.status(200).json({ message: 'Case marked as closed/resolved', item });
  } catch (err) {
    res.status(500).json({ message: 'Failed to close item', error: err.message });
  }
};
