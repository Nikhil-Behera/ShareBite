# ShareBite 🍱
## Share Extra, Feed Someone

A community food-sharing platform built with the MERN stack.

---

## Quick Start

### 1. Install Server Dependencies
```bash
cd server
npm install
```

### 2. Configure Environment
The `.env` file is already included in `server/`. Update it with your MongoDB URI:
```
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/sharebite
JWT_SECRET=your_own_secret_key
```

### 3. Install Client Dependencies
```bash
cd ../client
npm install
```

### 4. Run the App (two terminals)

**Terminal 1 — Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Project Structure

```
ShareBite/
├── server/
│   ├── config/        ← MongoDB connection
│   ├── controllers/   ← Business logic
│   ├── middleware/    ← Auth, error handling
│   ├── models/        ← Mongoose schemas
│   ├── routes/        ← API endpoints
│   └── server.js      ← Entry point
│
└── client/
    └── src/
        ├── components/ ← Reusable UI components
        ├── context/    ← Auth context
        ├── layouts/    ← Page layouts
        ├── pages/      ← All page components
        └── services/   ← Axios API calls
```

## API Endpoints

| Method | Route | Access |
|--------|-------|--------|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/auth/me | Private |
| PUT | /api/auth/profile | Private |
| GET | /api/food | Public |
| GET | /api/food/:id | Public |
| GET | /api/food/donor/my-posts | Donor |
| POST | /api/food | Donor |
| PUT | /api/food/:id | Donor |
| DELETE | /api/food/:id | Donor |
| POST | /api/requests | Receiver |
| GET | /api/requests/my-requests | Receiver |
| GET | /api/requests/food/:foodId | Donor |
| PUT | /api/requests/:id/status | Donor |

## Color Palette

| Name | Hex |
|------|-----|
| Primary | `#51E2F5` |
| Secondary | `#9DF9EF` |
| Background | `#EDF7F6` |
| Accent | `#FFA8B6` |
| Muted | `#A28089` |

---

*Built with ❤️ — ShareBite, 2025*
