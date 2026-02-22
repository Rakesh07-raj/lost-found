const FoundItem = require('../models/Founditem');

/* ================================
   GET ALL FOUND ITEMS
================================ */
exports.getAllFoundItems = async (req, res) => {
  try {
    const foundItems = await FoundItem.find()
      .populate('userId', 'name email')
      .populate('claimedBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json(foundItems);
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching found items',
      error: error.message
    });
  }
};

/* ================================
   GET FOUND ITEMS BY USER
================================ */
exports.getUserFoundItems = async (req, res) => {
  try {
    const { userId } = req.params;

    const foundItems = await FoundItem.find({ userId })
      .populate('claimedBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json(foundItems);
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching user found items',
      error: error.message
    });
  }
};

/* ================================
   GET SINGLE FOUND ITEM
================================ */
exports.getFoundItemById = async (req, res) => {
  try {
    const { id } = req.params;

    const foundItem = await FoundItem.findById(id)
      .populate('userId', 'name email')
      .populate('claimedBy', 'name email');

    if (!foundItem) {
      return res.status(404).json({ message: 'Found item not found' });
    }

    res.status(200).json(foundItem);
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching found item',
      error: error.message
    });
  }
};

/* ================================
   CREATE FOUND ITEM
================================ */
exports.createFoundItem = async (req, res) => {
  try {
    const foundItemData = {
      title: req.body.title,
      category: req.body.category,
      description: req.body.description,
      dateFound: req.body.dateFound,
      timeFound: req.body.timeFound,
      location: req.body.location,
      name: req.body.name,
      contactEmail: req.body.email || req.body.contactEmail, // form sends 'email', model stores 'contactEmail'
      contactPhone: req.body.phone || req.body.contactPhone,
      images: req.files ? req.files.map(file => file.path) : [],
      userId: req.user._id
    };

    const foundItem = new FoundItem(foundItemData);
    await foundItem.save();

    res.status(201).json({
      message: 'Found item created successfully',
      foundItem
    });
  } catch (error) {
    console.error('Error creating found item:', error);
    res.status(400).json({ message: error.message });
  }
};

/* ================================
   UPDATE FOUND ITEM
================================ */
exports.updateFoundItem = async (req, res) => {
  try {
    const { id } = req.params;
    const foundItem = await FoundItem.findById(id);

    if (!foundItem) {
      return res.status(404).json({ message: 'Found item not found' });
    }

    // Ownership check
    if (foundItem.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this item' });
    }

    // Allowed updates only
    const allowedFields = [
      'title',
      'category',
      'description',
      'dateFound',
      'timeFound',
      'location',
      'name',
      'email'
    ];

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        foundItem[field] = req.body[field];
      }
    });

    // Update photos if new ones uploaded
    if (req.files && req.files.length > 0) {
      foundItem.images = req.files.map(file => file.path);
    }

    await foundItem.save();

    res.status(200).json({
      message: 'Found item updated successfully',
      foundItem
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error updating found item',
      error: error.message
    });
  }
};

/* ================================
   DELETE FOUND ITEM
================================ */
exports.deleteFoundItem = async (req, res) => {
  try {
    const { id } = req.params;
    const foundItem = await FoundItem.findById(id);

    if (!foundItem) {
      return res.status(404).json({ message: 'Found item not found' });
    }

    if (foundItem.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this item' });
    }

    await FoundItem.findByIdAndDelete(id);

    res.status(200).json({ message: 'Found item deleted successfully' });
  } catch (error) {
    res.status(500).json({
      message: 'Error deleting found item',
      error: error.message
    });
  }
};

/* ================================
   CLAIM FOUND ITEM
================================ */
exports.claimFoundItem = async (req, res) => {
  try {
    const { id } = req.params;
    const foundItem = await FoundItem.findById(id);

    if (!foundItem) {
      return res.status(404).json({ message: 'Found item not found' });
    }

    if (!['reported', 'pending', 'available', 'accepted'].includes(foundItem.status)) {
      return res.status(400).json({ message: 'Item is not available for claiming' });
    }

    foundItem.claimedBy = req.user._id;
    foundItem.status = 'claim-pending';

    await foundItem.save();

    // Notify the FINDER that someone claimed their found item
    const Notification = require('../models/notification');
    await Notification.create({
      recipient: foundItem.userId,
      title: 'New Ownership Claim',
      message: `Someone has claimed ownership of the item "${foundItem.title}" you found. Admin is verifying the claim.`,
      type: 'info',
      relatedItem: foundItem._id,
      itemModel: 'FoundItem'
    });

    res.status(200).json({
      message: 'Claim submitted! Admin will verify your claim, then you and the finder will be notified.',
      foundItem
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error claiming item',
      error: error.message
    });
  }
};

/* ================================
   MARK AS RETURNED
================================ */
exports.markAsReturned = async (req, res) => {
  try {
    const { id } = req.params;
    const foundItem = await FoundItem.findById(id);

    if (!foundItem) {
      return res.status(404).json({ message: 'Found item not found' });
    }

    if (foundItem.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    foundItem.status = 'returned';
    await foundItem.save();

    res.status(200).json({
      message: 'Item marked as returned',
      foundItem
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error updating status',
      error: error.message
    });
  }
};

/* ================================
   SEARCH FOUND ITEMS
================================ */
exports.searchFoundItems = async (req, res) => {
  try {
    const { query, category, location, status } = req.query;
    const filter = {};

    if (query) {
      filter.$or = [
        { title: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } }
      ];
    }

    if (category) filter.category = category;
    if (location) filter.location = { $regex: location, $options: 'i' };
    filter.status = status || 'available';

    const foundItems = await FoundItem.find(filter)
      .populate('userId', 'name email')
      .populate('claimedBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json(foundItems);
  } catch (error) {
    res.status(500).json({
      message: 'Error searching found items',
      error: error.message
    });
  }
};

/* ================================
   CLOSE CASE
================================ */
exports.closeFoundItem = async (req, res) => {
  try {
    const item = await FoundItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    // Only reporter (finder) can close
    if (item.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the reporter can close this case' });
    }

    item.status = 'closed';
    await item.save();
    res.status(200).json({ message: 'Case marked as closed/resolved', item });
  } catch (err) {
    res.status(500).json({ message: 'Failed to close item', error: err.message });
  }
};
