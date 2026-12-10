const express = require("express");
const router = express.Router();

const {
    getServicesByOrganization
} = require("../controllers/serviceController");

router.get("/", getServicesByOrganization);

module.exports = router;
