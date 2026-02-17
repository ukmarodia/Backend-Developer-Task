# Backend Developer Task

FastAPI + React app with JWT auth, role-based access control, and product CRUD.

## Tech used
- Python/FastAPI, SQLAlchemy, PostgreSQL
- React, Vite, Tailwind
- Redis for caching, Docker for deployment

## How to run

**Backend:**
```
cd server
python -m venv venv
.\venv\Scripts\activate   
pip install -r requirements.txt
```
Create a PostgreSQL database called `backend_task_db`, then copy `.env.example` to `.env` and update the credentials if needed.
```
uvicorn main:app --reload
```
Server runs on http://localhost:8000, docs at http://localhost:8000/docs

**Frontend:**
```
cd client
npm install
npm run dev
```
Opens on http://localhost:5173

**Docker (optional):**
```
docker-compose up --build
```

## What it does
- Register/login with JWT tokens, passwords hashed with bcrypt
- Two roles: USER can view products, ADMIN can create/edit/delete
- All routes under `/api/v1/`
- Pydantic validates all inputs
- Redis caches product listings (falls back to DB if Redis is down)
- Logging middleware writes to `app.log`

## API routes
- `POST /api/v1/users/` - register
- `POST /api/v1/token` - login
- `GET /api/v1/users/me` - get logged in user
- `GET /api/v1/products/` - list products
- `POST /api/v1/products/` - create product (admin only)
- `PUT /api/v1/products/{id}` - update product (admin only)
- `DELETE /api/v1/products/{id}` - delete product (admin only)

Check [SCALABILITY.md](SCALABILITY.md) for how the project is structured to scale.
