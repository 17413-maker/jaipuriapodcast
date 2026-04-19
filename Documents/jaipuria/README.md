# 🦁 Jaipuria Podcast — The Student Voice Portal
### Complete Anonymous Complaint & Grievance System — Production Ready

---

## ⚡ Quick Start (3 commands)

```bash
cd jaipuria
npm install
npm run dev
```

> Open: **http://localhost:5173**
> Admin: **http://localhost:5173/admin/login**

---

## 🔥 Firebase Setup (Required for real data)

### Step 1 — Create Firebase Project
1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Click **Add Project** → Name it `jaipuria-podcast`
3. Disable Google Analytics (optional) → **Create Project**

### Step 2 — Enable Firestore
1. In Firebase Console → **Build → Firestore Database**
2. Click **Create database** → **Start in production mode** → Choose region: `asia-south1` (Mumbai)
3. Click **Done**

### Step 3 — Enable Storage
1. **Build → Storage** → **Get Started** → Production mode → `asia-south1`

### Step 4 — Enable Authentication (for admin login)
1. **Build → Authentication** → **Get Started**
2. Enable **Email/Password** provider
3. Go to **Users** tab → **Add user** for each admin:
   - `principal@jaipuria.edu.in` / `Jaipuria@2024!`
   - `grievance@jaipuria.edu.in` / `Committee@2024`
   - `counselor@jaipuria.edu.in` / `Counselor@2024`
   - `itadmin@jaipuria.edu.in` / `ITAdmin@2024`

### Step 5 — Get Config Keys
1. **Project Settings** (gear icon) → **Your apps** → Click **</>** (Web)
2. Register app → Copy the `firebaseConfig` object
3. Create `.env` file in project root:

```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=jaipuria-podcast.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=jaipuria-podcast
VITE_FIREBASE_STORAGE_BUCKET=jaipuria-podcast.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123

VITE_RECAPTCHA_SITE_KEY=6Lc...your_key
```

### Step 6 — Deploy Firestore Rules
```bash
npm install -g firebase-tools
firebase login
firebase init firestore  # Select your project
firebase deploy --only firestore:rules
```

---

## 🔐 Google reCAPTCHA v3 Setup

