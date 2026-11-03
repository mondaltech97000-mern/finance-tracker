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

## 📸 Screenshots

### 1. Landing Page

![Landing Page](public/landing%20page.png)

### 2. Budget Page

![Budget Page](public/Budget%20page.png)

### 3. Add Expenses Page

![Add Expenses Page](public/Add%20expenses%20page.png)

### 4. Expenses Page

![Expenses Page](public/Expenses%20page.png)

## 🛠️ Technologies Used

- **Frontend:** Next.js, React.js, JavaScript
- **Styling:** Tailwind CSS, shadcn/ui
- **Authentication:** Clerk
- **Database:** PostgreSQL
- **ORM:** Drizzle ORM
- **Icons:** Lucide React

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
├── package-lock.json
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

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory.

Add the required environment variables for:

- Clerk authentication
- PostgreSQL database connection

Make sure to use your own credentials. Never upload `.env.local` or expose secret keys on GitHub.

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

**Project Repository:** [Finance Tracker](https://github.com/mondaltech97000-mern/finance-tracker)

## 📄 License

This project is available for learning and personal development purposes.