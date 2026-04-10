"""
ML Pipeline: Agglomerative Hierarchical Clustering for Podcast Recommendations
"""

import os
import json
import numpy as np
import pandas as pd
from pathlib import Path
from typing import List, Dict, Optional, Tuple

from sklearn.preprocessing import MinMaxScaler, LabelEncoder
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.cluster import AgglomerativeClustering
from sklearn.decomposition import PCA
from sklearn.manifold import TSNE
from sklearn.metrics import silhouette_score
from sklearn.metrics.pairwise import cosine_similarity
from scipy.cluster.hierarchy import dendrogram, linkage, fcluster
import scipy.spatial.distance as ssd

import warnings
warnings.filterwarnings("ignore")


# ─────────────────────────────────────────────
# Data loading & preprocessing
# ─────────────────────────────────────────────

def load_and_preprocess(csv_path: str) -> pd.DataFrame:
    """Load CSV and clean data."""
    df = pd.read_csv(csv_path)

    # Fill missing values
    df["description"] = df["description"].fillna("").astype(str)
    df["genre"] = df["genre"].fillna("Unknown").astype(str)
    df["duration_minutes"] = pd.to_numeric(df["duration_minutes"], errors="coerce").fillna(df["duration_minutes"].median() if "duration_minutes" in df else 30)
    df["rating"] = pd.to_numeric(df["rating"], errors="coerce").fillna(df["rating"].mean() if "rating" in df else 4.0)

    # Clean text
    df["description"] = df["description"].str.lower().str.replace(r"[^a-z0-9\s]", " ", regex=True).str.strip()
    df["podcast_name"] = df["podcast_name"].str.strip()

    return df.reset_index(drop=True)


# ─────────────────────────────────────────────
# Feature engineering
# ─────────────────────────────────────────────

def build_feature_matrix(df: pd.DataFrame) -> Tuple[np.ndarray, dict]:
    """
    Build combined feature matrix:
      - TF-IDF on description (top 100 terms, cosine-friendly)
      - One-hot encoding of genre
      - Normalized duration + rating
    Returns (X, meta) where meta holds fitted transformers.
    """
    # 1. TF-IDF on description
    tfidf = TfidfVectorizer(max_features=100, stop_words="english", sublinear_tf=True)
    tfidf_matrix = tfidf.fit_transform(df["description"]).toarray()

    # 2. One-hot encode genre
    genre_dummies = pd.get_dummies(df["genre"], prefix="genre").astype(float).values

    # 3. Normalize duration and rating
    scaler = MinMaxScaler()
    numeric_features = scaler.fit_transform(df[["duration_minutes", "rating"]])

    # 4. Concatenate — weight TF-IDF more heavily
    X = np.hstack([
        tfidf_matrix * 2.0,       # description is most important
        genre_dummies * 1.5,      # genre is secondary
        numeric_features * 0.5    # duration/rating as minor signal
    ])

    meta = {
        "tfidf": tfidf,
        "scaler": scaler,
        "genre_columns": list(pd.get_dummies(df["genre"], prefix="genre").columns),
    }
    return X, meta


# ─────────────────────────────────────────────
# Hierarchical clustering
# ─────────────────────────────────────────────

def run_hierarchical_clustering(
    X: np.ndarray,
    n_clusters: int = 18,
    linkage_method: str = "ward",
    affinity: str = "euclidean",
) -> Tuple[np.ndarray, np.ndarray, float]:
    """
    Fit Agglomerative Clustering.
    Returns (labels, linkage_matrix, silhouette_score).
    """
    model = AgglomerativeClustering(
        n_clusters=n_clusters,
        metric=affinity,
        linkage=linkage_method,
    )
    labels = model.fit_predict(X)

    # Compute linkage matrix for dendrogram
    Z = linkage(X, method=linkage_method)

    # Silhouette score (sample for speed on large datasets)
    sample_size = min(len(X), 300)
    idx = np.random.choice(len(X), sample_size, replace=False)
    sil = silhouette_score(X[idx], labels[idx], metric=affinity)

    return labels, Z, round(float(sil), 4)


