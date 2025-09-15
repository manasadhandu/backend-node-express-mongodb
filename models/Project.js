const mongoose = require("mongoose");

const subModuleSchema = new mongoose.Schema({
  name: { type: String, required: true },
  buildPath: { type: String, required: true }
});

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    buildPath: { type: String, required: true },
    subModules: [subModuleSchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Project", projectSchema);
