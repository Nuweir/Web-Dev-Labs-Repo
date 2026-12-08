const mongoose = require("mongoose");

// Course schema definition
const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  instructor: {
    type: String,
    required: true,
    trim: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  category: {
    type: String,
    required: true,
    trim: true,
  },
  enrolledStudents: {
    type: Number,
    default: 0,
    min: 0,
  },
});

// Export the Courses model
module.exports = mongoose.model("Courses", courseSchema);
