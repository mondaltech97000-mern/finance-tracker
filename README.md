# 💰 Finance Tracker

A modern, responsive, and user-friendly **Personal Finance Tracker** built with Next.js. Manage your income, budgets, expenses, and savings goals in one place. Monitor your financial activities with interactive dashboards and monthly financial analytics.

## 🚀 Features

### 🔐 User Authentication
- Secure sign-up and sign-in using Clerk.
- Protected dashboard routes.
- User profile management.

### 📊 Dashboard
- Overview of your financial activities.
- Total Budget, Total Spent, and Remaining Budget.
- Monthly financial analytics.
- Income and expense tracking.
- Recent transactions.
- Budget category summaries.
- Savings goals progress.

### 💳 Budget Management
- Create, edit, and delete budgets.
- Monthly budget filtering.
- Select a month and year to view budgets.
- Duplicate budget prevention within the same month.
- Budget-wise expense tracking.
- Monthly income allocation overview.
- Remaining income calculation.
- Previous-month spending comparison.

### 💸 Expense Management
- Add, edit, and delete expenses.
- View expenses by individual budget.
- Expense history and transaction details.
- Search and organize expenses.
- Daily and weekly spending analytics.
- Instant UI updates without manually refreshing the page.

### 💰 Income Management
- Add and manage income sources.
- Edit and delete income records.
- Track total income.
- View monthly income summaries.
- Maintain income history.

### 🎯 Savings Goals
- Create and manage savings goals.
- Set target savings amounts.
- Track amounts already saved.
- View savings progress with visual progress indicators.

### ⚙️ Settings and Personalization
- Currency settings.
- Support for multiple currency display formats.
- Light and dark appearance modes.
- Notification settings.
- Profile management.

**Note:** Currency settings change the displayed currency format only. They do not perform live exchange-rate conversion of stored amounts.

### ✨ User Experience
- Responsive user interface.
- Modern dashboard design.
- Smooth animations and hover effects.
- Interactive charts and financial summaries.
- Toast notifications for user actions.

## 🛠️ Technologies Used

| Category | Technologies |
|---|---|
| Frontend | Next.js, React.js, JavaScript |
| Styling | Tailwind CSS, shadcn/ui |
| Authentication | Clerk |
| Database | PostgreSQL (Neon) |
| ORM | Drizzle ORM |
| Icons | Lucide React |
| Charts | Recharts |
| Notifications | Sonner |
| UI Components | Radix UI, shadcn/ui |

## 📸 Screenshots

### 1. Landing Page

![Landing Page](public/landing%20page.png)

### 2. Budget Page

![Budget Page](public/Budget%20page.png)

### 3. Add Expenses Page

![Add Expenses Page](public/Add%20expenses%20page.png)

### 4. Expenses Page

![Expenses Page](public/Expenses%20page.png)

## 📂 Project Structure

```text
finance-tracker/
├── app/
│   ├── (auth)/
│   ├── (routes)/
│   │   └── dashboard/
│   │       ├── _components/
│   │       ├── budgets/
│   │       ├── expenses/
│   │       ├── income/
│   │       ├── profile/
│   │       └── settings/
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
├── package-lock.json
└── README.md
```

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

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory.

Add your own credentials:

```env
DATABASE_URL=your_neon_postgresql_connection_string

NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key

CLERK_SECRET_KEY=your_clerk_secret_key
```

Make sure to configure your Clerk application and Neon PostgreSQL database.

**Important:** Never upload `.env.local`, database passwords, or secret keys to GitHub.

### 5. Run the development server

```bash
npm run dev
```

Open your browser and visit:

[http://localhost:3000](http://localhost:3000)

## 🗄️ Database

This project uses:

- PostgreSQL for storing application data.
- Neon for serverless PostgreSQL hosting.
- Drizzle ORM for database operations and schema management.
- Drizzle migrations for database schema changes.

## 📌 Project Status

**Status: Actively Developed**

The project includes authentication, dashboard analytics, monthly budget management, expense tracking, income management, savings goals, and personalized settings.

Further improvements and features may be added in future updates.

## 👨‍💻 Developer

**Finance Tracker**

GitHub Profile: [mondaltech97000-mern](https://github.com/mondaltech97000-mern)

**Project Repository:**

[Finance Tracker](https://github.com/mondaltech97000-mern/finance-tracker)

## 📄 License

This project is available for learning and personal development purposes.
