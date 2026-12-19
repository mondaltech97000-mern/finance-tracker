import React from "react";
import BudgetList from "./components/BudgetList";

function Budget() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background p-5 md:p-8 lg:p-10">
      {/* Soft background glows */}
      <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-brand/10 blur-[100px]" />
      <div className="pointer-events-none absolute left-1/4 top-1/2 h-72 w-72 rounded-full bg-teal-400/5 blur-[110px]" />

      <div className="relative mx-auto w-full max-w-7xl">
        <BudgetList />
      </div>
    </div>
  );
}

export default Budget;