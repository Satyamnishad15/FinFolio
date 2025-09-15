import React, { useState, useMemo, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import serverApi from './utils/ApiHandler';

const Analysis = () => {
  const location = useLocation();
  const prefilledSymbol = location.state?.symbol || '';
  const [symbol, setSymbol] = useState(prefilledSymbol);
  const [days, setDays] = useState(5);
  const [predictionData, setPredictionData] = useState(null);
  const [historicalData, setHistoricalData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const formatDate = (date) => date.toLocaleDateString('en-GB');

  const fetchPrediction = async () => {
    if (!symbol.trim() || days < 1 || days > 30) {
      setErrorMsg('Please enter a valid stock symbol and number of days (1-30).');
      return;
    }

    setErrorMsg('');
    setLoading(true);

    try {
      const res = await serverApi.post('/data/predict', { symbol, daysPredictions: days });
      const predictions = res.data.pData;
      setPredictionData(predictions);
      
      // Handle the nested historicalData structure
      const hData = res.data.hData?.historicalData || res.data.hData || [];
      setHistoricalData(hData);
    } catch (err) {
      console.error('Prediction error:', err);
      setErrorMsg('Failed to fetch prediction. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const chartData = useMemo(() => {
    if (!predictionData?.predictions || !historicalData?.length) return [];

    // Format historical data
    const formattedHistorical = historicalData.map((d) => ({
      date: formatDate(new Date(d.date)),
      historical: Number(d.close ?? d.adjClose ?? d.open ?? d.high ?? null),
      predicted: null,
    }));

    // Get the last date from historical data
    const lastHistoricalDate = historicalData[historicalData.length - 1]?.date;
    if (!lastHistoricalDate) return formattedHistorical;

    const lastDate = new Date();

    // Format prediction data
    const prediction = predictionData.predictions.map((value, idx) => {
      const futureDate = new Date(lastDate);
      futureDate.setDate(lastDate.getDate() + idx + 1);
      return {
        date: formatDate(futureDate),
        historical: null,
        predicted: Number(value),
      };
    });

    return [...formattedHistorical, ...prediction];
  }, [predictionData, historicalData]);

  useEffect(() => {
    console.log("Final Chart Data for Rendering:", chartData);
  }, [chartData]);

  const getDirection = () => {
    if (!predictionData?.predictions?.length) return 'N/A';
    const last = predictionData.predictions.at(-1);
    return last > predictionData.lastKnownPrice ? 'Bullish' : 'Bearish';
  };

  const getVolatility = () => {
    const pred = predictionData?.predictions;
    if (!pred || pred.length < 2) return 0;
    const avg = pred.reduce((a, b) => a + b, 0) / pred.length;
    const variance = pred.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / pred.length;
    return (Math.sqrt(variance) / avg) * 100;
  };

  const getPredictionRange = () => {
    const pred = predictionData?.predictions;
    if (!pred) return ['-', '-'];
    return [Math.min(...pred).toFixed(2), Math.max(...pred).toFixed(2)];
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <div className="px-4 py-6 max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold mb-6">Make Predictions</h2>

        {errorMsg && (
          <div className="bg-red-100 text-red-700 p-3 rounded mb-4 border border-red-200">
            {errorMsg}
          </div>
        )}

        {/* Input Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="text-sm text-gray-600">Stock to Predict</label>
            <input
              value={symbol}
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              placeholder="e.g., AAPL or INFY.NS"
              className="w-full p-2 border border-gray-300 rounded"
            />
          </div>
          <div>
            <label className="text-sm text-gray-600">Days to Predict</label>
            <input
              type="number"
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="w-full p-2 border border-gray-300 rounded"
              min={1}
              max={30}
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={fetchPrediction}
              disabled={loading}
              className="w-full bg-violet-600 text-white py-2 rounded hover:bg-violet-700"
            >
              {loading ? 'Predicting...' : 'Make Predictions'}
            </button>
          </div>
        </div>

        {/* Summary */}
        {predictionData && (
          <div className="bg-blue-50 p-4 rounded border border-blue-100 mb-6">
            <h3 className="text-lg font-semibold mb-2">{symbol} - Prediction Summary</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 text-sm text-gray-700 gap-4">
              <div><strong>Current Price:</strong> ₹{predictionData.lastKnownPrice.toFixed(2)}</div>
              <div><strong>Prediction Range:</strong> ₹{getPredictionRange().join(' - ')}</div>
              <div>
                <strong>Expected Direction:</strong>{' '}
                <span className={`px-2 py-1 rounded text-white text-xs font-medium ${getDirection() === 'Bullish' ? 'bg-green-500' : 'bg-red-500'}`}>
                  📈 {getDirection()}
                </span>
              </div>
              <div><strong>Volatility:</strong> {getVolatility().toFixed(2)}%</div>
            </div>
          </div>
        )}

        {/* Prediction Cards */}
        {predictionData?.predictions && (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
            {predictionData.predictions.map((price, idx) => {
              const date = new Date();
              date.setDate(date.getDate() + idx + 1);
              const formattedDate = formatDate(date);
              const diff = price - predictionData.lastKnownPrice;
              const pct = (diff / predictionData.lastKnownPrice) * 100;

              return (
                <div key={idx} className="bg-white border border-gray-200 rounded p-4 shadow-sm">
                  <h4 className="text-md font-semibold mb-1">{symbol} - Day {idx + 1}</h4>
                  <p className="text-2xl font-bold text-violet-700">₹{price.toFixed(2)}</p>
                  <p className={`text-sm mt-1 ${diff >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {diff >= 0 ? '+' : ''}{diff.toFixed(2)} ({pct.toFixed(2)}%)
                  </p>
                  <p className="text-xs text-gray-500 mt-2">📅 {formattedDate}</p>
                </div>
              );
            })}
          </div>
        )}

        {/* Chart */}
        {chartData.length > 0 && (
          <div className="bg-white p-6 rounded shadow border border-gray-200">
            <h3 className="text-lg font-semibold mb-4">Price Visualization</h3>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={['auto', 'auto']} />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="historical"
                  stroke="#6366f1"
                  strokeWidth={2}
                  dot={false}
                  name="Historical"
                />
                <Line
                  type="monotone"
                  dataKey="predicted"
                  stroke="#ef4444"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  name="Predicted"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};

export default Analysis;