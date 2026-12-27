"use client";

import { moreNav } from "@/lib/nav";
import Cookies from "js-cookie";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { NavLinks } from "./AppFrame";
import { IconButton } from "./ui/Button";

export default function Header({ title }) {
  const [open, setOpen] = useState(false);
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (Cookies.get("token")) {
      setShow(true);
    }
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="flex h-16 shrink-0 items-center justify-between pl-5 pr-2 md:h-20 md:px-10">
      <h1
        className="font-condensed text-title"
        onDoubleClick={() => {
          window.location.href = "/feedback";
        }}
      >
        {title}
      </h1>
      {show && (
        // From md up the rail in AppFrame already lists these links.
        <div className="md:hidden">
          <IconButton
            label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="relative z-40"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </IconButton>
          <div
            className={`fixed inset-0 z-20 bg-black/60 transition-opacity duration-200 ${
              open ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
            onClick={() => setOpen(false)}
          />
          <nav
            aria-label="More"
            className={`fixed inset-y-0 right-0 z-30 w-64 border-l border-rule bg-raised px-3 pt-20 transition-[transform,visibility] duration-200 ease-out ${
              open ? "visible translate-x-0" : "invisible translate-x-full"
            }`}
          >
            <NavLinks items={moreNav} />
          </nav>
        </div>
      )}
    </header>
  );
}
