# Product Requirements Document
## Personal Expense Tracker — Web Application

**Version:** 1.0
**Date:** 2026-03-27
**Status:** Draft

---

## 1. Overview

A simple, single-page web application to track personal expenses. The app is designed for personal use by Archit, with no authentication or backend required. All data is stored locally in the browser with an option to export/import.

---

## 2. Goals

- Track day-to-day expenses in INR (₹)
- Categorize spending by predefined personal categories
- Track payment modes including card type
- Visualize spending patterns at a monthly and weekly level
- Compare spending month-over-month per category and payment mode

---

## 3. Out of Scope

- Income tracking
- Budget goals or limits
- Bank / UPI account syncing
- User authentication
- Multi-currency support
- Recurring transactions

---

## 4. Pages & Features

### 4.1 Dashboard

- Display total amount spent in the current month (₹)
- Show the last 3 expense entries as mini cards, each displaying:
  - Date
  - Category
  - Amount (₹)
  - Payment mode
- Quick access "Add Expense" button

---

### 4.2 Add Expense

A form to log a new expense with the following fields:

| Field | Type | Required | Notes |
|---|---|---|---|
| Date | Date picker | Yes | Defaults to today |
| Amount | Number input | Yes | In ₹, no decimals limit |
| Category | Dropdown | Yes | See Section 6 |
| Note | Text input | No | Short description |
| Payment Mode | Radio / Select | Yes | Cash, UPI, Credit Card |
| Card Type | Conditional Select | Conditional | Shown only if Credit Card is selected; options: Rupay, Mastercard |

---

### 4.3 Transactions

- Full list of all expense entries
- Filter by:
  - **Category** — single or multi-select from predefined list
  - **Month** — month/year picker
- Each row shows: Date, Category, Note, Payment Mode, Amount (₹)
- Ability to delete an entry

---

### 4.4 Analysis

#### 4.4.1 Time Range Controls
- **Month selector** — view data for any past or current month
- **View toggle** — switch between Monthly summary and Weekly breakdown (weeks defined as Mon–Sun)

#### 4.4.2 Category Spend Visualization
- Horizontal bar chart showing total spend per category for the selected month/week
- Bars are proportional to the highest-spend category

#### 4.4.3 Payment Mode Visualization
- Horizontal bar chart showing total spend by payment mode
- Credit card treated as two separate modes: Rupay and Mastercard
- Four modes total: Cash, UPI, Rupay, Mastercard

#### 4.4.4 Month-over-Month Comparison
- Table comparing current month vs previous month for each **category** and each **payment mode**
- Columns:
  - Category / Mode
  - Current Month (₹)
  - Previous Month (₹)
  - Change (₹ absolute, with +/- sign)
  - Change (% relative, with +/- sign)
- Positive change (increase in spend) highlighted in red, negative (decrease) in green

---

## 5. Data Model

Each expense entry is stored as a JSON object:

```json
{
  "id": "uuid-v4",
  "date": "2026-03-27",
  "amount": 450,
  "category": "Archit's Swiggy",
  "note": "Biryani",
  "paymentMode": "Credit Card",
  "cardType": "Mastercard"
}
```

- `cardType` is `null` when `paymentMode` is not "Credit Card"
- All entries stored as an array in `localStorage`

---

## 6. Categories (Fixed List)

1. Aishwarya's Swiggy
2. Archit's Swiggy
3. Pet Related
4. Medical
5. Archit's Groceries
6. Archit's Online Learning
7. Archit's Supplements
8. Archit's Phone Bill
9. Donations
10. Misc. Purchases

---

## 7. Payment Modes

| Mode | Sub-type Required |
|---|---|
| Cash | No |
| UPI | No |
| Credit Card | Yes — Rupay or Mastercard |

---

## 8. Data Persistence

- **Primary storage:** Browser `localStorage`
- **Export:** Download all data as a `.json` file
- **Import:** Upload a previously exported `.json` file to restore data

### Data Safety Disclaimer

`localStorage` is persistent storage — data **survives** the following:

- Browser refresh or tab close
- Closing and reopening the browser
- System restart

Data will be **permanently lost** in the following situations:

- **Clearing browser data** — using "Clear browsing data", "Clear site data", or similar options in browser settings
- **Clearing cookies and site data** — some browser privacy tools clear localStorage alongside cookies
- **Using Incognito / Private mode** — localStorage is wiped when the private window is closed
- **Uninstalling the browser** — all locally stored data is removed with the browser
- **Switching to a different browser or device** — localStorage is not shared across browsers or machines

> **Recommendation:** Use the Export feature regularly to save a backup `.json` file. To move data to a new browser or device, export from the old browser and import on the new one.

---

## 9. Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Framework | React + Vite | Fast setup, component-based UI |
| Styling | Plain CSS | No dependencies, full control |
| Charts | CSS-based bars | No library needed for horizontal bars |
| Storage | localStorage | No backend required |
| Build | Vite | Lightweight dev + build tooling |

---

## 10. Non-Functional Requirements

- Runs entirely in the browser — no server, no internet required after initial load
- Mobile-friendly layout (responsive)
- No third-party analytics or tracking

---

*End of Document*
