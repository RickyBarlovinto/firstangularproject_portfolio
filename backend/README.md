# Portfolio Backend

This backend gives your Angular portfolio a simple PHP API with an SQLite database.

## What it includes

- API routes for services, skills, languages, projects, and contact messages
- SQLite database schema and seed data
- Contact message storage
- CORS enabled for local frontend development

## Project structure

- `public/index.php` - API entry point and route handling
- `src/Database.php` - SQLite connection helper
- `src/Response.php` - JSON response helper
- `database/schema.sql` - database tables
- `scripts/init_db.php` - creates and seeds the database

## Available routes

- `GET /api/health`
- `GET /api/services`
- `GET /api/skills`
- `GET /api/languages`
- `GET /api/projects`
- `GET /api/messages`
- `POST /api/contact`

## How to run

1. Initialize the database:

   `php backend/scripts/init_db.php`

2. Start the backend server:

   `php -S localhost:8000 -t backend/public`

3. Open these URLs in your browser or frontend:

   - `http://localhost:8000/api/health`
   - `http://localhost:8000/api/projects`

## Example POST body for contact

```json
{
  "name": "Ricky",
  "email": "ricky@example.com",
  "message": "I want to build a portfolio project."
}
```
