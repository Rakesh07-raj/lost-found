const express = require("express");
const router = express.Router();

const adminController = require("../controllers/admin-controller");

router.get("/stats", adminController.getAdminStats);
router.get("/lost-items", adminController.getAllLostItems);
router.delete("/lost-items/:id", adminController.deleteLostItem);

router.get("/found-items", adminController.getAllFoundItems);
router.patch("/found-items/:id/accept", adminController.acceptFoundItem);
router.patch("/found-items/:id/reject", adminController.rejectFoundItem);



module.exports = router;   // ⚠ VERY IMPORTANT
