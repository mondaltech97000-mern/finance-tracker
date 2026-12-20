# 💰 Finance Tracker

A modern, responsive and professional **Personal Finance Tracker** built with Next.js. Manage your income, budgets, expenses and savings goals in one place, with interactive charts, smooth animations and a clean light/dark interface.

🌐 **Live Demo:** [finance-tracker-sooty-tau-37.vercel.app](https://finance-tracker-sooty-tau-37.vercel.app/)

---

## 📸 Screenshots

### 1. Landing Page

![Landing Page](public/Screenshot%202026-12-20%20131335.png)

### 2. Dashboard

![Dashboard](public/Screenshot%202026-12-20%20131504.png)

### 3. Budgets

![Budgets](public/Screenshot%202026-12-20%20131539.png)

### 4. Expenses

![Expenses](public/Screenshot%202026-12-20%20131601.png)

### 5. Income

![Income](public/Screenshot%202026-12-20%20131627.png)

---

## 🚀 Features

### 🔐 User Authentication
- Secure sign-up and sign-in using Clerk.
- Protected dashboard routes.
- Profile management with account and security options.

### 📊 Dashboard
- Overview of Total Income, Total Budget, Total Spent and Remaining Budget.
- Animated summary cards with counting numbers.
- Weekly income vs. expense chart with hover tooltips.
- Budget category summary with spending distribution.
- Category analysis with expense history per budget.
- Recent transactions.
- Savings goals with progress indicators (create, edit and delete).
- Month-by-month navigation.

### 💳 Budget Management
- Create, edit and delete budgets with a custom emoji icon.
- Monthly budget filtering by month and year.
- Duplicate budget prevention within the same month.
- Budget-wise expense tracking.
- Progress bars that change colour as a budget fills up (green, amber, red).
- Monthly income allocation overview and remaining income calculation.
- Previous-month spending comparison.

### 💸 Expense Management
- Add, edit and delete expenses.
- Expenses grouped by name with expandable transaction details.
- View expenses by individual budget.
- Search expenses by name or budget.
- Daily and weekly spending charts.
- Instant UI updates without manually refreshing the page.

### 💰 Income Management
- Add, edit and delete income records.
- Total income and current-month income summaries.
- Full income history.

### ⚙️ Settings and Personalization
- Light, dark and system themes with live previews.
- Currency settings with multiple display formats.
- Notification preferences (budget alerts, over-budget warnings, savings milestones, summaries and reminders).
- Profile management through Clerk.

> **Note:** Currency settings change the displayed currency format only. They do not perform live exchange-rate conversion of stored amounts.
>
> **Note:** Notification preferences are currently saved in the browser for the signed-in user. Delivering the alerts themselves is planned for a future update.

### ✨ User Experience
- Premium design with smooth Framer Motion animations and hover effects.
- Quick-add button and a **Ctrl / ⌘ + K** command palette to jump to any page or action.
- Loading skeletons while pages fetch data.
- Scroll progress bar and animated landing page.
- Fully responsive layout with a mobile navigation drawer.
- Toast notifications for every action.
- Respects the "reduce motion" accessibility setting.

---

## 🎨 Design

The interface uses a simple three-colour palette:

| Colour | Hex | Used for |
|---|---|---|
| Navy | `#0F172A` | Sidebar, headings, dark surfaces |
| Emerald | `#10B981` | Buttons, income, positive values |
| Soft White | `#F8FAFC` | Page background |

Red (`#EF4444`) is used only for expenses and warnings, so the colours always carry meaning.

---

## 🛠️ Technologies Used

| Category | Technologies |
|---|---|
| Frontend | Next.js (App Router), React, JavaScript |
| Styling | Tailwind CSS v4, shadcn/ui |
| Animation | Framer Motion |
| Authentication | Clerk |
| Database | PostgreSQL (Neon) |
| ORM | Drizzle ORM |
| Charts | Recharts |
| Theming | next-themes |
| Icons | Lucide React |
| Notifications | Sonner |
| UI Components | Base UI, shadcn/ui, emoji-picker-react |
| Deployment | Vercel |

---

## 📂 Project Structure

```text
finance-tracker/
├── app/
│   ├── (auth)/                  # Sign-in and sign-up pages
│   ├── (routes)/
│   │   └── dashboard/
│   │       ├── _components/     # Sidebar, header, charts, quick actions
│   │       ├── budgets/
│   │       ├── expenses/
│   │       ├── income/
│   │       ├── profile/
│   │       └── settings/
│   ├── _components/             # Landing page (header, hero, features, footer)
│   ├── api/
│   ├── globals.css
│   └── layout.js
├── components/
│   └── ui/
├── drizzle/
├── lib/
├── public/
├── utils/
├── drizzle.config.js
├── package.json
└── README.md
```

---

## ⚙️ Getting Started

Follow these steps to run the project locally.

### 1. Clone the repository

```bash
git clone https://github.com/mondaltech97000-mern/finance-tracker.git
```

### 2. Open the project folder

```bash
cd finance-tracker
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file in the root directory and add your own credentials:

```env
DATABASE_URL=your_neon_postgresql_connection_string

NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key

CLERK_SECRET_KEY=your_clerk_secret_key
```

Make sure to configure your Clerk application and Neon PostgreSQL database.

**Important:** Never upload `.env.local`, database passwords or secret keys to GitHub.

### 5. Set up the database

```bash
npm run db:push
```

### 6. Run the development server

```bash
npm run dev
```

Open your browser and visit [http://localhost:3000](http://localhost:3000).

### Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production build |
| `npm run db:push` | Push the schema to the database |
| `npm run db:studio` | Open Drizzle Studio to browse your data |

---

## 🗄️ Database

This project uses:

- PostgreSQL for storing application data.
- Neon for serverless PostgreSQL hosting.
- Drizzle ORM for database operations and schema management.
- Drizzle migrations for database schema changes.

---

## 🚢 Deployment

The app is deployed on **Vercel**: [finance-tracker-sooty-tau-37.vercel.app](https://finance-tracker-sooty-tau-37.vercel.app/)

To deploy your own copy, import the repository into Vercel and add the same three environment variables (`DATABASE_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`) in the project settings.

---

## 📌 Project Status

**Status: Actively Developed**

The project includes authentication, dashboard analytics, monthly budget management, expense tracking, income management, savings goals and personalized settings.

Planned improvements:
- Delivering budget and savings alerts based on notification preferences.
- Data export (CSV).
- A premium plan page.

---

## 👨‍💻 Developer

**Finance Tracker**

GitHub Profile: [mondaltech97000-mern](https://github.com/mondaltech97000-mern)

Project Repository: [Finance Tracker](https://github.com/mondaltech97000-mern/finance-tracker)

---

## 📄 License

This project is available for learning and personal development purposes.