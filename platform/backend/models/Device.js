const mongoose = require("mongoose");

const deviceSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    nickname: {
      type: String,
      required: true,
      trim: true,
      maxlength: 40,
    },
    macAddress: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    settings: {
      brightness: {
        type: Number,
        min: 0,
        max: 100,
        default: 80,
      },
      favoriteFace: {
        type: String,
        enum: ["normal", "happy", "sad", "angry", "sleep"],
        default: "normal",
      },
      aodEnabled: {
        type: Boolean,
        default: true,
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Device", deviceSchema);
