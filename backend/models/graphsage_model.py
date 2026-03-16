import torch
import torch.nn as nn
import torch.nn.functional as F


class SAGEConvLayer(nn.Module):
    """
    GraphSAGE convolution: aggregates neighbor features via mean pooling
    and concatenates with self features.
    """
    def __init__(self, in_features: int, out_features: int, aggregator: str = "mean"):
        super().__init__()
        self.aggregator = aggregator
        self.self_linear = nn.Linear(in_features, out_features, bias=False)
        self.neigh_linear = nn.Linear(in_features, out_features, bias=False)
        self.bias = nn.Parameter(torch.zeros(out_features))
        nn.init.xavier_uniform_(self.self_linear.weight)
        nn.init.xavier_uniform_(self.neigh_linear.weight)

    def forward(self, x, adj):
        # Neighbor aggregation (mean)
        if adj.is_sparse:
            neigh_agg = torch.spmm(adj, x)
        else:
            row_sum = adj.sum(dim=1, keepdim=True).clamp(min=1)
            neigh_agg = torch.mm(adj / row_sum, x)

        self_out = self.self_linear(x)
        neigh_out = self.neigh_linear(neigh_agg)
        out = self_out + neigh_out + self.bias
        return F.normalize(out, p=2, dim=-1)


class GraphSAGEModel(nn.Module):
    """
    GraphSAGE model for drug side effect prediction.
    Learns node embeddings by sampling and aggregating neighbor information.
    """
    def __init__(self, input_dim: int, hidden_dim: int, output_dim: int,
                 num_layers: int = 3, dropout: float = 0.3):
        super().__init__()
        self.dropout = dropout
        self.convs = nn.ModuleList()
        self.bns = nn.ModuleList()

        dims = [input_dim] + [hidden_dim] * num_layers
        for i in range(num_layers):
            self.convs.append(SAGEConvLayer(dims[i], dims[i + 1]))
            self.bns.append(nn.BatchNorm1d(dims[i + 1]))

        self.classifier = nn.Sequential(
            nn.Linear(hidden_dim, hidden_dim // 2),
            nn.ReLU(),
            nn.Dropout(dropout),
            nn.Linear(hidden_dim // 2, output_dim)
        )

    def forward(self, x, adj):
        for conv, bn in zip(self.convs, self.bns):
            x = conv(x, adj)
            x = bn(x)
            x = F.relu(x)
            x = F.dropout(x, p=self.dropout, training=self.training)
        return torch.sigmoid(self.classifier(x))
