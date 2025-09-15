const UniversalMultiStockLSTMPredictor = require("../ai-service/AI");


const predictor = new UniversalMultiStockLSTMPredictor();

async function loadPredictorModel() {
  try {
    await predictor.loadModel('./ai-service/models/stocks-prediction-lstm');
    console.log('Model loaded');
  } catch (err) {
    console.error('Failed to load predictor model:', err.message);
    process.exit(1); 
  }
}

module.exports = {
  predictor,
  loadPredictorModel
};
