# MERN Social Media Platform - Backend

This is the fully functioning RESTful Express/MongoDB backend for the Social Media Platform application.

## Folder Structure

```
backend/
├── src/
│   ├── config/          # DB config
│   ├── controllers/     # Route handlers for auth, posts, comments, likes
│   ├── middleware/      # JWT auth, Error handling, Validation
│   ├── models/          # Mongoose schema definitions
│   ├── routes/          # Express route declarations
│   ├── utils/           # Error classes, async error wrappers
│   └── validators/      # express-validator schemas
├── server.js            # Main entry point
├── package.json
└── README.md
```

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Configuration**
   Copy `.env.example` to `.env` and configure exactly as follows (or use your own MongoDB URI string):
   ```
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/social_media_db
   JWT_SECRET=your_super_secret_jwt_key_here
   JWT_EXPIRE=30d
   NODE_ENV=development
   ```

3. **Run Server Locally**
   ```bash
   npm run dev
   ```

## Design Overview
* **MVC Structure:** Decoupled routes, controllers, and database models.
* **Security:** JWT authentication, strict validation, secure status codes, unified error reporting. 
* **Database Relationships:** Uses MongoDB `ObjectIds` with proper populating. Cascade deletions are implemented cleanly using hooks/handlers.

### API Routes summary
#### Auth
* `POST /api/auth/register` (Public)
* `POST /api/auth/login` (Public)
* `GET /api/auth/profile` (Private)

#### Posts
* `GET /api/posts` (Public) - Includes pagination
* `GET /api/posts/:id` (Public) 
* `POST /api/posts` (Private) - `title`, `content`, `imageUrl`
* `PUT /api/posts/:id` (Private - Owner)
* `DELETE /api/posts/:id` (Private - Owner) - Deletes all child comments.

#### Comments
* `GET /api/comments/:postId` (Public)
* `POST /api/comments/:postId` (Private)
* `DELETE /api/comments/:commentId` (Private - Comment Owner OR Post Owner) 

#### Likes
* `POST /api/likes/:postId` (Private) - Toggles Like.

For completely detailed request/response examples and headers, import the provided Postman collection.
