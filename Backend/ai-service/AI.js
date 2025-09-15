const tf = require('@tensorflow/tfjs-node');

/**
 * Universal Multi-Stock LSTM Price Prediction Model
 * 
 * DATA REQUIREMENTS:
 * 1. Historical Data Fields Used:
 *    - close: Closing price (primary prediction target)
 *    - high: Daily high price
 *    - low: Daily low price
 *    - volume: Trading volume
 *    - open: Opening price
 * 
 * 2. Minimum Historical Data Required:
 *    - At least 60 trading days per stock for training
 *    - Recommended: 250+ trading days per stock (1 year) for better accuracy
 *    - Can train on multiple stocks simultaneously
 * 
 * 3. For Predictions:
 *    - Last 30 days of historical data for the target stock
 *    - All required fields (close, high, low, volume, open)
 */

class UniversalMultiStockLSTMPredictor {
    constructor() {
        this.model = null;
        this.sequenceLength = 30; // Number of past days to look at
        this.features = ['close', 'high', 'low', 'volume', 'open'];
        this.isTrained = false;
        this.globalScalingParams = null;
        this.stockStats = new Map(); // Store individual stock statistics
        this.trainedStocks = new Set(); // Track which stocks were used in training
    }

    /**
     * Calculate stock-specific statistics for normalization
     */
    calculateStockStats(stockData) {
        const features = stockData[0].map((_, colIndex) => stockData.map(row => row[colIndex]));
        return features.map(feature => ({
            min: Math.min(...feature),
            max: Math.max(...feature),
            mean: feature.reduce((a, b) => a + b, 0) / feature.length,
            std: Math.sqrt(feature.reduce((acc, val, _, arr) => acc + Math.pow(val - arr.reduce((a, b) => a + b, 0) / arr.length, 2), 0) / feature.length)
        }));
    }

    /**
     * Normalize data using global statistics from all stocks
     */
    normalizeMultiStockData(allStockData) {
        // Combine all stock data to calculate global statistics
        const allFeatureData = [];
        const stockSpecificStats = new Map();

        // First pass: collect all data and calculate stock-specific stats
        for (const [symbol, stockData] of allStockData) {
            const featureData = stockData.map(day => [
                day.close, day.high, day.low, day.volume, day.open
            ]);
            allFeatureData.push(...featureData);
            stockSpecificStats.set(symbol, this.calculateStockStats(featureData));
        }

        // Calculate global statistics across all stocks
        const globalStats = this.features.map((_, featureIndex) => {
            const allValues = allFeatureData.map(row => row[featureIndex]);
            return {
                min: Math.min(...allValues),
                max: Math.max(...allValues),
                mean: allValues.reduce((a, b) => a + b, 0) / allValues.length,
                std: Math.sqrt(allValues.reduce((acc, val, _, arr) => acc + Math.pow(val - arr.reduce((a, b) => a + b, 0) / arr.length, 2), 0) / allValues.length)
            };
        });

        this.globalScalingParams = globalStats;
        this.stockStats = stockSpecificStats;

        // Normalize each stock's data using global statistics
        const normalizedStockData = new Map();
        for (const [symbol, stockData] of allStockData) {
            const featureData = stockData.map(day => [
                day.close, day.high, day.low, day.volume, day.open
            ]);

            const normalizedData = featureData.map(row => 
                row.map((value, index) => {
                    const { min, max } = globalStats[index];
                    return (value - min) / (max - min);
                })
            );

            normalizedStockData.set(symbol, normalizedData);
        }

        return normalizedStockData;
    }

    /**
     * Normalize single stock data using global parameters
     */
    normalizeSingleStock(stockData) {
        if (!this.globalScalingParams) {
            throw new Error('Model must be trained first to establish global scaling parameters');
        }

        const featureData = stockData.map(day => [
            day.close, day.high, day.low, day.volume, day.open
        ]);

        return featureData.map(row => 
            row.map((value, index) => {
                const { min, max } = this.globalScalingParams[index];
                return (value - min) / (max - min);
            })
        );
    }

    /**
     * Denormalize predictions back to original scale
     */
    denormalizeData(normalizedData, featureIndex = 0) {
        if (!this.globalScalingParams) {
            throw new Error('No scaling parameters available');
        }

        const { min, max } = this.globalScalingParams[featureIndex];
        return normalizedData.map(value => value * (max - min) + min);
    }