# ─────────────────────────────────────────────
# Dimensionality reduction
# ─────────────────────────────────────────────

def compute_pca(X: np.ndarray, n_components: int = 2) -> np.ndarray:
    pca = PCA(n_components=n_components, random_state=42)
    return pca.fit_transform(X)


def compute_tsne(X: np.ndarray, n_components: int = 2) -> np.ndarray:
    # PCA first to speed up t-SNE
    pca_50 = PCA(n_components=min(50, X.shape[1]), random_state=42)
    X_pca = pca_50.fit_transform(X)
    tsne = TSNE(n_components=n_components, perplexity=30, random_state=42, n_iter=500)
    return tsne.fit_transform(X_pca)


# ─────────────────────────────────────────────
# Recommendation logic
# ─────────────────────────────────────────────

def recommend_podcasts(
    podcast_name: str,
    df: pd.DataFrame,
    X: np.ndarray,
    labels: np.ndarray,
    top_n: int = 5,
) -> List[Dict]:
    """
    Find top_n most similar podcasts from the same cluster.
    Similarity = cosine similarity on feature vectors.
    """
    # Find the podcast index
    match = df[df["podcast_name"].str.lower() == podcast_name.lower()]
    if match.empty:
        # Fuzzy fallback: partial match
        match = df[df["podcast_name"].str.lower().str.contains(podcast_name.lower())]
    if match.empty:
        return []

    idx = match.index[0]
    cluster_id = labels[idx]

    # All podcasts in same cluster (excluding the query podcast)
    cluster_mask = (labels == cluster_id) & (np.arange(len(df)) != idx)
    cluster_indices = np.where(cluster_mask)[0]

    if len(cluster_indices) == 0:
        return []

    # Cosine similarity
    query_vec = X[idx].reshape(1, -1)
    cluster_vecs = X[cluster_indices]
    sims = cosine_similarity(query_vec, cluster_vecs)[0]

    # Sort by similarity descending
    sorted_order = np.argsort(sims)[::-1][:top_n]
    top_indices = cluster_indices[sorted_order]
    top_sims = sims[sorted_order]

    results = []
    query_podcast = df.iloc[idx]

    for i, (rec_idx, sim) in enumerate(zip(top_indices, top_sims)):
        rec = df.iloc[rec_idx]
        reasons = _build_reasons(query_podcast, rec, float(sim))
        results.append({
            "rank": i + 1,
            "podcast_name": rec["podcast_name"],
            "genre": rec["genre"],
            "description": rec["description"],
            "duration_minutes": int(rec["duration_minutes"]),
            "rating": float(rec["rating"]),
            "similarity_score": round(float(sim), 4),
            "cluster_id": int(cluster_id),
            "reasons": reasons,
        })

    return results


def _build_reasons(query: pd.Series, rec: pd.Series, similarity: float) -> List[str]:
    """Generate human-readable 'Why recommended' explanations."""
    reasons = []

    if query["genre"] == rec["genre"]:
        reasons.append(f"Both are {rec['genre']} podcasts")
    else:
        reasons.append(f"Clustered together across genre boundaries by content similarity")

    sim_pct = int(similarity * 100)
    reasons.append(f"{sim_pct}% content similarity based on description analysis")

    dur_diff = abs(int(query["duration_minutes"]) - int(rec["duration_minutes"]))
    if dur_diff <= 10:
        reasons.append(f"Similar episode length (~{int(rec['duration_minutes'])} min)")

    if abs(float(query["rating"]) - float(rec["rating"])) <= 0.5:
        reasons.append(f"Comparable listener rating ({rec['rating']}/5.0)")

    return reasons


# ─────────────────────────────────────────────
# Full pipeline
# ─────────────────────────────────────────────

