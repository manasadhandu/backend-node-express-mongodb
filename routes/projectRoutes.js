const express = require("express");
const { 
  createProject, 
  getProjects, 
  updateProject, 
  deleteProject 
} = require("../controllers/projectController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

// Admin can create projects
router.post("/", protect, adminOnly, createProject);

// Any logged-in user can view projects
router.get("/", protect, getProjects);

// Admin can update project
router.put("/:id", protect, adminOnly, updateProject);

// Admin can delete project
router.delete("/:id", protect, adminOnly, deleteProject);

module.exports = router;
