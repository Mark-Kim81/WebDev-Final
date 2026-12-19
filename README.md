# Active reCall

A flashcard app for studying with active recall. Make decks, add cards (text or image questions), study them, and track your last score.

Built with React + React Router (Vite) on the front end and Express + Prisma + PostgreSQL on the back end.

## Setup

### Database

```
sudo -u postgres psql
CREATE USER <user> WITH PASSWORD '<password>';
CREATE DATABASE <db-name> OWNER <user>;
ALTER USER <user> CREATEDB;
```

### Server

```
cd server
npm install
```

Create `server/.env`:

```
DATABASE_URL="postgresql://<user>:<password>@localhost:5432/<db-name>?schema=public"
```

Then:

```
npx prisma migrate dev
npx prisma generate
npm run dev
```

The API runs on http://localhost:3001.

### Client

```
cd client
npm install
npm run dev
```

Vite proxies `/api` requests to the server, so both need to be running.

## Features

- Create, edit, reorder, and delete decks and cards
- Image questions
- Trash for decks and cards (restore or permanently delete)
- Study mode with shuffle, retry missed cards, and keyboard shortcuts (Space / A / D)
- Study only unmastered cards
- Decks colored by last score, with adjustable cutoffs