class PodcastRecommenderModel:
    """Encapsulates the full ML pipeline."""

    def __init__(self, csv_path: str, n_clusters: int = 18):
        self.csv_path = csv_path
        self.n_clusters = n_clusters
        self.df: Optional[pd.DataFrame] = None
        self.X: Optional[np.ndarray] = None
        self.labels: Optional[np.ndarray] = None
        self.linkage_matrix: Optional[np.ndarray] = None
        self.silhouette: float = 0.0
        self.pca_coords: Optional[np.ndarray] = None
        self.tsne_coords: Optional[np.ndarray] = None
        self.meta: dict = {}
        self._fitted = False

    def fit(self):
        print("[Model] Loading and preprocessing data...")
        self.df = load_and_preprocess(self.csv_path)

        print("[Model] Building feature matrix...")
        self.X, self.meta = build_feature_matrix(self.df)

        print(f"[Model] Running Agglomerative Clustering (k={self.n_clusters})...")
        self.labels, self.linkage_matrix, self.silhouette = run_hierarchical_clustering(
            self.X, n_clusters=self.n_clusters
        )
        self.df["cluster_id"] = self.labels.tolist()

        print("[Model] Computing PCA (2D)...")
        self.pca_coords = compute_pca(self.X, n_components=2)

        print("[Model] Computing t-SNE (2D)...")
        self.tsne_coords = compute_tsne(self.X, n_components=2)

        self._fitted = True
        print(f"[Model] Done. Silhouette={self.silhouette}")

    def get_all_podcasts(self) -> List[Dict]:
        self._require_fit()
        records = self.df.to_dict(orient="records")
        return [
            {
                "podcast_name": r["podcast_name"],
                "genre": r["genre"],
                "description": r["description"],
                "duration_minutes": int(r["duration_minutes"]),
                "rating": float(r["rating"]),
                "cluster_id": int(r["cluster_id"]),
            }
            for r in records
        ]

    def get_recommendations(self, podcast_name: str, top_n: int = 5) -> Dict:
        self._require_fit()
        recs = recommend_podcasts(podcast_name, self.df, self.X, self.labels, top_n)
        return {"query": podcast_name, "recommendations": recs}

    def get_cluster_info(self) -> Dict:
        self._require_fit()
        cluster_counts = self.df.groupby("cluster_id")["podcast_name"].count().to_dict()
        cluster_genres = (
            self.df.groupby("cluster_id")["genre"]
            .apply(lambda x: x.value_counts().index[0])
            .to_dict()
        )
        return {
            "n_clusters": self.n_clusters,
            "silhouette_score": self.silhouette,
            "cluster_distribution": {
                str(k): {
                    "count": int(cluster_counts.get(k, 0)),
                    "dominant_genre": cluster_genres.get(k, "Unknown"),
                }
                for k in sorted(cluster_counts.keys())
            },
        }

    def get_visualization_data(self) -> Dict:
        self._require_fit()
        pca_list = [
            {
                "podcast_name": self.df.iloc[i]["podcast_name"],
                "genre": self.df.iloc[i]["genre"],
                "cluster_id": int(self.labels[i]),
                "rating": float(self.df.iloc[i]["rating"]),
                "duration_minutes": int(self.df.iloc[i]["duration_minutes"]),
                "x": float(self.pca_coords[i, 0]),
                "y": float(self.pca_coords[i, 1]),
            }
            for i in range(len(self.df))
        ]
        tsne_list = [
            {
                "podcast_name": self.df.iloc[i]["podcast_name"],
                "genre": self.df.iloc[i]["genre"],
                "cluster_id": int(self.labels[i]),
                "rating": float(self.df.iloc[i]["rating"]),
                "x": float(self.tsne_coords[i, 0]),
                "y": float(self.tsne_coords[i, 1]),
            }
            for i in range(len(self.df))
        ]
        # Dendrogram data (first 40 merges for clarity)
        Z = self.linkage_matrix
        dendro_data = [
            {
                "step": int(i),
                "cluster1": int(Z[i, 0]),
                "cluster2": int(Z[i, 1]),
                "distance": float(Z[i, 2]),
                "new_size": int(Z[i, 3]),
            }
            for i in range(min(40, len(Z)))
        ]
        return {
            "pca": pca_list,
            "tsne": tsne_list,
            "dendrogram": dendro_data,
        }

    def _require_fit(self):
        if not self._fitted:
            raise RuntimeError("Model has not been fitted yet. Call .fit() first.")