    /**
     * Prepare training data from multiple stocks
     */
    prepareMultiStockTrainingData(multiStockData) {
        const allX = [];
        const allY = [];
        const stockLabels = []; // Track which stock each sequence belongs to

        // Validate and process each stock
        for (const [symbol, historicalData] of multiStockData) {
            if (historicalData.length < this.sequenceLength + 1) {
                console.warn(`Skipping ${symbol}: insufficient data (${historicalData.length} days, need ${this.sequenceLength + 1})`);
                continue;
            }

            // Sort by date
            const sortedData = historicalData.sort((a, b) => new Date(a.date) - new Date(b.date));
            this.trainedStocks.add(symbol);
        }

        // Normalize all stock data together
        const normalizedStockData = this.normalizeMultiStockData(multiStockData);

        // Create sequences for each stock
        for (const [symbol, normalizedData] of normalizedStockData) {
            for (let i = 0; i < normalizedData.length - this.sequenceLength; i++) {
                allX.push(normalizedData.slice(i, i + this.sequenceLength));
                allY.push(normalizedData[i + this.sequenceLength][0]); // Predict close price
                stockLabels.push(symbol);
            }
        }

        if (allX.length === 0) {
            throw new Error('No valid training sequences could be created from the provided data');
        }

        console.log(`Created ${allX.length} training sequences from ${this.trainedStocks.size} stocks`);

        return {
            X: tf.tensor3d(allX),
            y: tf.tensor2d(allY, [allY.length, 1]),
            stockLabels
        };
    }

    /**
     * Build enhanced LSTM model architecture for multi-stock training
     */
    buildModel() {
        const model = tf.sequential({
            layers: [
                // First LSTM layer - larger for multi-stock patterns
                tf.layers.lstm({
                    units: 64,
                    returnSequences: true,
                    inputShape: [this.sequenceLength, this.features.length],
                    recurrentDropout: 0.1
                }),
                tf.layers.dropout({ rate: 0.2 }),

                // Second LSTM layer
                tf.layers.lstm({
                    units: 64,
                    returnSequences: true,
                    recurrentDropout: 0.1
                }),
                tf.layers.dropout({ rate: 0.2 }),

                // Third LSTM layer
                tf.layers.lstm({
                    units: 32,
                    returnSequences: false,
                    recurrentDropout: 0.1
                }),
                tf.layers.dropout({ rate: 0.3 }),

                // Dense layers for final prediction
                tf.layers.dense({ units: 50, activation: 'relu' }),
                tf.layers.dropout({ rate: 0.2 }),
                tf.layers.dense({ units: 25, activation: 'relu' }),
                tf.layers.dense({ units: 1, activation: 'linear' })
            ]
        });

        model.compile({
            optimizer: tf.train.adam(0.001),
            loss: 'meanSquaredError',
            metrics: ['mae']
        });

        this.model = model;
        return model;
    }

    /**
     * Train the model on multiple stocks
     */
    async trainModel(multiStockData, options = {}) {
        const {
            epochs = 100,
            batchSize = 64,
            validationSplit = 0.2,
            verbose = 1,
            shuffle = true
        } = options;

        // Convert single stock data to multi-stock format if needed
        const stockDataMap = new Map();
        
        if (Array.isArray(multiStockData)) {
            // Handle array of stock data objects
            for (const stockData of multiStockData) {
                if (stockData.companySymbol && stockData.historicalData) {
                    stockDataMap.set(stockData.companySymbol, stockData.historicalData);
                }
            }
        } else if (multiStockData instanceof Map) {
            // Handle Map directly
            stockDataMap = multiStockData;
        } else if (multiStockData.companySymbol) {
            // Handle single stock data
            stockDataMap.set(multiStockData.companySymbol, multiStockData.historicalData);
        }

        if (stockDataMap.size === 0) {
            throw new Error('No valid stock data provided for training');
        }

        console.log(`Training model with ${stockDataMap.size} stocks:`);
        for (const [symbol, data] of stockDataMap) {
            console.log(`  ${symbol}: ${data.length} days`);
        }

        // Prepare training data
        const { X, y, stockLabels } = this.prepareMultiStockTrainingData(stockDataMap);

        // Build model if not already built
        if (!this.model) {
            this.buildModel();
        }

        // Train the model
        const history = await this.model.fit(X, y, {
            epochs,
            batchSize,
            validationSplit,
            shuffle,
            verbose,
            callbacks: {
                onEpochEnd: (epoch, logs) => {
                    if (verbose && epoch % 10 === 0) {
                        console.log(`Epoch ${epoch}: loss = ${logs.loss.toFixed(4)}, val_loss = ${logs.val_loss.toFixed(4)}, mae = ${logs.mae.toFixed(4)}`);
                    }
                }
            }
        });

        this.isTrained = true;
        
        // Clean up tensors
        X.dispose();
        y.dispose();

        console.log('Multi-stock model training completed!');
        console.log(`Trained on stocks: ${Array.from(this.trainedStocks).join(', ')}`);
        
        return {
            history,
            trainedStocks: Array.from(this.trainedStocks),
            totalSequences: stockLabels.length
        };
    }

