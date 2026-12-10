const express = require('express');
const aiRouter = express.Router();
const userAuth = require('../middleware/userAuth');
const aiController = require('../controllers/aiController');

aiRouter.post('/analyze-jd', userAuth, aiController.analyzeJD);

module.exports = aiRouter;