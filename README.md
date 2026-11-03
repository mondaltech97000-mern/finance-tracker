# 💰 Finance Tracker

A modern and user-friendly Finance Tracker web application built with Next.js. Manage your budgets, track expenses, and monitor your monthly spending from one dashboard.

## 🚀 Features

- **User Authentication** – Secure sign-up and sign-in using Clerk.
- **Dashboard** – View and manage your financial activities.
- **Budget Management** – Create and delete budgets.
- **Duplicate Budget Prevention** – Prevents creating duplicate budgets.
- **Monthly Budget Filtering** – Select a month to view its budgets.
- **Expense Tracking** – Add, edit, and delete expenses.
- **Instant UI Updates** – Expense information updates without manually refreshing the page.
- **Budget Details** – View expenses and spending information for individual budgets.

## 🛠️ Technologies Used

- Next.js
- JavaScript (React)
- Tailwind CSS
- shadcn/ui
- Drizzle ORM
- PostgreSQL
- Clerk Authentication
- Lucide React

## 📂 Project Structure

```text
finance-tracker/
├── app/
├── components/
│   └── ui/
├── drizzle/
├── lib/
├── public/
├── utils/
├── package.json
├── drizzle.config.js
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

### 4. Configure environment variables

Create a `.env.local` file in the root directory.

Add your required PostgreSQL database connection and Clerk authentication environment variables.

Do not share your secret keys or upload `.env.local` to GitHub.

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📌 Project Status

This project is actively being developed. More features and improvements will be added.

## 👨‍💻 Developer

**Finance Tracker**

GitHub: [mondaltech97000-mern](https://github.com/mondaltech97000-mern)

## 📄 License

This project is available for learning and personal development purposes.