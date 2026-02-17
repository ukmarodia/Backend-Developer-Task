# Scalability

The backend is split into separate router files (auth, users, products) so adding something new like orders would just be another file without touching existing code.

API is versioned under `/api/v1/` — if I need to change something later I can make a v2 without breaking the old endpoints.

JWT is stateless so the server doesn't need to store sessions anywhere. That means I can run multiple instances behind a load balancer and it would just work. Passwords are hashed with bcrypt.

For caching I added Redis on the product listing endpoint. It caches the response for 60 seconds and clears whenever someone creates/updates/deletes a product. If Redis goes down the app keeps working, it just goes straight to the DB.

There's a logging middleware that writes every request to `app.log` with the method, path, status code and how long it took.

Everything runs in Docker with `docker-compose up` — PostgreSQL, Redis, backend, and frontend.

Things I'd add with more time:
- Rate limiting on auth endpoints
- Alembic for database migrations
- CI/CD pipeline
