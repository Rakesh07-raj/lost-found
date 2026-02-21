const LostItem = require("../models/lostitem");
const FoundItem = require("../models/Founditem");
const User = require("../models/user-model");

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
    const lostItems = await LostItem.find().sort({ createdAt: -1 });
    res.status(200).json(lostItems);
  } catch (err) {
    res.status(500).json({ msg: "Failed to fetch lost items" });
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
    const foundItems = await FoundItem.find().sort({ createdAt: -1 });
    res.status(200).json(foundItems);
  } catch (err) {
    res.status(500).json({ msg: "Failed to fetch found items" });
  }
};

// 🔹 ACCEPT FOUND ITEM
exports.acceptFoundItem = async (req, res) => {
  try {
    const updatedItem = await FoundItem.findByIdAndUpdate(
      req.params.id,
      { status: "accepted" },
      { new: true }
    );
    res.status(200).json(updatedItem);
  } catch {
    res.status(500).json({ msg: "Accept failed" });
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