    /**
     * Make predictions for any stock (trained or new)
     */
    async predict(stockData, daysToPredict = 1) {
        if (!this.isTrained || !this.model) {
            throw new Error('Model must be trained before making predictions');
        }

        // Handle different input formats
        let historicalData;
        let symbol;
        
        if (stockData.companySymbol) {
            symbol = stockData.companySymbol;
            historicalData = stockData.historicalData;
        } else if (Array.isArray(stockData)) {
            historicalData = stockData;
            symbol = 'UNKNOWN';
        } else {
            throw new Error('Invalid stock data format');
        }

        if (historicalData.length < this.sequenceLength) {
            throw new Error(`Need at least ${this.sequenceLength} days of recent data for prediction`);
        }

        // Sort and take the last sequenceLength days
        const sortedData = historicalData.sort((a, b) => new Date(a.date) - new Date(b.date));
        const lastSequence = sortedData.slice(-this.sequenceLength);

        // Normalize input data using global scaling parameters
        const normalizedInput = this.normalizeSingleStock(lastSequence);

        const predictions = [];
        let currentSequence = [...normalizedInput];

        // Predict multiple days ahead
        for (let i = 0; i < daysToPredict; i++) {
            const inputTensor = tf.tensor3d([currentSequence]);
            const prediction = await this.model.predict(inputTensor);
            const predictionValue = await prediction.data();
            
            predictions.push(predictionValue[0]);

            // Update sequence for next prediction (rolling window)
            if (daysToPredict > 1) {
                // Estimate other features based on the predicted close price
                const lastDay = currentSequence[currentSequence.length - 1];
                const predictedClose = predictionValue[0];
                
                // Simple feature estimation (can be improved)
                const estimatedFeatures = [
                    predictedClose, // close
                    Math.max(predictedClose * 1.015, lastDay[1] * 0.99), // high (slight increase or maintain)
                    Math.min(predictedClose * 0.985, lastDay[2] * 1.01), // low (slight decrease or maintain)
                    lastDay[3] * (0.8 + Math.random() * 0.4), // volume (random variation)
                    lastDay[0] // open (use previous close)
                ];

                currentSequence = [...currentSequence.slice(1), estimatedFeatures];
            }

            inputTensor.dispose();
            prediction.dispose();
        }

        // Denormalize predictions
        const denormalizedPredictions = this.denormalizeData(predictions, 0);

        return {
            symbol,
            predictions: denormalizedPredictions,
            wasTrainedOn: this.trainedStocks.has(symbol),
            lastKnownPrice: lastSequence[lastSequence.length - 1].close
        };
    }

    /**
     * Save model and metadata
     */
    async saveModel(filePath) {
        if (!this.model) {
            throw new Error('No model to save');
        }

        await this.model.save(`file://${filePath}`);
        
        // Save metadata
        const metadata = {
            globalScalingParams: this.globalScalingParams,
            stockStats: Object.fromEntries(this.stockStats),
            trainedStocks: Array.from(this.trainedStocks),
            sequenceLength: this.sequenceLength,
            features: this.features
        };

        const fs = require('fs');
        fs.writeFileSync(`${filePath}/metadata.json`, JSON.stringify(metadata, null, 2));
        
        console.log(`Multi-stock model saved to ${filePath}`);
        console.log(`Trained on ${this.trainedStocks.size} stocks: ${Array.from(this.trainedStocks).join(', ')}`);
    }

    /**
     * Load model and metadata
     */
    async loadModel(filePath) {
        this.model = await tf.loadLayersModel(`file://${filePath}/model.json`);
        
        // Load metadata
        const fs = require('fs');
        const metadata = JSON.parse(fs.readFileSync(`${filePath}/metadata.json`, 'utf8'));
        
        this.globalScalingParams = metadata.globalScalingParams;
        this.stockStats = new Map(Object.entries(metadata.stockStats || {}));
        this.trainedStocks = new Set(metadata.trainedStocks || []);
        this.sequenceLength = metadata.sequenceLength || 30;
        this.features = metadata.features || ['close', 'high', 'low', 'volume', 'open'];
        
        this.isTrained = true;
        console.log(`Multi-stock model loaded from ${filePath}`);
        console.log(`Originally trained on ${this.trainedStocks.size} stocks: ${Array.from(this.trainedStocks).join(', ')}`);
    }

