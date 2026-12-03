const express = require('express');
const { listarAlimentos } = require('../controllers/apiController');

const router = express.Router();
router.get('/alimentos', listarAlimentos);

module.exports = router;
