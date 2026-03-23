"""
Train the GRU-based Outbreak RNN model.

Usage:
    python -m ml.training.train_rnn
"""
import numpy as np
import torch
import torch.nn as nn
from torch.utils.data import DataLoader, TensorDataset
from ml.models.rnn_model import OutbreakRNN
from backend.config.settings import settings
from loguru import logger


def generate_synthetic_sequences(n: int = 500, seq_len: int = 30, features: int = 15):
    np.random.seed(7)
    X, y = [], []
    for _ in range(n):
        seq = np.random.rand(seq_len, features).astype(np.float32)
        # Outbreak if mean contamination proxy > 0.6
        label = float(seq[:, 11].mean() + seq[:, 12].mean() > 1.0)
        X.append(seq)
        y.append(label)
    return np.array(X), np.array(y, dtype=np.float32)


def train():
    logger.info("=== Training Outbreak RNN ===")
    settings.MODEL_DIR.mkdir(parents=True, exist_ok=True)

    X, y = generate_synthetic_sequences(
        n=1000,
        seq_len=settings.SEQUENCE_LENGTH,
        features=15,
    )

    dataset = TensorDataset(torch.tensor(X), torch.tensor(y))
    loader  = DataLoader(dataset, batch_size=32, shuffle=True)

    model     = OutbreakRNN(input_size=15, hidden_size=settings.RNN_HIDDEN_SIZE,
                            num_layers=settings.RNN_NUM_LAYERS)
    optimizer = torch.optim.Adam(model.parameters(), lr=1e-3, weight_decay=1e-5)
    criterion = nn.BCEWithLogitsLoss()

    EPOCHS = 20
    for epoch in range(1, EPOCHS + 1):
        model.train()
        total_loss = 0.0
        for xb, yb in loader:
            optimizer.zero_grad()
            logits = model(xb)
            loss   = criterion(logits, yb)
            loss.backward()
            nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            optimizer.step()
            total_loss += loss.item()
        avg = total_loss / len(loader)
        if epoch % 5 == 0:
            logger.info(f"Epoch {epoch}/{EPOCHS} — Loss: {avg:.4f}")

    save_path = settings.MODEL_DIR / "rnn_outbreak.pt"
    torch.save(model.state_dict(), str(save_path))
    logger.info(f"RNN model saved to {save_path}")


if __name__ == "__main__":
    train()
