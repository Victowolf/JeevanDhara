import torch
import torch.nn as nn


class OutbreakRNN(nn.Module):
    """
    GRU-based sequence model for predicting outbreak probability
    from a time-series of water quality readings.

    Input  : (batch, seq_len, input_size)
    Output : (batch, 1)  — logit, apply sigmoid for probability
    """

    def __init__(self, input_size: int = 15, hidden_size: int = 128,
                 num_layers: int = 2, output_size: int = 1, dropout: float = 0.3):
        super().__init__()
        self.hidden_size = hidden_size
        self.num_layers  = num_layers

        self.gru = nn.GRU(
            input_size=input_size,
            hidden_size=hidden_size,
            num_layers=num_layers,
            batch_first=True,
            dropout=dropout if num_layers > 1 else 0.0,
            bidirectional=False,
        )
        self.norm = nn.LayerNorm(hidden_size)
        self.fc   = nn.Sequential(
            nn.Linear(hidden_size, 64),
            nn.ReLU(),
            nn.Dropout(dropout),
            nn.Linear(64, output_size),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # x: (batch, seq_len, input_size)
        out, _ = self.gru(x)          # out: (batch, seq_len, hidden)
        last    = out[:, -1, :]       # take last timestep
        last    = self.norm(last)
        logit   = self.fc(last)       # (batch, 1)
        return logit.squeeze(-1)      # (batch,)
