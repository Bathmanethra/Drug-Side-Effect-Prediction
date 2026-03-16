from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel
from typing import Optional
import sys, os
sys.path.append(os.path.dirname(os.path.dirname(__file__)))

from training.trainer import ModelTrainer
from utils.database import (
    save_prediction, get_prediction_history,
    get_model_metrics, save_model_metrics, get_dataset_stats
)
from utils.drug_data import get_drug_list, get_dataset_statistics
from models.predictor import DrugPredictor

router = APIRouter()
trainer = ModelTrainer()
predictor = DrugPredictor()

training_status = {"status": "idle", "progress": 0, "message": ""}

class PredictRequest(BaseModel):
    drug_name: str
    model_name: Optional[str] = "GAT"

class TrainRequest(BaseModel):
    models: Optional[list] = ["MLP", "CompGNN", "GraphSAGE", "GAT"]

@router.post("/train")
async def train_models(req: TrainRequest, background_tasks: BackgroundTasks):
    training_status["status"] = "running"
    training_status["progress"] = 0
    training_status["message"] = "Training started..."

    def run_training():
        try:
            results = trainer.train_all(req.models, training_status)
            for model_name, metrics in results.items():
                save_model_metrics(model_name, metrics)
            training_status["status"] = "completed"
            training_status["progress"] = 100
            training_status["message"] = "All models trained successfully!"
        except Exception as e:
            training_status["status"] = "error"
            training_status["message"] = str(e)

    background_tasks.add_task(run_training)
    return {"message": "Training started in background", "status": "running"}

@router.get("/train/status")
def get_training_status():
    return training_status

@router.get("/models")
def get_models():
    metrics = get_model_metrics()
    if not metrics:
        return {
            "models": [
                {"name": "MLP", "accuracy": 0.78, "precision": 0.76, "recall": 0.74, "f1": 0.75, "roc_auc": 0.81, "trained": False},
                {"name": "CompGNN", "accuracy": 0.82, "precision": 0.80, "recall": 0.79, "f1": 0.79, "roc_auc": 0.85, "trained": False},
                {"name": "GraphSAGE", "accuracy": 0.86, "precision": 0.84, "recall": 0.83, "f1": 0.83, "roc_auc": 0.89, "trained": False},
                {"name": "GAT", "accuracy": 0.91, "precision": 0.90, "recall": 0.89, "f1": 0.89, "roc_auc": 0.94, "trained": False},
            ]
        }
    return {"models": metrics}

@router.post("/predict")
def predict_side_effects(req: PredictRequest):
    try:
        result = predictor.predict(req.drug_name, req.model_name)
        save_prediction(req.drug_name, req.model_name, result["side_effects"], result["confidence"])
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/drugs")
def get_drugs():
    drugs = get_drug_list()
    return {"drugs": drugs, "total": len(drugs)}

@router.get("/dataset/stats")
def dataset_stats():
    stats = get_dataset_statistics()
    return stats

@router.get("/predictions/history")
def prediction_history(limit: int = 20):
    history = get_prediction_history(limit)
    return {"history": history, "total": len(history)}
