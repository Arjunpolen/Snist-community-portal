# Backend Setup Guide (SNIST Forum)

This file gives you a direct checklist to host your backend and connect it to Netlify.

Recommended stack:
- Backend: Render (Web Service)
- Database: MongoDB Atlas (free tier)
- Frontend: Netlify (already in this project)

---

## 1. Prerequisites

- GitHub repo already pushed
- MongoDB Atlas account
- Render account
- Netlify site connected to this repo

---

## 2. Prepare Server for Cloud MongoDB

In `server.js`, make sure MongoDB connection uses env var only:

```js
const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  throw new Error('MONGODB_URI is not set');
}

await mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000
});
```

If your `server.js` still has a hardcoded local Mongo URI, update it before deploy.

---

## 3. Create MongoDB Atlas Database

1. Create a new Atlas project.
2. Create a free cluster.
3. Go to `Database Access`:
   - Create DB user + password.
4. Go to `Network Access`:
   - Add IP `0.0.0.0/0` (open for now; tighten later).
5. Go to `Connect` -> `Drivers`:
   - Copy connection string.
   - Replace `<username>`, `<password>`, and DB name.

Save it as:
- `MONGODB_URI`

Example:
```bash
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/manasnis?retryWrites=true&w=majority
```

---

## 4. Create Render Backend Service

1. Render Dashboard -> `New` -> `Web Service`.
2. Connect your GitHub repo.
3. Configure:
   - Branch: `main`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Node version: `20` (recommended)
4. Add environment variables in Render:
   - `MONGODB_URI`
   - `FIREBASE_API_KEY`
   - `FIREBASE_AUTH_DOMAIN`
   - `FIREBASE_PROJECT_ID`
   - `FIREBASE_APP_ID`
   - `FIREBASE_MESSAGING_SENDER_ID`
   - `FIREBASE_STORAGE_BUCKET`
   - `GOOGLE_CLIENT_ID`
   - `EMAIL_USER` (optional; for placement email parsing)
   - `EMAIL_PASS` (optional)
   - `EMAIL_HOST` (optional)
   - `EMAIL_PORT` (optional)
5. Click Deploy.

After deploy, copy backend URL:
- Example: `https://snist-api.onrender.com`

---

## 5. Wire Netlify to Backend

Edit `netlify.toml`:

From:
```toml
to = "https://YOUR_BACKEND_DOMAIN/api/:splat"
```

To:
```toml
to = "https://snist-api.onrender.com/api/:splat"
```

Then commit and push this change.

---

## 6. Redeploy Frontend

1. Netlify -> trigger deploy (or push to main).
2. Wait for deployment complete.

---

## 7. Verification Checklist

After both deploys:

1. Open:
   - `https://<your-netlify-domain>/api/config/firebase`
   - Should return JSON (not 404).
2. Open website and test:
   - Page loads
   - Google login button behavior
   - Auth modals open
3. Optional backend direct checks:
   - `https://snist-api.onrender.com/api/config/firebase`
   - `https://snist-api.onrender.com/api/placements`

---

## 8. Common Issues and Fixes

### A) `502`/`404` for `/api/*` on Netlify
- Cause: wrong backend URL in `netlify.toml`.
- Fix: correct URL and redeploy Netlify.

### B) Mongo connection error on Render
- Cause: bad `MONGODB_URI` or Atlas IP access.
- Fix:
  - Recheck URI credentials,
  - Ensure `0.0.0.0/0` allowed in Atlas.

### C) Google login not working
- Cause: Firebase/Google OAuth domain mismatch.
- Fix:
  - Add your Netlify domain in Firebase authorized domains,
  - Check Firebase env vars in Render.

### D) Render service sleeping (free tier)
- Expected on free plan.
- First request may take time to wake service.

---

## 9. Security Notes (Important)

- Do not commit `.env`.
- Move to stricter Atlas IP rules after testing.
- Upgrade auth password handling to hashing (`bcrypt`) before production scale.

---

## 10. Minimal Deploy Flow (Quick Version)

1. Atlas cluster + `MONGODB_URI`
2. Render web service + env vars
3. Copy Render URL
4. Update `netlify.toml` API redirect
5. Push and redeploy
6. Verify `/api/config/firebase` from Netlify domain
