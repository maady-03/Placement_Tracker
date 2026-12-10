const aiService = require('../services/aiService');
const asyncHandler = require('../utils/asyncHandler');

const analyzeJD = asyncHandler(async (req, res) => {
  const { jobDescription } = req.body || {};
  const result = await aiService.analyzeJD(req.user, jobDescription);
  res.status(200).json(result);
});

module.exports = { analyzeJD };