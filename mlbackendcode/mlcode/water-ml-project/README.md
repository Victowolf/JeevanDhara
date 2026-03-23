# Water Quality ML System

## Architecture Overview
This system monitors water quality using IoT sensors, rapid test kits, and manual inputs.
It uses multiple ML models to predict contamination scores and outbreak probability.

## ML Models Used
1. **NLP Model** - Processes unstructured manual inputs (health & climate text) into structured features
2. **Tree-Based Meta Learner (RF + XGBoost)** - Combines IoT, test kit, and FNN outputs
3. **RNN (GRU/LSTM)** - Forecasts outbreak probability from historic water + health data
4. **LLM** - Formats final results into human-readable reports
5. **Reinforcement Learning** - Continuously updates models using real-world feedback
6. **Feature Importance** - Highlights key parameters driving outbreak predictions

## Project Structure
```
water-ml-project/
├── backend/
│   ├── api/
│   │   ├── __init__.py
│   │   ├── routes_data.py          # Data ingestion endpoints
│   │   ├── routes_prediction.py    # Prediction endpoints
│   │   └── routes_report.py        # Report generation endpoints
│   ├── models/
│   │   ├── __init__.py
│   │   ├── water_reading.py        # MongoDB/SQL data models
│   │   └── health_data.py
│   ├── services/
│   │   ├── __init__.py
│   │   ├── data_service.py         # Data cleaning & normalization
│   │   ├── nlp_service.py          # NLP processing service
│   │   ├── prediction_service.py   # Orchestrates ML predictions
│   │   ├── rnn_service.py          # RNN outbreak forecasting
│   │   └── report_service.py       # LLM report generation
│   ├── utils/
│   │   ├── __init__.py
│   │   ├── db.py                   # Database connection
│   │   └── logger.py
│   ├── config/
│   │   ├── __init__.py
│   │   └── settings.py
│   └── main.py                     # FastAPI app entry point
├── ml/
│   ├── data_pipeline/
│   │   ├── __init__.py
│   │   ├── preprocessor.py         # Feature engineering & normalization
│   │   └── feature_importance.py   # SHAP-based feature importance
│   ├── models/
│   │   ├── __init__.py
│   │   ├── nlp_model.py            # NLP/text processing model
│   │   ├── meta_learner.py         # RF + XGBoost meta learner
│   │   ├── rnn_model.py            # GRU/LSTM outbreak model
│   │   └── rl_agent.py             # Reinforcement learning agent
│   ├── training/
│   │   ├── __init__.py
│   │   ├── train_meta_learner.py
│   │   ├── train_rnn.py
│   │   └── train_rl.py
│   └── inference/
│       ├── __init__.py
│       └── pipeline.py             # Full inference pipeline
├── scripts/
│   ├── seed_db.py                  # Seed database with sample data
│   └── run_training.py             # Trigger full model training
├── requirements.txt
├── docker-compose.yml
├── Dockerfile
├── .env.example
└── README.md
```

## Quick Start

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env with your MongoDB URI and API keys
```

### 3. Run with Docker
```bash
docker-compose up --build
```

### 4. Run Locally
```bash
# Start MongoDB separately, then:
uvicorn backend.main:app --reload --port 8000
```

### 5. Train Models
```bash
python scripts/run_training.py
```

### 6. API Docs
Visit: http://localhost:8000/docs
