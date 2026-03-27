# Spends — Personal Expense Tracker

A lightweight, privacy-first personal expense tracker that runs entirely in the browser. No accounts, no servers, no internet required after opening the file.

Built for personal use by Archit.

---

## Features

- **Add Expenses** — log expenses with date, amount (₹), category, note, and payment mode
- **Payment Mode Tracking** — Cash, UPI, or Credit Card (with Rupay / Mastercard sub-selection)
- **Dashboard** — monthly total spend at a glance with the last 3 recent entries
- **Transaction History** — full list filterable by month and category, with delete support
- **Analysis Page**
  - Horizontal bar charts for spend by category and by payment mode
  - Toggle between monthly summary and weekly breakdown (Mon–Sun weeks)
  - Month-over-month comparison table showing absolute (₹) and percentage (%) change per category and payment mode
- **Export / Import** — back up all data as a `.json` file and restore it on any browser or device

---

## Categories

| Category | Icon |
|---|---|
| Aishwarya's Swiggy | 🍔 |
| Archit's Swiggy | 🛵 |
| Pet Related | 🐾 |
| Medical | 💊 |
| Archit's Groceries | 🛒 |
| Archit's Online Learning | 📚 |
| Archit's Supplements | 💪 |
| Archit's Phone Bill | 📱 |
| Donations | 🤝 |
| Misc. Purchases | 🛍️ |

---

## Getting Started

No installation or build step required.

1. Clone or download this repository
2. Open `index.html` in any modern browser
3. Start logging expenses

```bash
git clone https://github.com/architkannan/spends-tracker.git
cd spends-tracker
# Open index.html in your browser
```

---

## Data & Privacy

All data is stored in your browser's `localStorage`. Nothing is sent to any server.

### When is data safe?
- Browser refresh, tab close, or system restart — **data is preserved**

### When is data lost?
- Clearing browser data / site data
- Using Incognito / Private mode (wiped on window close)
- Uninstalling the browser
- Switching to a different browser or device

**Recommendation:** Use the Export feature regularly to keep a `.json` backup. To move data to another browser or device, export and then import.

---

## Data Schema

Each expense is stored as a JSON object:

```json
{
  "id":          "uuid-v4",
  "date":        "YYYY-MM-DD",
  "amount":      450,
  "category":    "Archit's Swiggy",
  "note":        "Biryani",
  "paymentMode": "Credit Card",
  "cardType":    "Mastercard"
}
```

- `cardType` is `null` when `paymentMode` is not `"Credit Card"`
- All records are stored as a JSON array under the localStorage key `expense_tracker_data`

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Vanilla HTML / CSS / JavaScript |
| Storage | Browser `localStorage` |
| Charts | Pure CSS horizontal bars |
| Build | None — open `index.html` directly |

---

## Project Structure

```
spends-tracker/
├── index.html      # App shell and navigation
├── style.css       # All styles (dark theme)
├── app.js          # All app logic (routing, data, pages)
└── README.md
```
