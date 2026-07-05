# Smart Recipe Planner with Inventory Tracking

Full-stack web app for managing home ingredients, getting smart recipe recommendations, tracking expiry dates, auto-generating shopping lists, and planning weekly meals.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | Django 5 + Django REST Framework |
| Auth | JWT (djangorestframework-simplejwt) |
| Frontend | React 18 + Vite + Tailwind CSS |
| Database | SQLite (dev) / PostgreSQL (production) |

## Project Structure

```
SMART RECIPE PLANNER/
├── backend/          # Django API
│   ├── api/          # Models, views, serializers
│   ├── recipe_planner/  # Project settings
│   └── manage.py
├── frontend/         # React SPA
│   └── src/
└── README.md
```

## Features

- **Auth**: Register, login, logout (JWT + token blacklist), profile with dietary preferences
- **Inventory**: CRUD ingredients with quantity, unit, expiry; filter expiring soon; voice input (browser)
- **Recipes**: Browse all recipes, search, smart recommendations with match %
- **Expiry**: Red (≤3 days), yellow (≤7 days) highlighting
- **Shopping list**: Auto-add missing recipe ingredients; mark purchased; delete
- **Meal planner**: Generate 7-day plan, swap meals, regenerate
- **Dashboard**: Stats, expiring items, recommendations, AI "What can I cook today?"
- **Dark mode** toggle

## Quick Start

### Prerequisites

- Python 3.10+
- Node.js 18+
- (Optional) PostgreSQL for production

### 1. Backend Setup

```bash
cd backend

# Create virtual environment (recommended)
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux

pip install -r requirements.txt

# Copy environment file (optional)
copy .env.example .env       # Windows
# cp .env.example .env       # macOS/Linux

python manage.py migrate
python manage.py seed_data
python manage.py runserver
```

Backend runs at **http://127.0.0.1:8000**

### 2. Frontend Setup

Open a **new terminal**:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at **http://localhost:5173**

### 3. Demo Login

After running `seed_data`:

- **Username:** `demo`
- **Password:** `demo12345`

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/register/` | Register user |
| POST | `/api/login/` | Login (JWT) |
| POST | `/api/logout/` | Logout (blacklist refresh) |
| GET/PATCH | `/api/profile/` | User profile |
| GET | `/api/dashboard/` | Dashboard data |
| GET/POST | `/api/ingredients/` | List/create ingredients |
| PUT/DELETE | `/api/ingredients/<id>/` | Update/delete ingredient |
| GET | `/api/recipes/?search=` | List/search recipes |
| GET | `/api/recommendations/` | Smart recipe matches |
| GET | `/api/ai-suggestions/` | "What can I cook today?" |
| GET/POST | `/api/shopping/` | Shopping list |
| PUT/DELETE | `/api/shopping/<id>/` | Update/delete item |
| POST | `/api/shopping/add-missing/` | Add recipe missing items |
| GET | `/api/mealplan/` | Weekly meal plan |
| POST | `/api/mealplan/generate/` | Generate 7-day plan |
| POST | `/api/mealplan/swap/` | Swap meal for a day |

## PostgreSQL (Production)

Set in `backend/.env`:

```env
USE_POSTGRES=True
DB_NAME=recipe_planner
DB_USER=postgres
DB_PASSWORD=yourpassword
DB_HOST=localhost
DB_PORT=5432
```

Then run migrations again.

## Frontend Pages

| Route | Page |
|-------|------|
| `/login` | Login |
| `/register` | Register |
| `/dashboard` | Dashboard |
| `/ingredients` | Inventory |
| `/recipes` | Recipes & recommendations |
| `/shopping-list` | Shopping list |
| `/meal-plan` | Weekly meal planner |
| `/profile` | Profile settings |

## Smart Logic

**Recipe matching:** `score = (matched / total recipe ingredients) × 100`, sorted descending.

**Expiry:** `≤3 days` → critical (red), `≤7 days` → warning (yellow).

## License

MIT — built for educational and portfolio use.
