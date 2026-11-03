import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <SignUp 
       forceRedirectUrl="/dashboard"
      />
    </div>
  );
}

//////////////////////////////////////////////////////  use ai add style and animations

// "use client";

// import { SignUp } from "@clerk/nextjs";

// export default function SignUpPage() {
//   return (
//     <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-white px-4">
//       {/* Decorative background blobs for a soft, modern feel */}
//       <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-indigo-100 opacity-60 blur-3xl" />
//       <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-blue-100 opacity-60 blur-3xl" />
//       <div className="pointer-events-none absolute top-1/2 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-50 opacity-70 blur-3xl" />

//       {/* Animated entrance wrapper */}
//       <div className="relative z-10 w-full max-w-md animate-fadeInUp">
//         <div className="mb-6 text-center">
//           <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
//             Finance Tracker
//           </h1>
//           <p className="mt-1 text-sm text-slate-500">
//             Create your account to get started.
//           </p>
//         </div>

//         <SignUp
//         forceRedirectUrl="/dashboard"
//           appearance={{
//             layout: {
//               socialButtonsPlacement: "top",
//               socialButtonsVariant: "blockButton",
//             },
//             variables: {
//               colorPrimary: "#312e81", // indigo-900, deep base tone
//               colorText: "#0f172a",
//               colorTextSecondary: "#64748b",
//               colorBackground: "#ffffff",
//               colorInputBackground: "#ffffff",
//               colorInputText: "#0f172a",
//               borderRadius: "0.75rem",
//               fontFamily: "inherit",
//             },
//             elements: {
//               rootBox: "w-full",
//               card: "shadow-xl shadow-slate-200/60 border border-slate-100 rounded-2xl p-8 transition-all duration-300",
//               headerTitle: "text-xl font-semibold text-slate-900",
//               headerSubtitle: "text-slate-500 text-sm",

//               // --- Social buttons: slow, smooth grow + soft glow on hover ---
//               socialButtonsBlockButton:
//                 "border border-slate-200 rounded-lg " +
//                 "transition-all duration-700 ease-in-out " +
//                 "hover:scale-[1.04] hover:border-indigo-300 hover:bg-indigo-50/50 " +
//                 "hover:shadow-[0_0_20px_rgba(99,102,241,0.35)] " +
//                 "active:scale-[0.98] active:duration-150 " +
//                 "will-change-transform",
//               socialButtonsBlockButtonText:
//                 "text-slate-700 font-medium transition-colors duration-700 ease-in-out",

//               dividerLine: "bg-slate-200",
//               dividerText: "text-slate-400 text-xs uppercase tracking-wide",
//               formFieldLabel: "text-slate-700 font-medium text-sm",
//               formFieldInput:
//                 "border border-slate-200 rounded-lg transition-all duration-300 ease-out " +
//                 "focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:shadow-sm",

//               // --- Primary button: deep base, even deeper on hover, with glow ---
//               formButtonPrimary:
//                 "relative rounded-lg text-sm font-medium text-white " +
//                 "bg-gradient-to-r from-indigo-900 via-indigo-950 to-black " +
//                 "shadow-md shadow-indigo-300/40 " +
//                 "transition-all duration-500 ease-in-out " +
//                 "hover:from-black hover:via-indigo-950 hover:to-black " +
//                 "hover:shadow-[0_0_25px_rgba(49,46,129,0.6)] hover:-translate-y-0.5 " +
//                 "active:translate-y-0 active:scale-[0.98] active:duration-150 " +
//                 "focus:outline-none focus:ring-4 focus:ring-indigo-200 " +
//                 "will-change-transform",

//               footerActionLink:
//                 "text-indigo-700 hover:text-indigo-900 font-medium transition-colors duration-300",
//               identityPreviewEditButton:
//                 "text-indigo-700 transition-colors duration-300 hover:text-indigo-900",
//               formFieldInputShowPasswordButton:
//                 "text-slate-400 transition-colors duration-300 hover:text-slate-600",
//             },
//           }}
//         />
//       </div>

//       {/* Keyframe animation */}
//       <style jsx global>{`
//         @keyframes fadeInUp {
//           from {
//             opacity: 0;
//             transform: translateY(16px);
//           }
//           to {
//             opacity: 1;
//             transform: translateY(0);
//           }
//         }
//         .animate-fadeInUp {
//           animation: fadeInUp 0.6s ease-out both;
//         }
//       `}</style>
//     </div>
//   );
// }