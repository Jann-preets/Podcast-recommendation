"""
Podcast Recommender — FastAPI Backend
Run: uvicorn main:app --reload
"""

import os
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from cachetools import TTLCache

from model import PodcastRecommenderModel
from utils import success_response, error_response

# ──────────────────────────────────────────────
# Model initialization (module-level so lifespan can access it)
# ──────────────────────────────────────────────

DATASET_PATH = os.environ.get(
    "DATASET_PATH",
    str(Path(__file__).parent.parent / "dataset" / "podcasts.csv"),
)
N_CLUSTERS = int(os.environ.get("N_CLUSTERS", "18"))

model = PodcastRecommenderModel(csv_path=DATASET_PATH, n_clusters=N_CLUSTERS)

# Cache: TTL 10 minutes, max 256 entries
_cache: TTLCache = TTLCache(maxsize=256, ttl=600)


# FIX: Replace deprecated @app.on_event("startup") with lifespan context manager
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    model.fit()
    print("[API] Model ready.")
    yield
    # Shutdown (nothing to clean up)


# ──────────────────────────────────────────────
# App setup
# ──────────────────────────────────────────────

app = FastAPI(
    title="Podcast Recommender API",
    description="AI-powered podcast recommendation engine using Hierarchical Clustering",
    version="1.0.0",
    lifespan=lifespan,
)

# FIX: allow_credentials=True + allow_origins=["*"] is invalid CORS — use explicit origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ──────────────────────────────────────────────
# Request / Response schemas
# ──────────────────────────────────────────────

class RecommendRequest(BaseModel):
    podcast_name: str
    top_n: int = 5


# ──────────────────────────────────────────────
# Endpoints
# ──────────────────────────────────────────────

@app.get("/")
def root():
    return {"message": "Podcast Recommender API is running 🎙️"}


@app.get("/health")
def health():
    return {"status": "ok", "model_fitted": model._fitted}


@app.get("/podcasts")
def get_podcasts(
    genre: Optional[str] = Query(None, description="Filter by genre"),
    search: Optional[str] = Query(None, description="Search by name"),
    limit: int = Query(100, le=500),
):
    """Return all podcasts, optionally filtered."""
    cache_key = f"podcasts_{genre}_{search}_{limit}"
    if cache_key in _cache:
        return _cache[cache_key]

    try:
        podcasts = model.get_all_podcasts()

        if genre:
            podcasts = [p for p in podcasts if p["genre"].lower() == genre.lower()]

        if search:
            podcasts = [
                p for p in podcasts
                if search.lower() in p["podcast_name"].lower()
                or search.lower() in p["description"].lower()
            ]

        podcasts = podcasts[:limit]
        result = success_response(
            {"podcasts": podcasts, "total": len(podcasts)},
            message=f"Found {len(podcasts)} podcasts",
        )
        _cache[cache_key] = result
        return result

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/recommend")
def get_recommendations(body: RecommendRequest):
    """Return top N recommendations for a given podcast."""
    cache_key = f"rec_{body.podcast_name}_{body.top_n}"
    if cache_key in _cache:
        return _cache[cache_key]

    try:
        data = model.get_recommendations(body.podcast_name, top_n=body.top_n)

        if not data["recommendations"]:
            raise HTTPException(
                status_code=404,
                detail=f"Podcast '{body.podcast_name}' not found or has no cluster neighbors.",
            )

        result = success_response(data, message="Recommendations generated")
        _cache[cache_key] = result
        return result

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/clusters")
def get_cluster_info():
    """Return cluster distribution and evaluation metrics."""
    cache_key = "clusters"
    if cache_key in _cache:
        return _cache[cache_key]

    try:
        data = model.get_cluster_info()
        result = success_response(data, message="Cluster info retrieved")
        _cache[cache_key] = result
        return result

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/visualization")
def get_visualization():
    """Return PCA, t-SNE coordinates and dendrogram data for frontend charts."""
    cache_key = "visualization"
    if cache_key in _cache:
        return _cache[cache_key]

    try:
        data = model.get_visualization_data()
        result = success_response(data, message="Visualization data ready")
        _cache[cache_key] = result
        return result

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/genres")
def get_genres():
    """Return all unique genres in the dataset."""
    cache_key = "genres"
    if cache_key in _cache:
        return _cache[cache_key]

    try:
        podcasts = model.get_all_podcasts()
        genres = sorted(set(p["genre"] for p in podcasts))
        result = success_response({"genres": genres})
        _cache[cache_key] = result
        return result

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
