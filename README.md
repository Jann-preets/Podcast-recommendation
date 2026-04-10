# 🎙️ PodcastAI — Hierarchical Clustering Recommendation Engine

A **production-ready, full-stack AI-powered podcast recommendation system** built with:
- **Agglomerative Hierarchical Clustering** (scikit-learn)
- **FastAPI** backend with caching
- **React + Vite** frontend with Three.js 3D visuals
- **Framer Motion** animations + Tailwind CSS

---

## 🏗️ Architecture

```
Podcast-Recommender/
├── backend/
│   ├── main.py          # FastAPI app with all endpoints
│   ├── model.py         # Full ML pipeline
│   ├── utils.py         # Response helpers
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── HeroScene.jsx       # Three.js 3D scene
│   │   │   ├── PodcastCard.jsx     # Animated podcast card
│   │   │   ├── RecommendationCard.jsx # Rec card with "why"
│   │   │   ├── ClusterChart.jsx    # PCA / t-SNE scatter
│   │   │   ├── DendrogramChart.jsx # Dendrogram bar chart
│   │   │   ├── SearchBar.jsx       # Search + voice
│   │   │   ├── Navbar.jsx
│   │   │   └── SkeletonCard.jsx
│   │   ├── pages/
│   │   │   ├── HomePage.jsx        # Discover + recommendations
│   │   │   ├── VisualizePage.jsx   # ML visualizations
│   │   │   └── FavoritesPage.jsx   # Saved podcasts
│   │   ├── hooks/
│   │   │   └── useLocalStorage.js
│   │   ├── utils/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
└── dataset/
    ├── podcasts.csv          # 306 synthetic podcast records
    └── generate_dataset.py   # Dataset generator
```

---

## 🧠 ML Pipeline

### 1. Feature Engineering
| Feature | Method |
|---------|--------|
| Description | TF-IDF (100 features, weight ×2) |
| Genre | One-hot encoding (weight ×1.5) |
| Duration | MinMax normalization (weight ×0.5) |
| Rating | MinMax normalization (weight ×0.5) |

### 2. Clustering
- **Algorithm**: Agglomerative Hierarchical Clustering (Ward linkage)
- **Distance**: Euclidean on the combined feature matrix
- **Clusters**: 18 (one per genre, configurable via `N_CLUSTERS` env var)

### 3. Recommendation
- Input podcast → look up its cluster label
- Extract all cluster members
- Rank by **cosine similarity** on raw feature vectors
- Return top-N with human-readable "Why recommended" explanations

### 4. Evaluation
- **Silhouette Score** computed on sampled subset
- Cluster distribution displayed in Visualize page

---

## 🚀 Quick Start

### Prerequisites
- Python 3.9+
- Node.js 18+

### Backend

```bash
cd backend

# Create virtual environment (recommended)
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy env
cp .env.example .env

# Start API
uvicorn main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`.  
Interactive docs: `http://localhost:8000/docs`

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Copy env
cp .env.example .env

# Start dev server
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 🌐 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/podcasts` | List all podcasts (filterable by `genre`, `search`) |
| `POST` | `/recommend` | Get top-N recommendations for a podcast |
| `GET` | `/clusters` | Cluster distribution + silhouette score |
| `GET` | `/visualization` | PCA, t-SNE coordinates + dendrogram data |
| `GET` | `/genres` | All unique genres |
| `GET` | `/health` | Health check |

**POST /recommend** body:
```json
{
  "podcast_name": "Silicon Minds",
  "top_n": 5
}
```

---

## ✨ Frontend Features

| Feature | Implementation |
|---------|---------------|
| 3D Hero Scene | Three.js via @react-three/fiber |
| Animated cards | Framer Motion spring physics |
| Voice Search | Web Speech API |
| Favorites | localStorage persistence |
| Recently Viewed | localStorage |
| Personalization | Click tracking in localStorage |
| PCA Scatter | Chart.js |
| t-SNE Scatter | Chart.js |
| Dendrogram | Chart.js bar |
| Loading skeletons | CSS shimmer animation |
| Dark theme | CSS variables + Tailwind |
| Responsive | Tailwind breakpoints |

---

## ☁️ Deployment

### Backend → Render

1. Push to GitHub
2. Create a new **Web Service** on [render.com](https://render.com)
3. Set build command: `pip install -r requirements.txt`
4. Set start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Add environment variables:
   - `DATASET_PATH` = `../dataset/podcasts.csv`
   - `N_CLUSTERS` = `18`

### Frontend → Vercel

1. Push to GitHub
2. Import project on [vercel.com](https://vercel.com)
3. Set framework to **Vite**
4. Add environment variable:
   - `VITE_API_URL` = `https://your-backend.onrender.com`
5. Deploy

---

## 📊 Dataset

306 synthetic podcast records across 18 genres, each with:
- `podcast_name` — unique title
- `description` — genre-specific description
- `genre` — one of 18 categories
- `duration_minutes` — episode length (15–120 min)
- `rating` — listener rating (1.0–5.0, normal distribution μ=4.0)

To regenerate: `cd dataset && python generate_dataset.py`

---

## 🛠️ Environment Variables

### Backend
| Variable | Default | Description |
|----------|---------|-------------|
| `DATASET_PATH` | `../dataset/podcasts.csv` | Path to CSV dataset |
| `N_CLUSTERS` | `18` | Number of clusters |

### Frontend
| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_URL` | `http://localhost:8000` | Backend API URL |

---

## 📸 Screenshots

> *(Add screenshots here after running the project)*

- `screenshots/hero.png` — 3D hero scene
- `screenshots/discover.png` — Podcast grid
- `screenshots/recommendations.png` — AI recommendations
- `screenshots/visualize.png` — Cluster charts

---

## 🤝 Credits

Built with: FastAPI, scikit-learn, React, Vite, Three.js, Framer Motion, Chart.js, Tailwind CSS
