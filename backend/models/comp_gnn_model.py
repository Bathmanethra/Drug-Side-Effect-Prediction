import torch
import torch.nn as nn
import torch.nn.functional as F


class GraphConvLayer(nn.Module):
    """Simple graph convolution layer."""
    def __init__(self, in_features: int, out_features: int):
        super().__init__()
        self.weight = nn.Parameter(torch.FloatTensor(in_features, out_features))
        self.bias = nn.Parameter(torch.FloatTensor(out_features))
        nn.init.xavier_uniform_(self.weight)
        nn.init.zeros_(self.bias)

    def forward(self, x, adj):
        support = torch.mm(x, self.weight)
        output = torch.spmm(adj, support) if adj.is_sparse else torch.mm(adj, support)
        return output + self.bias


class CompositeGNNModel(nn.Module):
    """
    Composite Graph Neural Network that fuses drug chemical features
    with graph-structured biological relationships (drug-gene, gene-gene).
    """
    def __init__(self, drug_feat_dim: int, gene_feat_dim: int,
                 hidden_dim: int, output_dim: int, dropout: float = 0.3):
        super().__init__()
        self.dropout = dropout

        # Drug feature encoder
        self.drug_encoder = nn.Sequential(
            nn.Linear(drug_feat_dim, hidden_dim),
            nn.BatchNorm1d(hidden_dim),
            nn.ReLU(),
            nn.Dropout(dropout)
        )

        # Gene feature encoder
        self.gene_encoder = nn.Sequential(
            nn.Linear(gene_feat_dim, hidden_dim),
            nn.BatchNorm1d(hidden_dim),
            nn.ReLU(),
            nn.Dropout(dropout)
        )

        # Graph convolution layers
        self.gc1 = GraphConvLayer(hidden_dim, hidden_dim)
        self.gc2 = GraphConvLayer(hidden_dim, hidden_dim // 2)

        # Fusion layer
        self.fusion = nn.Sequential(
            nn.Linear(hidden_dim + hidden_dim // 2, hidden_dim),
            nn.ReLU(),
            nn.Dropout(dropout)
        )

        self.classifier = nn.Linear(hidden_dim, output_dim)

    def forward(self, drug_feat, gene_feat, adj):
        drug_emb = self.drug_encoder(drug_feat)
        gene_emb = self.gene_encoder(gene_feat)

        # Graph propagation over gene network
        gene_graph = F.relu(self.gc1(gene_emb, adj))
        gene_graph = F.dropout(gene_graph, p=self.dropout, training=self.training)
        gene_graph = F.relu(self.gc2(gene_graph, adj))

        # Mean pool gene embeddings for each drug
        gene_agg = gene_graph.mean(0, keepdim=True).expand(drug_emb.size(0), -1)

        # Fuse drug features with gene graph info
        fused = self.fusion(torch.cat([drug_emb, gene_agg], dim=-1))
        return torch.sigmoid(self.classifier(fused))
