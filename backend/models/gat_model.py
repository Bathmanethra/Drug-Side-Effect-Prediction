import torch
import torch.nn as nn
import torch.nn.functional as F
import math


class GATAttentionHead(nn.Module):
    """Single attention head for Graph Attention Network."""
    def __init__(self, in_features: int, out_features: int, dropout: float = 0.3):
        super().__init__()
        self.out_features = out_features
        self.W = nn.Linear(in_features, out_features, bias=False)
        self.a = nn.Parameter(torch.FloatTensor(2 * out_features, 1))
        self.dropout = dropout
        nn.init.xavier_uniform_(self.W.weight)
        nn.init.xavier_uniform_(self.a.data.view(1, -1))

    def forward(self, x, adj):
        N = x.size(0)
        h = self.W(x)  # [N, out_features]

        # Compute attention coefficients
        h_i = h.unsqueeze(1).repeat(1, N, 1)  # [N, N, out_features]
        h_j = h.unsqueeze(0).repeat(N, 1, 1)  # [N, N, out_features]
        e = torch.cat([h_i, h_j], dim=-1)     # [N, N, 2*out_features]
        e = F.leaky_relu(torch.matmul(e, self.a).squeeze(-1), negative_slope=0.2)

        # Mask non-edges
        if adj.is_sparse:
            adj_dense = adj.to_dense()
        else:
            adj_dense = adj

        mask = (adj_dense == 0)
        e = e.masked_fill(mask, float('-inf'))

        # Softmax attention
        alpha = F.softmax(e, dim=1)
        alpha = F.dropout(alpha, p=self.dropout, training=self.training)

        # Weighted aggregation
        out = torch.matmul(alpha, h)  # [N, out_features]
        return out


class GATLayer(nn.Module):
    """
    Multi-head Graph Attention Layer.
    Combines multiple attention heads via concatenation or averaging.
    """
    def __init__(self, in_features: int, out_features: int,
                 num_heads: int = 4, dropout: float = 0.3, concat: bool = True):
        super().__init__()
        self.concat = concat
        self.num_heads = num_heads
        self.heads = nn.ModuleList([
            GATAttentionHead(in_features, out_features, dropout)
            for _ in range(num_heads)
        ])
        self.bn = nn.BatchNorm1d(out_features * num_heads if concat else out_features)

    def forward(self, x, adj):
        head_outputs = [head(x, adj) for head in self.heads]
        if self.concat:
            out = torch.cat(head_outputs, dim=-1)
        else:
            out = torch.stack(head_outputs, dim=0).mean(dim=0)
        return self.bn(out)


class GATModel(nn.Module):
    """
    Graph Attention Network (GAT) — Main novel contribution.

    Uses attention mechanisms to assign learnable importance weights
    to neighboring nodes during message passing. This enables the model
    to selectively focus on the most biologically relevant drug-gene
    and gene-gene interactions for side effect prediction.

    Architecture:
        - Input projection layer
        - GAT Layer 1: 4-head attention (concat)
        - GAT Layer 2: 4-head attention (concat)
        - GAT Layer 3: 1-head attention (average, final)
        - MLP classifier with sigmoid output

    Advantages over baseline models:
        - Learns node-specific attention weights (unlike GCN/GraphSAGE)
        - Handles heterogeneous biological graph structures
        - Better interpretability of drug-gene interactions
        - State-of-the-art accuracy on multi-label classification
    """
    def __init__(self, input_dim: int, hidden_dim: int, output_dim: int,
                 num_heads: int = 4, dropout: float = 0.3):
        super().__init__()
        self.dropout = dropout

        # Input projection
        self.input_proj = nn.Sequential(
            nn.Linear(input_dim, hidden_dim),
            nn.BatchNorm1d(hidden_dim),
            nn.ELU()
        )

        # GAT layers
        self.gat1 = GATLayer(hidden_dim, hidden_dim // num_heads,
                             num_heads=num_heads, dropout=dropout, concat=True)
        # After concat: hidden_dim features again

        self.gat2 = GATLayer(hidden_dim, hidden_dim // num_heads,
                             num_heads=num_heads, dropout=dropout, concat=True)

        # Final attention layer (average)
        self.gat3 = GATLayer(hidden_dim, hidden_dim,
                             num_heads=1, dropout=dropout, concat=False)

        # Residual connection
        self.residual = nn.Linear(hidden_dim, hidden_dim)

        # Classifier
        self.classifier = nn.Sequential(
            nn.Linear(hidden_dim, hidden_dim // 2),
            nn.ELU(),
            nn.Dropout(dropout),
            nn.Linear(hidden_dim // 2, hidden_dim // 4),
            nn.ELU(),
            nn.Dropout(dropout),
            nn.Linear(hidden_dim // 4, output_dim)
        )

        self._init_weights()

    def _init_weights(self):
        for m in self.modules():
            if isinstance(m, nn.Linear):
                nn.init.xavier_uniform_(m.weight)
                if m.bias is not None:
                    nn.init.zeros_(m.bias)

    def forward(self, x, adj):
        # Project input
        h = self.input_proj(x)
        h = F.dropout(h, p=self.dropout, training=self.training)

        # GAT layers with residual
        residual = self.residual(h)
        h = F.elu(self.gat1(h, adj))
        h = F.dropout(h, p=self.dropout, training=self.training)
        h = F.elu(self.gat2(h, adj))
        h = F.dropout(h, p=self.dropout, training=self.training)
        h = F.elu(self.gat3(h, adj)) + residual
        h = F.dropout(h, p=self.dropout, training=self.training)

        return torch.sigmoid(self.classifier(h))
