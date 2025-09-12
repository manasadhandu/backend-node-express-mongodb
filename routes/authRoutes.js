const express = require("express");
const { register, login, deleteUser, getUserById, updateUser  } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

router.get("/user/:id", protect, getUserById);

router.put("/user/:id", protect, updateUser);

router.delete("/delete/:id", protect, deleteUser);
module.exports = router;
