const { getCachedIndices } = require('../jobs/fetchIndex');
const { predictor } = require('../utils/AI-Ops');
const getHistoricalData = require('../utils/DataFetch');

const indexFetch = async (req, res) => {
  const data = getCachedIndices();
  if (data.length === 0) {
    return res.status(503).json({ message: 'Data not available yet' });
  }

  res.json({
    time: new Date().toISOString(),
    indices: data
  });

}

const predict = async (req, res) => {
  try {
    const { symbol, daysPredictions } = req.body;

    let data = {}

    if (symbol) {
      data = await getHistoricalData(symbol)

    } else {
      return res.status(400).json({ error: 'Company Symbol is required' });
    }

    const result = await predictor.predict(
      data,
      daysPredictions || 1
    );

    res.json({
      pData: result,
      hData: data
    });
  } catch (err) {
    console.error('Prediction error:', err);
    res.status(500).json({ error: err.message });
  }
}

module.exports = {
  indexFetch, predict
}