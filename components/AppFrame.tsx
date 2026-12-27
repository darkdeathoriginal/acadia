"use client";
import { mainNav, tools } from "@/lib/nav";
import cookie from "js-cookie";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";

/** Page frame: floating dock on phones, side rail from md up. */
export default function AppFrame({ children }) {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => setSignedIn(Boolean(cookie.get("token"))), []);

  // Public pages such as the CGPA calculator render without navigation.
  if (!signedIn) return <>{children}</>;

  return (
    <>
      <div className="pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-0 md:pl-64">
        {children}
      </div>
      <Dock />
      <Rail />
    </>
  );
}

/** Pages reached from More keep More lit in the dock. */
const isActive = (path: string, link: string) =>
  path === link ||
  (link === "/user" && tools.some((tool) => tool.link === path));

function Dock() {
  const path = usePathname();
  const current = mainNav.findIndex(({ link }) => isActive(path, link));
  return (
    <>
      {/* Content fades out before it reaches the dock */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 bottom-0 z-10 h-32 bg-gradient-to-t from-bg to-transparent md:hidden"
      />
      <nav
        aria-label="Main"
        className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-20 mx-auto flex max-w-md rounded-[1.75rem] bg-card p-1.5 shadow-float md:hidden"
      >
        {current >= 0 && (
          <span
            aria-hidden
            className="absolute inset-y-1.5 left-1.5 rounded-[1.375rem] bg-accent transition-transform duration-300 ease-out"
            style={{
              width: `calc((100% - 0.75rem) / ${mainNav.length})`,
              transform: `translateX(${current * 100}%)`,
            }}
          />
        )}
        {mainNav.map(({ title, link, icon: Icon }, i) => (
          <Link
            key={link}
            href={link}
            prefetch={false}
            aria-current={path === link ? "page" : undefined}
            className={`relative flex h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-[1.375rem] font-display text-[0.6875rem] font-bold leading-4 max-[359px]:text-[0.625rem] max-[359px]:tracking-tight transition-colors ${
              i === current ? "text-on-accent" : "text-fg-2"
            }`}
          >
            <Icon aria-hidden size={22} strokeWidth={2.2} />
            {title}
          </Link>
        ))}
      </nav>
    </>
  );
}

function Rail() {
  const path = usePathname();
  const item = ({ title, link, icon: Icon }) => (
    <li key={link}>
      <Link
        href={link}
        prefetch={false}
        aria-current={path === link ? "page" : undefined}
        className={`flex h-12 items-center gap-3 rounded-control px-4 font-display font-bold transition-colors ${
          path === link
            ? "bg-accent text-on-accent"
            : "text-fg-2 hover:bg-well hover:text-fg"
        }`}
      >
        <Icon aria-hidden size={20} strokeWidth={2.2} />
        {title}
      </Link>
    </li>
  );
  return (
    <nav
      aria-label="Main"
      className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col overflow-y-auto bg-card px-4 py-6 shadow-card md:flex"
    >
      <div className="mb-8 flex items-center gap-3 px-2">
        <Image
          src="/icon-192x192.png"
          alt=""
          width={44}
          height={44}
          className="rounded-control"
        />
        <span className="font-display text-[1.5rem] font-extrabold tracking-tight">
          Acadia
        </span>
      </div>
      <ul className="flex flex-col gap-1">{mainNav.map(item)}</ul>
      <p className="mb-2 mt-8 px-4 text-small font-medium text-fg-3">Tools</p>
      <ul className="flex flex-col gap-1">{tools.map(item)}</ul>
    </nav>
  );
}
