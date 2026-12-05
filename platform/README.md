# Kiku Smart Keychain — Full-Stack Platform

## Folder Structure

```text
platform/
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   └── Device.js
│   └── routes/
│       ├── auth.js
│       └── devices.js
└── frontend/
    ├── package.json
    ├── next.config.mjs
    ├── postcss.config.js
    ├── tailwind.config.js
    └── src/
        ├── lib/
        │   └── api.js
        ├── components/
        │   └── BleControlPanel.jsx
        └── app/
            ├── globals.css
            ├── layout.js
            ├── page.js          # Public Landing Page
            ├── login/page.js
            ├── register/page.js
            └── dashboard/page.js # Protected Dashboard
```

## How to Run Backend & Frontend Together

### 1. Start MongoDB
Make sure MongoDB is running locally (`mongod`) or use a MongoDB Atlas connection string.

### 2. Run the Express Backend (Port 5000)
```bash
cd platform/backend
cp .env.example .env
# Edit .env and set MONGO_URI and a strong JWT_SECRET
npm install
npm run dev
```

### 3. Run the Next.js Frontend (Port 3000)
Open a second terminal:
```bash
cd platform/frontend
npm install
npm run dev
```

Open `http://localhost:3000` in **Chrome** or **Edge** (required for Web Bluetooth).
- Register an account at `/register`, add a keychain in the Device Manager, and use the Web Bluetooth Control Panel (or toggle **Simulation** mode if testing without ESP32 hardware).
- Any changes to expression, brightness, or Always-On Display automatically sync to MongoDB via `PUT /api/devices/:id/settings`.
