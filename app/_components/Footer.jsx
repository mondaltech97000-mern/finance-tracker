import React from "react";
import Image from "next/image";
import Link from "next/link";

function Footer() {
  return (
    <footer className="border-t border-border bg-background px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 md:flex-row">
        <Link href="/">
          <Image
            src="/logo.png"
            alt="logo"
            width={130}
            height={90}
            className="h-auto w-[120px]"
          />
        </Link>

        <nav className="flex items-center gap-6 text-sm text-muted-foreground">
          <a href="#features" className="transition-colors hover:text-brand">
            Features
          </a>
          <a
            href="#how-it-works"
            className="transition-colors hover:text-brand"
          >
            How it works
          </a>
          <Link href="/sign-in" className="transition-colors hover:text-brand">
            Sign in
          </Link>
        </nav>

        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} Finance Tracker. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;