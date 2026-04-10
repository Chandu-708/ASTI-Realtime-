# ASTI Complaint Management System

## 📁 All Files (keep in ONE folder)

```
ASTI-Website/
├── ASTI-ForgotPW.html      ← Main website (open this)
├── ASTI-ForgotPW.css       ← Styles (auto-linked by HTML)
├── ASTI-ForgotPW.js        ← Main app logic (auto-linked by HTML)
├── backend-connector.js    ← Backend hook (auto-linked by HTML)
├── server.js               ← Node.js email backend
├── package.json            ← Dependencies
└── README.md               ← This file
```

**Important:** Keep ALL files in the SAME folder. The HTML automatically loads CSS, JS, and backend-connector.

---

## 🖥️ Option 1: Just Open in Browser (No Server)

1. Extract the zip
2. Double-click `ASTI-ForgotPW.html`
3. Website works! (EmailJS handles emails — you set that up yourself)

---

## 🚀 Option 2: Run with Backend Server (Emails to Gmail)

### Step 1: Install Node.js
Download from https://nodejs.org

### Step 2: Open terminal in this folder
```bash
npm install
```

### Step 3: Set Gmail App Password
1. Go to https://myaccount.google.com/security
2. Enable **2-Step Verification**
3. Go to https://myaccount.google.com/apppasswords
4. Generate App Password for "Mail"
5. Open `server.js`, replace `YOUR_APP_PASSWORD_HERE` with the 16-char password

### Step 4: Start
```bash
npm start
```
Open http://localhost:3000/ASTI-ForgotPW.html

---

## ✅ How It Works

- `ASTI-ForgotPW.html` loads → `ASTI-ForgotPW.css` (styles) + `ASTI-ForgotPW.js` (app logic) + `backend-connector.js` (email hook)
- When a complaint is submitted → `backend-connector.js` sends data to `server.js` → email sent to `onemanshow710@gmail.com`
- If no server running, the backend connector silently skips (no errors)
- Your EmailJS setup works independently either way
