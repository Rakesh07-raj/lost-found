const LostItem = require("../models/lostitem");
const FoundItem = require("../models/Founditem");
const User = require("../models/user-model");
const Notification = require("../models/notification");

exports.getAdminStats = async (req, res) => {
  try {
    const totalLost = await LostItem.countDocuments();
    const totalFound = await FoundItem.countDocuments();
    const totalUsers = await User.countDocuments();


    const resolvedCases = await LostItem.countDocuments({ status: "resolved" });

    res.status(200).json({
      totalLost,
      totalFound,
      totalUsers,
      resolvedCases,
    });

  } catch (error) {
    res.status(500).json({ message: "Failed to fetch stats" });
  }
};

exports.getAllLostItems = async (req, res) => {
  try {
    const lostItems = await LostItem.find()
      .populate('userId', 'name email')
      .populate('claimedBy', 'name email')
      .sort({ createdAt: -1 });
    res.status(200).json(lostItems);
  } catch (err) {
    res.status(500).json({ msg: "Failed to fetch lost items" });
  }
};

// 🔹 ACCEPT LOST ITEM (Recovery Approval)
exports.acceptLostItem = async (req, res) => {
  try {
    const item = await LostItem.findById(req.params.id).populate('claimedBy', 'name email');
    if (!item) return res.status(404).json({ msg: "Item not found" });

    item.status = 'found';
    await item.save();

    // Notify the OWNER that their item was found
    await Notification.create({
      recipient: item.userId,
      title: 'Item Recovered!',
      message: `${item.claimedBy.name} has officially found your item "${item.title}". Please coordinate recovery.`,
      type: 'success',
      relatedItem: item._id,
      itemModel: 'LostItem'
    });

    // Notify the FINDER that their report was accepted
    await Notification.create({
      recipient: item.claimedBy._id,
      title: 'Recovery Report Approved',
      message: `Your report for finding "${item.title}" has been approved. The owner has been notified.`,
      type: 'success',
      relatedItem: item._id,
      itemModel: 'LostItem'
    });

    res.status(200).json(item);
  } catch (err) {
    res.status(500).json({ msg: "Accept failed: " + err.message });
  }
};

// 🔹 REJECT LOST ITEM (Recovery Rejection)
exports.rejectLostItem = async (req, res) => {
  try {
    const item = await LostItem.findById(req.params.id);
    if (!item) return res.status(404).json({ msg: "Item not found" });

    // Reset status back to reported and clear the claim
    const claimantId = item.claimedBy;
    item.status = 'reported';
    item.claimedBy = null;
    await item.save();

    // Notify the person who tried to claim/report found
    await Notification.create({
      recipient: claimantId,
      title: 'Recovery Report Rejected',
      message: `Your report for finding "${item.title}" was not approved by the admin.`,
      type: 'error',
      relatedItem: item._id,
      itemModel: 'LostItem'
    });

    res.status(200).json(item);
  } catch (err) {
    res.status(500).json({ msg: "Reject failed: " + err.message });
  }
};

// 🔹 DELETE LOST ITEM
exports.deleteLostItem = async (req, res) => {
  try {
    const { id } = req.params;
    await LostItem.findByIdAndDelete(id);
    res.status(200).json({ msg: "Lost item deleted successfully" });
  } catch (err) {
    res.status(500).json({ msg: "Failed to delete lost item" });
  }
};





// 🔹 GET ALL FOUND ITEMS
exports.getAllFoundItems = async (req, res) => {
  try {
    const foundItems = await FoundItem.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });
    res.status(200).json(foundItems);
  } catch (err) {
    res.status(500).json({ msg: "Failed to fetch found items" });
  }
};

// 🔹 ACCEPT FOUND ITEM
exports.acceptFoundItem = async (req, res) => {
  try {
    const item = await FoundItem.findById(req.params.id);
    if (!item) return res.status(404).json({ msg: "Item not found" });

    if (item.status === 'claim-pending') {
      item.status = 'claimed';

      // Notify the person who claimed it
      await Notification.create({
        recipient: item.claimedBy,
        title: 'Claim Approved!',
        message: `Your ownership claim for "${item.title}" has been approved.`,
        type: 'success',
        relatedItem: item._id,
        itemModel: 'FoundItem'
      });

      // Notify the finder
      await Notification.create({
        recipient: item.userId,
        title: 'Claim Accepted',
        message: `An ownership claim for the item "${item.title}" you found has been approved by admin.`,
        type: 'success',
        relatedItem: item._id,
        itemModel: 'FoundItem'
      });
    } else {
      item.status = 'accepted';
    }

    await item.save();
    res.status(200).json(item);
  } catch (err) {
    res.status(500).json({ msg: "Accept failed: " + err.message });
  }
};

// 🔹 REJECT FOUND ITEM
exports.rejectFoundItem = async (req, res) => {
  try {
    const updatedItem = await FoundItem.findByIdAndUpdate(
      req.params.id,
      { status: "rejected" },
      { new: true }
    );
    res.status(200).json(updatedItem);
  } catch {
    res.status(500).json({ msg: "Reject failed" });
  }
};


// 🔹 GET ALL USERS
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: 'admin' } }).select('-password').sort({ createdAt: -1 });
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({ msg: "Failed to fetch users" });
  }
};

// 🔹 DELETE USER
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    await User.findByIdAndDelete(id);
    res.status(200).json({ msg: "User deleted successfully" });
  } catch (err) {
    res.status(500).json({ msg: "Failed to delete user" });
  }
};
