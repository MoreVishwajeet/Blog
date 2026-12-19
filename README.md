# Blogify

Blogify is a full-stack blogging web application built with **React (Vite)** on the frontend and **Node.js, Express, and MongoDB** on the backend. It uses a separated `frontend/` and `backend/` architecture supporting user authentication, image uploads via Cloudinary, blog publishing, and commenting.

---

## Table of Contents

- [Features and Functionality](#features-and-functionality)
- [Technologies Used](#technologies-used)
- [Application Architecture](#application-architecture)
- [Project Structure](#project-structure)
- [Data Models](#data-models)
- [API Endpoints](#api-endpoints)
- [Frontend Routes](#frontend-routes)
- [Setup and Installation](#setup-and-installation)
- [Running the Application](#running-the-application)
- [Screenshots / Demonstration](#screenshots--demonstration)
- [AI Development Experience (Code0)](#ai-development-experience-code0)
- [Future Improvements & Notes](#future-improvements--notes)

---

## Features and Functionality

- **User Authentication (JWT + Cookies)**
  - Register a new account with full name, email, and password.
  - Passwords are salted with random bytes and hashed using HMAC-SHA256 (`crypto.createHmac`) in a Mongoose pre-save hook before storage.
  - Sign in validates credentials and issues a JWT stored in a `token` cookie.
  - Current user state is restored on page load via `GET /api/user/me` and managed globally with React Context (`AuthContext`).
  - Logout clears the authentication cookie and returns the user to the homepage.

- **Blog Management & Display**
  - Browse all published blogs in a responsive card grid on the homepage.
  - Authenticated users can create new blog posts with a title, body, and cover image upload.
  - Cover images are uploaded directly to **Cloudinary** via `multer` and `multer-storage-cloudinary` (`jpg`, `png`, `jpeg`, `webp`).
  - Dedicated blog detail page displays the full post (preserving whitespace/formatting), cover image, and author name/avatar.

- **Comments**
  - Displays all comments and total comment count for each blog post.
  - Authenticated users can submit new comments, which are populated with the commenter's profile and immediately appended to the list.

- **Navigation & Error Feedback**
  - Dynamic Bootstrap navbar adapts to authentication state (shows **Create Account** / **Signin** when signed out; **Add Blog** and user dropdown with **Logout** when signed in).
  - API and validation errors are surfaced via Bootstrap alert banners in the layout.

---

## Technologies Used

### Backend
| Technology | Purpose |
| --- | --- |
| Node.js (`>=26.0.0`) | Runtime environment |
| Express (`^5.2.1`) | REST API & static file server |
| MongoDB & Mongoose (`^9.10.4`) | NoSQL database & ODM |
| `jsonwebtoken` (`^9.0.3`) | JWT token generation and verification |
| `cookie-parser` (`^1.4.7`) | Cookie parsing for auth tokens |
| `dotenv` (`^18.0.10`) | Environment variable loading |
| `multer` (`^2.4.0`) | Multipart form-data file upload handling |
| `cloudinary` (`^1.41.3`) & `multer-storage-cloudinary` (`^4.0.0`) | Cloud image storage for blog cover images |
| `nodemon` (`^3.1.14`) | Dev server auto-reload |

### Frontend
| Technology | Purpose |
| --- | --- |
| React (`^19.3.1`) & React DOM (`^19.3.1`) | Component-based UI library |
| React Router DOM (`^7.18.8`) | Client-side routing |
| Vite (`^8.4.3`) | Build tool and dev server with API proxy |
| `@vitejs/plugin-react` (`^6.3.1`) & `babel-plugin-react-compiler` (`^1.0.0`) | React fast refresh & compiler integration |
| Bootstrap `5.3.0-alpha1` (CDN) | Styling, navbar, cards, forms, and alerts |
| `oxlint` (`^1.97.0`) | Fast JavaScript/JSX linter |

---

## Application Architecture

Blogify separates client and server code into `frontend/` and `backend/` directories. In **development**, Vite runs on port `5173` and proxies `/api`, `/images`, and `/uploads` requests to Express on port `8000`. In **production**, Express serves both the REST API and the compiled React bundle from `frontend/dist`.

```mermaid
flowchart LR
    Browser["Browser (React + Bootstrap)"]
    Vite["Vite Dev Server (:5173)\nProxy: /api, /images, /uploads"]
    Express["Express Server (:8000)\nRoutes + Auth Middleware + Static Files"]
    Mongo["MongoDB\n(users, blogs, comments)"]
    Cloudinary["Cloudinary\n(Cover Image Storage)"]

    Browser -- "Dev" --> Vite
    Vite --> Express
    Browser -- "Prod (serves frontend/dist)" --> Express
    Express --> Mongo
    Express --> Cloudinary
```

### Project Structure

```text
Blog/
├── backend/
│   ├── app.js                    # Express entry point, middleware, routes & SPA fallback
│   ├── package.json              # Backend dependencies and scripts
│   ├── .env                      # Environment variables (not for public commits)
│   ├── config/
│   │   └── cloudinary.js         # Cloudinary SDK & Multer storage config
│   ├── middlewares/
│   │   └── authentication.js     # Reads & validates JWT token cookie
│   ├── models/
│   │   ├── user.js               # User schema, password hashing & auth helper
│   │   ├── blog.js               # Blog post schema
│   │   └── comment.js            # Comment schema
│   ├── routes/
│   │   ├── user.js               # /api/user/* routes
│   │   └── blog.js               # /api/blog/* routes
│   ├── services/
│   │   └── authentication.js     # createTokenForUser & validateToken helpers
│   └── public/
│       ├── images/default.png    # Default user profile avatar
│       └── uploads/              # Static uploaded assets
└── frontend/
    ├── index.html                # Entry HTML with Bootstrap 5.3 CDN links
    ├── package.json              # Frontend dependencies and scripts
    ├── vite.config.js            # Vite config & backend dev proxy
    └── src/
        ├── App.jsx               # Route definitions wrapped in AuthProvider
        ├── main.jsx              # React root mount
        ├── index.css / App.css   # Preformatted blog/comment text styles
        ├── assets/
        │   └── blogify-icon.svg  # App favicon
        ├── components/
        │   └── Navbar.jsx        # Responsive navigation bar & error banner
        ├── context/
        │   └── AuthContext.jsx   # Global auth state (/api/user/me)
        └── pages/
            ├── HomePage.jsx      # Blog card grid
            ├── BlogPage.jsx      # Blog post view & comments
            ├── AddBlogPage.jsx   # Create blog post form (multipart upload)
            ├── SigninPage.jsx    # User login form
            └── SignupPage.jsx    # User registration form
```

### Data Models

- **User** (`backend/models/user.js`): `fullName`, `email` (unique), `salt`, `password` (HMAC-SHA256 hashed), `profileImageURL` (defaults to `/images/default.png`), `role` (`USER` | `ADMIN`), timestamps.
- **Blog** (`backend/models/blog.js`): `title`, `body`, `coverImageURL`, `createdBy` (`ObjectId` → `user`), timestamps.
- **Comment** (`backend/models/comment.js`): `content`, `blogId` (`ObjectId` → `blog`), `createdBy` (`ObjectId` → `user`), timestamps.

### API Endpoints

| Method | Endpoint | Auth Required | Description |
| --- | --- | --- | --- |
| `GET` | `/api/user/me` | No | Returns currently authenticated user or `null` |
| `POST` | `/api/user/signup` | No | Creates a new user account |
| `POST` | `/api/user/signin` | No | Authenticates user and sets `token` cookie |
| `POST` | `/api/user/logout` | No | Clears `token` cookie |
| `GET` | `/api/user/logout` | No | Clears `token` cookie |
| `GET` | `/api/blog` | No | Lists all blogs |
| `GET` | `/api/blog/:id` | No | Returns a single blog and its populated comments |
| `POST` | `/api/blog` | Yes | Creates a new blog post (`coverImage` multipart upload) |
| `POST` | `/api/blog/comment/:blogId` | Yes | Adds a comment to a blog post |

### Frontend Routes

| Route          | Component    | Description                                 |
| ---            | ---          | ---                                         |
| `/`            | `HomePage`   | Displays all blog posts in a card grid      |
| `/user/signup` | `SignupPage` | Registration form                           |
| `/user/signin` | `SigninPage` | Sign-in form                                |
| `/blog/add-new`| `AddBlogPage`| Form to publish a new blog with cover image |
| `/blog/:id`    | `BlogPage`   | Full blog view and comment thread           |

---

## Setup and Installation

### Prerequisites

- **Node.js** `>= 26.0.0` and **npm**
- **MongoDB** running locally (e.g. `mongodb://127.0.0.1:27017/blogify`) or a MongoDB Atlas URI
- **Cloudinary** account for cover image uploads

### 1. Clone the repository

```bash
git clone https://github.com/MoreVishwajeet/Blog.git
cd Blog
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Install frontend dependencies

```bash
cd ../frontend
npm install
```

### 4. Configure environment variables

Create `backend/.env` with your MongoDB and Cloudinary credentials:

```env
MONGO_URL=mongodb://127.0.0.1:27017/blogify
PORT=8000

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

> **Security Note:** Never commit your `.env` file or real API keys/secrets to a public repository.

---

## Running the Application

### Option 1: Development Mode (Separate Servers)

Run the backend and frontend in two terminals so you get auto-reload and Vite HMR:

**Terminal 1 — Backend (`http://localhost:8000`)**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend (`http://localhost:5173`)**
```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser. Requests to `/api`, `/images`, and `/uploads` are automatically proxied to `http://localhost:8000`.

### Option 2: Production / Single-Server Mode

Build the React frontend and serve everything through Express:

```bash
cd backend
npm run build   # Builds ../frontend into ../frontend/dist
npm start       # Starts Express on http://localhost:8000
```

Open `http://localhost:8000` in your browser.

### Additional Scripts

- **Lint frontend:** `cd frontend && npm run lint`
- **Preview frontend build:** `cd frontend && npm run preview`

---

## Screenshots / Demonstration

> *Add screenshots captured from your running app into a `docs/screenshots/` folder and update the paths below.*

| Screen | Preview |
| --- | --- |
| **Homepage (Blog Grid)** | `![Homepage](docs/screenshots/homepage.png)` |
| **Sign Up / Sign In** | `![Signin](docs/screenshots/signin.png)` |
| **Add New Blog** | `![Add Blog](docs/screenshots/add-blog.png)` |
| **Blog Detail & Comments** | `![Blog Detail](docs/screenshots/blog-detail.png)` |

### Quick Demo Flow

1. Visit **Create Account** (`/user/signup`) and register a new user.
2. Sign in at **Signin** (`/user/signin`); the navbar updates to show **Add Blog** and your name dropdown.
3. Click **Add Blog** (`/blog/add-new`), upload a cover image, enter a title and body, and submit.
4. You are redirected to the new blog post (`/blog/:id`), where you can view the post and add comments.
5. Return to **Home** (`/`) to see your post displayed in the blog card grid.

---

## AI Development Experience (Code0)

*Note: Summarize your own experience with Code0 here and adjust any details below to match how you used it.*

While separating the application into distinct `frontend/` and `backend/` folders and getting everything running cleanly, AI assistance (Code0) helped speed up debugging, configuration alignment, and verification without altering the simplicity or structure of the original codebase.

### Specific Tasks Completed with AI Assistance

1. **Diagnosing & Fixing Separated Project Structure** — Identified misplaced configuration (`.env` sitting at the project root instead of `backend/.env`), created the missing `backend/package.json` matching the installed dependencies, and updated scripts for the `../frontend` path.
2. **Resolving Backend Static, Env & SPA Fallback Paths** — Updated `backend/app.js` to load `.env` from `backend/`, serve static files from `backend/public`, and serve the compiled React app from `../frontend/dist` instead of `client/dist`.
3. **Configuring Vite Dev Proxy for API & Asset Routing** — Added `server.proxy` rules in `frontend/vite.config.js` to forward `/api`, `/images`, and `/uploads` requests from port `5173` to the Express backend on port `8000`.
4. **Debugging Authentication State Persistence** — Found and fixed a subtle bug in `frontend/src/context/AuthContext.jsx` where `res.json()` was called twice on the `/api/user/me` response stream, causing the app to throw and reset the logged-in user to `null`.
5. **Restoring UI Parity & Writing Documentation** — Restored Bootstrap 5.3 CSS/JS links in `frontend/index.html`, verified the production build and Express endpoints, and drafted this project README covering architecture, setup, and usage.

---

## Future Improvements & Notes

- Move the JWT secret in `backend/services/authentication.js` to an environment variable (`JWT_SECRET`).
- In `backend/models/user.js`, change `if (!user.isModified("password")) return next();` to `return;` since Mongoose 9 pre-save hooks run without a `next` callback parameter.
- Add a root `.gitignore` covering `node_modules/`, `.env`, and `frontend/dist/`.
- Add edit/delete functionality for blogs and comments, plus input validation and loading states in the UI.
