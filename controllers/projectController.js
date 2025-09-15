const Project = require("../models/Project");

// ✅ Create project (Admin only)
const createProject = async (req, res) => {
  try {
    const { name, buildPath, subModules } = req.body;

    const project = await Project.create({
      name,
      buildPath,
      subModules
    });

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ Get all projects (any logged-in user)
const getProjects = async (req, res) => {
  try {
    const projects = await Project.find();
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ Update project (Admin only)
const updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, buildPath, subModules } = req.body;

    const project = await Project.findByIdAndUpdate(
      id,
      { name, buildPath, subModules },
      { new: true } // returns updated project
    );

    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    res.json(project);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ Delete project (Admin only)
const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;
    const project = await Project.findByIdAndDelete(id);

    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    res.json({ message: "Project deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ Export all functions
module.exports = {
  createProject,
  getProjects,
  updateProject,
  deleteProject
};
