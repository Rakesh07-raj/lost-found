const express = require("express");
const router = express.Router();

const adminController = require("../controllers/admin-controller");

router.get("/stats", adminController.getAdminStats);
router.get("/lost-items", adminController.getAllLostItems);
router.patch("/lost-items/:id/accept", adminController.acceptLostItem);
router.patch("/lost-items/:id/reject", adminController.rejectLostItem);
router.delete("/lost-items/:id", adminController.deleteLostItem);

router.get("/found-items", adminController.getAllFoundItems);
router.patch("/found-items/:id/accept", adminController.acceptFoundItem);
router.patch("/found-items/:id/reject", adminController.rejectFoundItem);

router.get("/users", adminController.getAllUsers);
router.delete("/users/:id", adminController.deleteUser);



module.exports = router;   // ⚠ VERY IMPORTANT
