const express = require("express");
const router = express.Router();

const { detectLeakage } = require("../controllers/leakageController");

router.get("/detect", detectLeakage);

module.exports = router;