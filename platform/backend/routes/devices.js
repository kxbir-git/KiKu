const express = require("express");
const Device = require("../models/Device");
const User = require("../models/User");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

// All device routes require authentication
router.use(authMiddleware);

// GET /api/devices — List current user's keychains
router.get("/", async (req, res) => {
  try {
    const devices = await Device.find({ userId: req.userId }).sort({ createdAt: -1 });
    return res.json({ devices });
  } catch (err) {
    return res.status(500).json({ message: "Failed to load devices." });
  }
});

// POST /api/devices — Register a new keychain
router.post("/", async (req, res) => {
  try {
    const { nickname, macAddress } = req.body;
    if (!nickname || !macAddress) {
      return res.status(400).json({ message: "Nickname and MAC address are required." });
    }

    const device = await Device.create({
      userId: req.userId,
      nickname: nickname.trim(),
      macAddress: macAddress.trim().toUpperCase(),
    });

    await User.findByIdAndUpdate(req.userId, { $push: { devices: device._id } });
    return res.status(201).json({ device });
  } catch (err) {
    return res.status(500).json({ message: "Failed to add device." });
  }
});

// PUT /api/devices/:id/settings — Persist brightness, favoriteFace, aodEnabled
router.put("/:id/settings", async (req, res) => {
  try {
    const { brightness, favoriteFace, aodEnabled } = req.body;
    const updates = {};

    if (typeof brightness === "number") {
      updates["settings.brightness"] = Math.max(0, Math.min(100, brightness));
    }
    if (["normal", "happy", "sad", "angry", "sleep"].includes(favoriteFace)) {
      updates["settings.favoriteFace"] = favoriteFace;
    }
    if (typeof aodEnabled === "boolean") {
      updates["settings.aodEnabled"] = aodEnabled;
    }

    const device = await Device.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { $set: updates },
      { new: true }
    );

    if (!device) {
      return res.status(404).json({ message: "Device not found." });
    }

    return res.json({ device });
  } catch (err) {
    return res.status(500).json({ message: "Failed to update settings." });
  }
});

// DELETE /api/devices/:id — Remove a keychain
router.delete("/:id", async (req, res) => {
  try {
    const device = await Device.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });
    if (!device) {
      return res.status(404).json({ message: "Device not found." });
    }
    await User.findByIdAndUpdate(req.userId, { $pull: { devices: device._id } });
    return res.json({ message: "Device removed." });
  } catch (err) {
    return res.status(500).json({ message: "Failed to delete device." });
  }
});

module.exports = router;
