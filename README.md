# Mini Social Post App (MERN)

A TaskPlanet-inspired social feed: signup/login, post text and/or image, public feed with pagination, likes and comments.

**Stack:** React (Vite) + plain CSS, Node.js + Express, MongoDB (Mongoose), JWT auth, Multer uploads.

## Run locally
```bash
# Backend
cd backend && cp .env.example .env   # set MONGO_URI and JWT_SECRET
npm install && npm run dev           # http://localhost:5000

# Frontend
cd frontend && cp .env.example .env
npm install && npm run dev           # http://localhost:5173
```

## Design notes
- **Two collections only:** `users` and `posts`. Likes (array of usernames) and comments (embedded subdocuments with username) live inside each post.
- **Pagination:** cursor-based on `createdAt` (indexed), 10 posts per page, "Load more" button.
- **Instant UI:** likes update optimistically; comments and new posts appear immediately from the server response.
- **API:** `POST /api/auth/signup|login`, `GET/POST /api/posts`, `POST /api/posts/:id/like`, `POST /api/posts/:id/comment`.
- **Deploy tip:** uploaded images are stored on local disk; on hosts with ephemeral disks (Render, etc.) swap Multer for Cloudinary.
