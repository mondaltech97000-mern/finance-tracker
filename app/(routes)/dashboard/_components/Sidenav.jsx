// "use client";

// import React, { useEffect } from "react";
// import Image from "next/image";
// import {
//   LayoutGrid,
//   PiggyBank,
//   ReceiptText,
//   ShieldCheck,
// } from "lucide-react";
// import { UserButton } from "@clerk/nextjs";
// import { usePathname } from "next/navigation";
// import Link from "next/link";

// function Sidenav() {
//   const menuList = [
//     {
//       id: 1,
//       name: "Dashboard",
//       icon: LayoutGrid,
//       path: "/dashboard",
//     },
//     {
//       id: 2,
//       name: "Budgets",
//       icon: PiggyBank,
//       path: "/dashboard/budgets",
//     },
//     {
//       id: 3,
//       name: "Expenses",
//       icon: ReceiptText,
//       path: "/dashboard/expenses",
//     },
//     {
//       id: 4,
//       name: "Upgrade",
//       icon: ShieldCheck,
//       path: "/dashboard/upgrade",
//     },
//   ];

//   const path = usePathname();

//   useEffect(() => {
//     console.log("Current path:", path);
//   }, [path]);

//   return (
//     <div className="h-screen w-[250px] border-r bg-white p-4 shadow-sm">

    
//       <Image
//         src="/logo.png"
//         alt="logo"
//         width={140}
//         height={90}
//       />
//       <div className="mt-5">

//         {menuList.map((menu) => {
//           const Icon = menu.icon;

//           return (
//             <Link
//               key={menu.id}
//               href={menu.path}
//               className={`
//                 flex items-center gap-3
//                 rounded-md
//                 p-5
//                 mb-2
//                 font-medium
//                 cursor-pointer
//                 transition-all

//                 ${
//                   path === menu.path
//                     ? "bg-blue-100 text-blue-800"
//                     : "text-gray-700"
//                 }

//                 hover:bg-blue-100
//                 hover:text-blue-800
//               `}
//             >
//               <Icon size={20} />

//               <span>{menu.name}</span>
//             </Link>
//           );
//         })}

//       </div>

//       <div className="fixed bottom-10 flex items-center gap-2 p-5">
//         <UserButton />
//         <span>Profile</span>
//       </div>

//     </div>
//   );
// }

// export default Sidenav;


//////////////////////////////////////////////////////////// use ai for style 
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import {
  LayoutGrid,
  PiggyBank,
  ReceiptText,
  ShieldCheck,
} from "lucide-react";

function Sidenav() {
  const pathname = usePathname();

  const menuList = [
    {
      id: 1,
      name: "Dashboard",
      icon: LayoutGrid,
      path: "/dashboard",
    },
    {
      id: 2,
      name: "Budgets",
      icon: PiggyBank,
      path: "/dashboard/budgets",
    },
    {
      id: 3,
      name: "Expenses",
      icon: ReceiptText,
      path: "/dashboard/expenses",
    },
    {
      id: 4,
      name: "Upgrade",
      icon: ShieldCheck,
      path: "/dashboard/upgrade",
    },
  ];

  return (
    <div className="group relative flex h-screen w-[256px] flex-col overflow-hidden border-r border-gray-200/70 bg-white px-4 py-6 shadow-[4px_0_24px_rgba(0,0,0,0.04)]">

      {/* Background Glow */}
      <div className="pointer-events-none absolute -left-20 -top-20 h-48 w-48 rounded-full bg-blue-100/40 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-20 -right-20 h-48 w-48 rounded-full bg-purple-100/30 blur-3xl" />

      {/* Logo */}
      <div className="relative mb-8 flex items-center px-3">
        <Image
          src="/logo.png"
          alt="logo"
          width={140}
          height={90}
          priority
          className="h-auto w-[145px] object-contain transition duration-300 ease-out hover:scale-[1.03]"
        />
      </div>

      {/* Navigation */}
      <div className="relative flex-1">

        <p className="mb-3 px-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-600">
          Main Menu
        </p>

        <div className="space-y-2">
          {menuList.map((menu) => {
            const Icon = menu.icon;
            const isActive = pathname === menu.path;

            return (
              <Link
                key={menu.id}
                href={menu.path}
                className={`
                  group/menu relative flex cursor-pointer items-center
                  gap-3 overflow-hidden rounded-xl px-4 py-3.5
                  text-sm font-medium
                  transition-all duration-300 ease-out

                  ${
                    isActive
                      ? "bg-blue-100 text-blue-700 shadow-sm"
                      : "text-gray-700"
                  }

                  hover:translate-x-1
                  hover:bg-gradient-to-r
                  hover:from-blue-100
                  hover:to-indigo-100
                  hover:text-blue-700
                  hover:shadow-sm
                `}
              >

                {/* Active Indicator */}
                <span
                  className={`
                    absolute left-0 top-1/2 w-[3px]
                    -translate-y-1/2 rounded-r-full
                    bg-blue-700
                    transition-all duration-300

                    ${isActive ? "h-7" : "h-0 group-hover/menu:h-7"}
                  `}
                />

                {/* Icon Box */}
                <span
                  className={`
                    flex h-9 w-9 items-center justify-center
                    rounded-lg
                    transition-all duration-300

                    ${
                      isActive
                        ? "bg-white text-blue-600 shadow-sm"
                        : "bg-gray-50 text-gray-500"
                    }

                    group-hover/menu:bg-white
                    group-hover/menu:text-blue-600
                    group-hover/menu:shadow-sm
                    group-hover/menu:scale-105
                  `}
                >
                  <Icon
                    size={19}
                    strokeWidth={1.8}
                    className="transition-transform duration-300 group-hover/menu:scale-110"
                  />
                </span>

                {/* Menu Name */}
                <span className="transition-all duration-300 group-hover/menu:translate-x-0.5">
                  {menu.name}
                </span>

                {/* Right Arrow */}
                <span
                  className={`
                    ml-auto
                    text-blue-500
                    transition-all duration-300

                    ${
                      isActive
                        ? "translate-x-0 opacity-100"
                        : "translate-x-2 opacity-0 group-hover/menu:translate-x-0 group-hover/menu:opacity-100"
                    }
                  `}
                >
                  →
                </span>

              </Link>
            );
          })}
        </div>
      </div>

      {/* Profile Section */}
      <div
        className="
          relative mt-auto rounded-2xl border border-gray-200/80
          bg-gradient-to-br from-gray-50 to-white
          p-3 shadow-sm
          transition-all duration-300
          hover:border-blue-300
          hover:shadow-md
        "
      >
        <div
          className="
            flex items-center gap-3 rounded-xl px-2 py-2
            transition-all duration-300
            hover:bg-blue-50/60
          "
        >

          {/* Clerk User Button */}
          <div className="rounded-full ring-2 ring-transparent transition-all duration-300 hover:ring-blue-200">
            <UserButton />
          </div>

          {/* Profile Text */}
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-gray-800">
              Profile
            </span>

            <span className="text-xs text-gray-400">
              Account settings
            </span>
          </div>

        </div>
      </div>

    </div>
  );
}

export default Sidenav;