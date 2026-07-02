# Maratha Dhaba — Business Management System

A full-featured business management app built for Maratha Dhaba, Kanhan, Nagpur.

## Features

- **Dashboard** — Live revenue, profit/loss, 7-day chart, low-stock alerts, day's orders
- **Sales / POS** — Log every order from the full menu (all items pre-loaded with half/full prices)
- **Day Closer** — End-of-day cash reconciliation with cash-in-hand vs collected comparison
- **Inventory** — Track 16 ingredients, reorder alerts, stock value, export to Excel
- **Expenses** — Log by category, monthly breakdown, quick-add panel
- **Daily Payments** — Cash vs online (UPI/GPay/card) split by day
- **Supplier Ledger** — Track meat/veg suppliers, outstanding dues, record orders and payments
- **Payroll** — Staff management, salary advances, one-tap full payment, export payslips
- **P&L Reports** — Monthly profit & loss, 6-month trend, top items, export full Excel report
- **Data & Cleanup** — Archive old months to Excel, purge from Firebase, full backup, factory reset

## Firebase Setup

The app uses:
- Firebase Realtime Database: `https://maratha-39745-default-rtdb.asia-southeast1.firebasedatabase.app`
- All data stored under `maratha/` path

## Local Development

```bash
npm install
npm run dev
```

## Deploy to Firebase Hosting

```bash
npm install -g firebase-tools
firebase login
npm run build
firebase deploy
```

## Deploy to Vercel

```bash
npm install -g vercel
vercel --prod
```

Or connect your GitHub repo to Vercel — it auto-detects Vite and deploys on every push.

## Project Structure

```
src/
  data/
    menu.js           — Full Maratha Dhaba menu + inventory defaults
  utils/
    firebase.js       — Firebase config & exports
    helpers.js        — Formatting, date helpers, Excel utilities
  components/
    UI.jsx            — Shared components (Modal, Badge, KPI, etc.)
  pages/
    Dashboard.jsx     — Main dashboard
    POS.jsx           — Sales recording
    Inventory.jsx     — Stock management
    Finance.jsx       — Expenses, Payments, Suppliers
    Payroll.jsx       — Staff & salary management
    Reports.jsx       — P&L reports
    DayAndCleanup.jsx — Day closer + data management
  AppContext.jsx      — Global state (Firebase real-time listener)
  App.jsx             — Shell, sidebar, routing
  index.css           — Design system (earthy dark theme)
```

## Menu Items Included

All items from the original Maratha Dhaba menu card:
- Non-veg curries (Chicken Boiler, Desi, Mutton, Fish, etc.)
- Non-veg plates (Mutton, Chicken, Pakoda, Egg varieties)
- Special non-veg (Chicken/Mutton Curry, Masala, Egg varieties)
- Handi specials (Chicken Handi, Anda Handi)
- Snacks (Papad, Paneer Pakoda, Paneer Fry, Lapeta)
- Roti (Tawa, Kadak, Butter)
- Veg special (Dal Fry/Tadka, Paneer Masala, Kolhapuri, Kadhai, Sev Bhaji)
- Rice (Plain, Jeera, Garlic, Fried, Masala, Paneer)

## Default Inventory Items

Chicken, Mutton, Fish, Eggs, Paneer, Oil, Rice, Wheat Flour, Onion, Tomato,
Spice Mix, Butter, LPG Cylinder, Charcoal, Coriander, Ginger-Garlic Paste

## Contact

Maratha Dhaba — Ajni Gaoda Road, Aajni, ta. Kamti, Nagpur, Maharashtra
Phone: 7709420998 / 8999709991
