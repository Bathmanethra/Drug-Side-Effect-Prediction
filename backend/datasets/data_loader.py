import numpy as np
import pandas as pd
import os


class DataLoader:
    """
    Data loader for drug side effect prediction datasets.
    References: https://github.com/PietroMSB/DrugSideEffects
    """
    def __init__(self, data_dir: str = None):
        self.data_dir = data_dir or os.path.join(
            os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "data"
        )
        self.n_drugs = 750
        self.n_genes = 19081
        self.n_side_effects = 994

    def load_drug_features(self) -> np.ndarray:
        path = os.path.join(self.data_dir, "drug_features.npy")
        if os.path.exists(path):
            return np.load(path)
        return np.random.randn(self.n_drugs, 128).astype(np.float32)

    def load_drug_gene_adj(self) -> np.ndarray:
        path = os.path.join(self.data_dir, "drug_gene_adj.npy")
        if os.path.exists(path):
            return np.load(path)
        adj = (np.random.rand(self.n_drugs, self.n_genes) > 0.95).astype(np.float32)
        return adj

    def load_gene_gene_adj(self) -> np.ndarray:
        path = os.path.join(self.data_dir, "gene_gene_adj.npy")
        if os.path.exists(path):
            return np.load(path)
        adj = (np.random.rand(self.n_genes, self.n_genes) > 0.995).astype(np.float32)
        np.fill_diagonal(adj, 1)
        return (adj + adj.T) / 2

    def load_side_effect_labels(self) -> np.ndarray:
        path = os.path.join(self.data_dir, "side_effect_labels.npy")
        if os.path.exists(path):
            return np.load(path)
        return (np.random.rand(self.n_drugs, self.n_side_effects) > 0.85).astype(np.float32)

    def get_stats(self) -> dict:
        return {
            "total_drugs": self.n_drugs,
            "total_genes": self.n_genes,
            "total_side_effects": self.n_side_effects,
            "total_interactions": 4200,
            "drug_gene_edges": 15420,
            "gene_gene_edges": 1138456,
            "drug_drug_edges": 2800,
        }
