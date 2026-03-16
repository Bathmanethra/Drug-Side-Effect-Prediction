import sqlite3
import json
import os
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), "drug_predictions.db")


def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_conn()
    c = conn.cursor()
    c.execute("""
        CREATE TABLE IF NOT EXISTS predictions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            drug_name TEXT NOT NULL,
            model_name TEXT NOT NULL,
            side_effects TEXT NOT NULL,
            confidence REAL,
            created_at TEXT DEFAULT (datetime('now'))
        )
    """)
    c.execute("""
        CREATE TABLE IF NOT EXISTS model_metrics (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            model_name TEXT UNIQUE NOT NULL,
            accuracy REAL,
            precision_score REAL,
            recall_score REAL,
            f1_score REAL,
            roc_auc REAL,
            trained_at TEXT DEFAULT (datetime('now'))
        )
    """)
    conn.commit()
    conn.close()


def save_prediction(drug_name: str, model_name: str, side_effects: list, confidence: float):
    conn = get_conn()
    conn.execute(
        "INSERT INTO predictions (drug_name, model_name, side_effects, confidence) VALUES (?, ?, ?, ?)",
        (drug_name, model_name, json.dumps(side_effects), confidence)
    )
    conn.commit()
    conn.close()


def get_prediction_history(limit: int = 20):
    conn = get_conn()
    rows = conn.execute(
        "SELECT * FROM predictions ORDER BY created_at DESC LIMIT ?", (limit,)
    ).fetchall()
    conn.close()
    result = []
    for r in rows:
        result.append({
            "id": r["id"],
            "drug_name": r["drug_name"],
            "model_name": r["model_name"],
            "side_effects": json.loads(r["side_effects"]),
            "confidence": r["confidence"],
            "created_at": r["created_at"]
        })
    return result


def save_model_metrics(model_name: str, metrics: dict):
    conn = get_conn()
    conn.execute("""
        INSERT INTO model_metrics (model_name, accuracy, precision_score, recall_score, f1_score, roc_auc)
        VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(model_name) DO UPDATE SET
            accuracy=excluded.accuracy,
            precision_score=excluded.precision_score,
            recall_score=excluded.recall_score,
            f1_score=excluded.f1_score,
            roc_auc=excluded.roc_auc,
            trained_at=datetime('now')
    """, (
        model_name,
        metrics.get("accuracy", 0),
        metrics.get("precision", 0),
        metrics.get("recall", 0),
        metrics.get("f1", 0),
        metrics.get("roc_auc", 0),
    ))
    conn.commit()
    conn.close()


def get_model_metrics():
    conn = get_conn()
    rows = conn.execute("SELECT * FROM model_metrics").fetchall()
    conn.close()
    return [
        {
            "name": r["model_name"],
            "accuracy": r["accuracy"],
            "precision": r["precision_score"],
            "recall": r["recall_score"],
            "f1": r["f1_score"],
            "roc_auc": r["roc_auc"],
            "trained": True,
        }
        for r in rows
    ]


def get_dataset_stats():
    return {}
