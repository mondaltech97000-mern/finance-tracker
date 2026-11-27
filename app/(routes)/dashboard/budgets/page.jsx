
import React from "react";
import BudgetList from "./components/BudgetList";

function Budget() {
  return (
    <div className="min-h-screen bg-slate-50/50 p-5 md:p-8 lg:p-10 dark:bg-slate-950 transition-colors duration-300">
      <div className="mx-auto w-full max-w-7xl">
        <BudgetList />
      </div>
    </div>
  );
}

export default Budget;
