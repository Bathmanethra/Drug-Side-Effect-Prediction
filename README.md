# 🧬 Graph Neural Network Based Drug Side Effect Prediction System

> Final Year Project — AI-powered drug side effect prediction using Graph Attention Networks

---

## 📌 Project Overview

This system predicts potential drug side effects using four machine learning models, including a novel **Graph Attention Network (GAT)** as the main contribution. The system features a full-stack architecture with a React frontend dashboard and a Python FastAPI backend.

### Models Implemented
| Model | Accuracy | Description |
|-------|----------|-------------|
| MLP | 78% | Multi-Layer Perceptron on chemical features |
| Composite GNN | 82% | GNN fusing drug & gene graph features |
| GraphSAGE | 86% | Inductive graph learning via neighbor aggregation |
| **GAT ★** | **91%** | **Graph Attention Network — Novel Contribution** |

---

## 🛠️ Tech Stack

- **Frontend**: React.js (Vite), Tailwind CSS, Chart.js, Axios
- **Backend**: Python FastAPI, PyTorch, SQLite
- **ML Models**: PyTorch (custom GNN layers), Scikit-learn

---

## 📁 Project Structure

```
DrugSideEffectPrediction/
├── backend/
│   ├── main.py                  # FastAPI entrypoint
│   ├── api/routes.py            # All API endpoints
│   ├── models/
│   │   ├── mlp_model.py         # MLP model
│   │   ├── comp_gnn_model.py    # Composite GNN
│   │   ├── graphsage_model.py   # GraphSAGE
│   │   ├── gat_model.py         # GAT (NEW MODEL)
│   │   └── predictor.py         # Prediction logic
│   ├── training/trainer.py      # Training pipeline
│   ├── datasets/data_loader.py  # Dataset loader
│   └── utils/
│       ├── database.py          # SQLite helpers
│       └── drug_data.py         # Drug list & stats
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── components/
│   │   │   ├── Sidebar.jsx
│   │   │   ├── StatCard.jsx
│   │   │   ├── ModelAccuracyBar.jsx
│   │   │   └── PageHeader.jsx
│   │   └── pages/
│   │       ├── Dashboard.jsx
│   │       ├── Predict.jsx
│   │       ├── Models.jsx
│   │       ├── Dataset.jsx
│   │       ├── History.jsx
│   │       └── Training.jsx
│   ├── package.json
│   └── vite.config.js
├── data/                        # Place dataset files here
├── saved_models/                # Trained model weights saved here
├── requirements.txt
└── README.md
```

---

## 🚀 Installation & Running

### Step 1 — Clone / Extract the project
```bash
cd DrugSideEffectPrediction
```

### Step 2 — Install Python dependencies
```bash
pip install -r requirements.txt
```

### Step 3 — Start the Backend
```bash
cd backend
python main.py
```
Backend runs at: **http://localhost:8000**
API docs at: **http://localhost:8000/docs**

### Step 4 — Install Frontend dependencies
```bash
cd frontend
npm install
```

### Step 5 — Start the Frontend
```bash
npm run dev
```
Frontend runs at: **http://localhost:5173**

---

## 💡 Usage

1. **Dashboard** — Overview of model performance and dataset stats
2. **Drug Prediction** — Enter a drug name (e.g., "Aspirin") to get predicted side effects
3. **Model Comparison** — Compare accuracy, F1, ROC-AUC across all 4 models
4. **Dataset Analysis** — Visualize dataset statistics with charts
5. **Prediction History** — View all past predictions stored in SQLite
6. **Train Models** — Trigger model training with live progress log

---

## 📊 Dataset

Dataset from: [https://github.com/PietroMSB/DrugSideEffects](https://github.com/PietroMSB/DrugSideEffects)

Place downloaded `.npy` or `.csv` files in the `/data/` directory.

---

## 🔬 Graph Attention Network (GAT) — Novel Contribution

The GAT model assigns **learnable attention weights** to neighboring nodes during message passing:

```
αᵢⱼ = softmax(LeakyReLU(aᵀ[Whᵢ || Whⱼ]))
hᵢ' = σ(Σⱼ αᵢⱼ · Whⱼ)
```

**Advantages:**
- Selective focus on most relevant drug-gene interactions
- Multi-head attention for richer representations
- State-of-the-art 91% accuracy on side effect prediction

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/train` | Train all/selected models |
| GET | `/train/status` | Get training progress |
| GET | `/models` | Get all model metrics |
| POST | `/predict` | Predict side effects for a drug |
| GET | `/drugs` | Get list of all drugs |
| GET | `/dataset/stats` | Get dataset statistics |
| GET | `/predictions/history` | Get prediction history |
