const express = require('express');
const { listarModelos } = require('../services/modelos');

const router = express.Router();

router.get('/', (req, res) => {
  res.json(listarModelos());
});

module.exports = router;