    /**
     * Add new stock data to existing model (incremental learning)
     */
    async addStockData(newStockData, retrainEpochs = 20) {
        if (!this.isTrained) {
            throw new Error('Model must be trained first before adding new stock data');
        }

        console.log('Adding new stock data for incremental learning...');
        
        // Prepare new stock data using existing global scaling
        const stockDataMap = new Map();
        if (Array.isArray(newStockData)) {
            for (const stockData of newStockData) {
                if (stockData.companySymbol && stockData.historicalData) {
                    stockDataMap.set(stockData.companySymbol, stockData.historicalData);
                }
            }
        } else if (newStockData.companySymbol) {
            stockDataMap.set(newStockData.companySymbol, newStockData.historicalData);
        }

        // Create training sequences for new stocks
        const allX = [];
        const allY = [];

        for (const [symbol, historicalData] of stockDataMap) {
            if (historicalData.length < this.sequenceLength + 1) {
                console.warn(`Skipping ${symbol}: insufficient data`);
                continue;
            }

            const sortedData = historicalData.sort((a, b) => new Date(a.date) - new Date(b.date));
            const normalizedData = this.normalizeSingleStock(sortedData);

            for (let i = 0; i < normalizedData.length - this.sequenceLength; i++) {
                allX.push(normalizedData.slice(i, i + this.sequenceLength));
                allY.push(normalizedData[i + this.sequenceLength][0]);
            }

            this.trainedStocks.add(symbol);
        }

        if (allX.length === 0) {
            throw new Error('No valid sequences created from new stock data');
        }

        // Fine-tune the model with new data
        const X = tf.tensor3d(allX);
        const y = tf.tensor2d(allY, [allY.length, 1]);

        const history = await this.model.fit(X, y, {
            epochs: retrainEpochs,
            batchSize: 32,
            verbose: 1,
            callbacks: {
                onEpochEnd: (epoch, logs) => {
                    if (epoch % 5 === 0) {
                        console.log(`Fine-tuning Epoch ${epoch}: loss = ${logs.loss.toFixed(4)}`);
                    }
                }
            }
        });

        // Clean up
        X.dispose();
        y.dispose();

        console.log(`Added ${stockDataMap.size} new stocks to the model`);
        console.log(`Total trained stocks: ${this.trainedStocks.size}`);
        
        return history;
    }

    /**
     * Get model performance metrics
     */
    getModelInfo() {
        return {
            isTrained: this.isTrained,
            trainedStocks: Array.from(this.trainedStocks),
            totalTrainedStocks: this.trainedStocks.size,
            sequenceLength: this.sequenceLength,
            features: this.features,
            hasGlobalScaling: !!this.globalScalingParams
        };
    }

    /**
     * Validate multi-stock historical data format
     */
    validateMultiStockData(multiStockData) {
        let stockCount = 0;
        const requiredFields = ['date', 'close', 'high', 'low', 'volume', 'open'];

        // Handle different input formats
        const stockDataArray = Array.isArray(multiStockData) ? multiStockData : [multiStockData];

        for (const stockData of stockDataArray) {
            if (!stockData.companySymbol || !stockData.historicalData) {
                throw new Error('Each stock must have companySymbol and historicalData');
            }

            const { companySymbol, historicalData } = stockData;

            if (!Array.isArray(historicalData) || historicalData.length === 0) {
                throw new Error(`Historical data for ${companySymbol} must be a non-empty array`);
            }

            const missingFields = requiredFields.filter(field => 
                !historicalData[0].hasOwnProperty(field)
            );

            if (missingFields.length > 0) {
                throw new Error(`Missing required fields for ${companySymbol}: ${missingFields.join(', ')}`);
            }

            // Check for valid numeric values
            for (const day of historicalData) {
                for (const field of ['close', 'high', 'low', 'volume', 'open']) {
                    if (typeof day[field] !== 'number' || isNaN(day[field])) {
                        throw new Error(`Invalid numeric value for ${field} in ${companySymbol} on ${day.date}`);
                    }
                }
            }

            stockCount++;
        }

        console.log(`Validation passed for ${stockCount} stocks`);
        return true;
    }

    /**
     * Get model summary
     */
    getModelSummary() {
        if (!this.model) {
            return 'No model built yet';
        }
        this.model.summary();
        return this.getModelInfo();
    }
}

module.exports = UniversalMultiStockLSTMPredictor;