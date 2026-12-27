"use client";
import { mainNav, moreNav } from "@/lib/nav";
import cookie from "js-cookie";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";

/** Page frame: bottom bar on phones, left rail from md up. */
export default function AppFrame({ children }) {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => setSignedIn(Boolean(cookie.get("token"))), []);

  // Public pages such as the CGPA calculator render without navigation.
  if (!signedIn) return <>{children}</>;

  return (
    <>
      <div className="pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0 md:pl-60">
        {children}
      </div>
      <BottomBar />
      <Rail />
    </>
  );
}

function BottomBar() {
  const path = usePathname();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-10 flex border-t border-rule bg-raised pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {mainNav.map(({ title, link, icon: Icon }) => {
        const active = path === link;
        return (
          <Link
            key={link}
            href={link}
            prefetch={false}
            aria-current={active ? "page" : undefined}
            className={`flex h-16 flex-1 flex-col items-center justify-center gap-1 text-[0.8125rem] font-medium leading-4 ${
              active ? "text-pen" : "text-ink-3"
            }`}
          >
            <Icon aria-hidden size={22} strokeWidth={active ? 2.5 : 2} />
            {title}
          </Link>
        );
      })}
    </nav>
  );
}

function Rail() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-y-0 left-0 z-10 hidden w-60 flex-col overflow-y-auto border-r border-rule bg-raised px-3 py-5 md:flex"
    >
      <div className="mb-6 flex items-center gap-3 px-3">
        <Image
          src="/icon-192x192.png"
          alt=""
          width={36}
          height={36}
          className="rounded-control"
        />
        <span className="font-condensed text-title">Acadia</span>
      </div>
      <NavLinks items={mainNav} />
      <hr className="mx-3 my-4 border-rule" />
      <NavLinks items={moreNav} />
    </nav>
  );
}

export function NavLinks({ items }) {
  const path = usePathname();
  return (
    <ul>
      {items.map(({ title, link, icon: Icon }) => {
        const active = path === link;
        return (
          <li key={link}>
            <Link
              href={link}
              prefetch={false}
              aria-current={active ? "page" : undefined}
              className={`flex h-11 items-center gap-3 rounded-control px-3 font-medium transition-colors ${
                active
                  ? "bg-sunken text-pen"
                  : "text-ink-2 hover:bg-sunken hover:text-ink"
              }`}
            >
              <Icon aria-hidden size={20} />
              {title}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
