import Image from "next/image";
import React from "react";
import Scene from "./Scene";

/** Signed-out layout: the mountains, with one form in front of them. */
export default function AuthFrame({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-[100dvh] flex-col md:items-center md:justify-center md:py-10">
      <div className="absolute inset-x-0 top-0 h-[23rem] md:h-full">
        <Scene />
      </div>
      <div className="relative flex h-72 flex-col items-center justify-center md:mb-6 md:h-auto md:flex-row md:gap-4">
        <Image
          src="/icon-192x192.png"
          alt=""
          width={80}
          height={80}
          priority
          className="rounded-[1.375rem] shadow-float md:h-14 md:w-14 md:rounded-control"
        />
        <p className="mt-4 font-display text-title md:mt-0">Acadia</p>
      </div>
      <main className="relative grow rounded-t-sheet bg-card px-6 pb-10 pt-8 shadow-float md:w-full md:max-w-md md:grow-0 md:rounded-sheet md:p-9">
        <div className="mx-auto w-full max-w-md">
          <h1 className="font-display text-title">{title}</h1>
          <p className="mb-7 mt-1.5 text-fg-2">{description}</p>
          {children}
          <p className="mt-8 text-small text-fg-3">
            Acadia is a student project and isn’t affiliated with SRMIST.
          </p>
        </div>
      </main>
    </div>
  );
}
