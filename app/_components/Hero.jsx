import React from "react";
import Image from "next/image";

function Hero() {
  return (
    <section className="relative min-h-screen overflow-hidden bg-white lg:grid lg:place-content-center">

      {/* Background Glow */}
      <div className="absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-indigo-400/20 blur-3xl" />

      <div className="absolute right-0 top-1/3 h-72 w-72 rounded-full bg-purple-400/10 blur-3xl" />

      <div className="absolute bottom-0 left-0 h-72 w-72 rounded-full bg-blue-400/10 blur-3xl" />

      {/* Main Content */}
      <div className="relative mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">

        <div className="mx-auto w-full max-w-5xl text-center">

          {/* Badge */}
          {/* <div className="mb-7 flex justify-center">
            <span className="animate-[fadeIn_0.8s_ease-out] rounded-full border border-indigo-100 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-600 shadow-sm">
              ✦ Smart Expense Management
            </span>
          </div> */}

          {/* Heading */}
          <h1 className="animate-[fadeInUp_0.8s_ease-out] text-4xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">

            Manager Your{" "}
            <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 bg-clip-text text-transparent">
              Expense
            </span>

            <br />

            <span className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-500 bg-clip-text text-transparent">
              increase
            </span>{" "}
            Control Your Money

          </h1>

          {/* Description */}
          <p className="mx-auto mt-6 max-w-2xl animate-[fadeInUp_1s_ease-out] text-base leading-relaxed text-gray-600 sm:text-lg">
            Start Creating Your Budget And Save On Of Money
          </p>

          {/* Get Started Button */}
          <div className="mt-8 flex justify-center animate-[fadeInUp_1.2s_ease-out]">

            <a
              href="/sign-in"
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-7 py-3.5 font-semibold text-white shadow-lg shadow-indigo-500/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/40"
            >
              {/* Shine Effect */}
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

              <span className="relative">
                Get Started
              </span>

              <span className="relative text-lg transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </a>

          </div>

        </div>
      </div>
    

      {/* Animations */}
      <style>
        {`
          @keyframes fadeIn {
            from {
              opacity: 0;
              transform: translateY(-10px);
            }

            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(25px);
            }

            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}
      </style>
      <Image src="/dashboard2.png" 
      alt="dashboard"
      width={1000}
      height={700}
      className="-mt-9 rounded-xl  border-2 "
       />


    </section>
  );
}

export default Hero;