1. Go to [google.com/recaptcha/admin](https://www.google.com/recaptcha/admin)
2. **+** Create → Label: `Jaipuria Podcast` → Type: **reCAPTCHA v3**
3. Add your domain (e.g. `jaipuria-podcast.vercel.app` and `localhost`)
4. Copy **Site Key** → add to `.env` as `VITE_RECAPTCHA_SITE_KEY`
5. In `index.html`, replace `YOUR_RECAPTCHA_SITE_KEY` with your site key

---

## 🚀 Deploy to Vercel (Free)

```bash
npm run build          # Creates /dist folder
npx vercel             # Follow prompts
# OR push to GitHub and connect to vercel.com
```

Add environment variables in Vercel dashboard → Project Settings → Environment Variables.

---

## 📁 File Structure

```
jaipuria/
├── src/
│   ├── App.jsx                          ← All routes
│   ├── main.jsx                         ← Entry point
│   ├── styles/globals.css               ← Navy/Gold/Blue palette
│   ├── data/
│   │   └── constants.js                 ← Categories, severities, school info
│   ├── context/
│   │   ├── DeviceContext.jsx            ← Mobile/tablet/desktop detection
│   │   ├── ThemeContext.jsx             ← Dark/light mode
│   │   ├── LangContext.jsx              ← English/Hindi i18n (80+ strings)
│   │   └── AuthContext.jsx             ← Firebase Auth
│   ├── utils/
│   │   ├── firebase.js                  ← Firebase init
│   │   ├── firestoreService.js          ← All DB operations
│   │   └── security.js                  ← Rate limit, duplicate, spam, reCAPTCHA
│   ├── hooks/
│   │   └── useWindowSize.js
│   ├── components/
│   │   ├── ui/
│   │   │   ├── index.jsx                ← Shared UI components
│   │   │   └── Logo.jsx                 ← Jaipuria SVG logo
│   │   └── shared/
│   │       ├── Navbar.jsx               ← Responsive nav
│   │       ├── Footer.jsx               ← Navy footer
│   │       └── ProtectedRoute.jsx
│   └── pages/
│       ├── student/
│       │   ├── HomePage.jsx             ← Hero, steps, trust, CTA
│       │   ├── SubmitPage.jsx           ← Full form with all security checks
│       │   ├── StudentPages.jsx         ← Success page + Status/chat page
│       │   └── PollsAndGuidelines.jsx   ← Polls + Guidelines
│       └── admin/
│           ├── AdminLoginPage.jsx        ← Dark login with demo accounts
│           ├── AdminLayout.jsx           ← Sidebar + real-time updates
│           └── AdminPages.jsx           ← Dashboard, List, Detail, Analytics,
│                                          Moderation, Users, Audit Log
├── firestore.rules                       ← Security rules for Firestore
├── .env.example                          ← Environment variables template
├── index.html                            ← reCAPTCHA loaded here
├── vite.config.js
├── tailwind.config.js                    ← Navy + Gold + Blue palette
└── package.json
```

---

## 🔒 Security Features Built In

| Feature | How It Works |
|---------|-------------|
| **reCAPTCHA v3** | Google invisible check on every submit |
| **Rate Limiting** | Max 3 complaints/device/day via Firestore |
| **20-min Cooldown** | Timer shown before next submission allowed |
| **Duplicate Detector** | Cosine similarity check vs last 48hrs complaints |
| **AI Spam Filter** | Claude API checks for gibberish/abuse before saving |
| **Input Sanitization** | DOMPurify strips all HTML/scripts/injection |
| **100–2000 char limit** | Quality control on description length |
| **Firestore rules** | Database-level security — no rule = no access |
| **Firebase Auth** | Real email/password auth for all admin users |
| **Audit log** | Every admin action permanently recorded |

---

## 📱 Device Adaptive UI

| Device | Behavior |
|--------|---------|
| **Mobile** (< 640px) | Compact navbar, full-width buttons, touch-optimized forms, bottom-friendly spacing |
| **Tablet** (640-1024px) | Slide-in admin sidebar, 2-column grids |
| **Desktop** (> 1024px) | Persistent sidebar, multi-column layouts, hover effects |

---

## 🎨 Color Palette (from your logo)

| Color | Hex | Used For |
|-------|-----|----------|
| Deep Navy | `#0f2d6b` | Shield, sidebar, primary text |
| Royal Blue | `#1563ea` | Microphone, buttons, links |
| Jaipuria Gold | `#f5a623` | Accents, CTA buttons, highlights |
| White | `#ffffff` | Backgrounds, text on dark |

---

## 🔧 Customization

### Change school name/contact
Edit `src/data/constants.js` → `SCHOOL` object

### Add new complaint category
```js
// In src/data/constants.js
{ id: 'newcat', en: 'Your Category', hi: 'आपकी श्रेणी', icon: '🆕', urgent: false }
```

### Change admin passwords
1. Update `ADMIN_USERS` in `src/data/constants.js`
2. Update the same passwords in Firebase Authentication console

### Add your reCAPTCHA key
Replace `YOUR_RECAPTCHA_SITE_KEY` in `index.html` and add to `.env`

---

## 🧪 Testing Checklist

- [ ] Submit complaint → get JP-XXXX code → check status with it
- [ ] Submit 4 times → blocked on 4th (daily limit)
- [ ] Submit → wait < 20min → submit again → cooldown timer shown
- [ ] Submit identical description twice → duplicate warning shown
- [ ] Submit random keyboard mashing → AI spam filter blocks it
- [ ] Admin login → see real-time complaint updates
- [ ] Admin reply → visible on student status page
- [ ] Toggle Hindi → entire app switches language
- [ ] Test on mobile screen → layout adapts correctly

---

*Built with 🦁 for Jaipuria students — The Student Voice Portal*
