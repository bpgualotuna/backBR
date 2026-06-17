const express = require("express");
const router = express.Router();
const compactDiscController = require("../controllers/compactDiscController");

router.delete("/timemachine/compactdisc", compactDiscController.deleteCompactDisc);
router.get("/timemachine/compactdisc", compactDiscController.getAllCompactDiscs);
router.post("/timemachine/compactdisc", compactDiscController.createCompactDisc);

module.exports = router;
