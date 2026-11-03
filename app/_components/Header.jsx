"use client"
import React from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { UserButton, useUser } from "@clerk/nextjs";
import Link from "next/link";


function Header() {

  const { user, isSignedIn}=useUser();

  return (
    <header className="p-3 flex justify-between items-center border-b shadow-sm bg-white/90 backdrop-blur-md ">
      <div className="group cursor-pointer transition-transform duration-300 hover:scale-[1.03]">
        <Image
          src="/logo.png"
          alt="logo"
          width={150}
          height={110}
          priority
          className="transition-all duration-300 group-hover:drop-shadow-md"
        />
      </div>
      {isSignedIn?
      <UserButton/> :  
          <Link href="/sign-in">
      <Button
        className=" group
          relative
          overflow-hidden
          rounded-full
          px-6
          py-5
          font-semibold
          text-white
          bg-black
          shadow-md
          transition-all
          duration-300
          hover:bg-gray-800
          hover:shadow-xl
          hover:-translate-y-0.5
        "
      >
        <span className="relative z-10 flex items-center gap-2">
          Get Started

          <ArrowRight
            size={17}
            className="transition-transform duration-300 group-hover:translate-x-1"
          />
        </span>
        <span
          className="
            absolute
            inset-0
            -translate-x-ful
             bg-gradient-to-rfrom-transparent
            via-white/20
            to-transparent
            transition-transform
            duration-700
            group-hover:translate-x-full
          "
        />
      </Button> 
      </Link>
    }
      

    </header>
  );
}

export default Header;