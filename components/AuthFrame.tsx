import Image from "next/image";
import React from "react";

/** Signed-out layout: the logo on its own navy, next to a single form. */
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
    <div className="flex min-h-[100dvh] flex-col md:flex-row">
      {/* #05022D is the logo's own background, so its edges disappear. */}
      <div className="flex h-52 items-center justify-center bg-[#05022D] md:h-auto md:w-1/2">
        <Image
          src="/icon-512x512.png"
          alt="Acadia"
          width={512}
          height={512}
          priority
          className="h-52 w-52 md:h-auto md:w-full md:max-w-md"
        />
      </div>
      <main className="flex grow flex-col px-5 py-8 md:justify-center md:px-16">
        <div className="mx-auto w-full max-w-sm">
          <h1 className="font-condensed text-title">{title}</h1>
          <p className="mb-7 mt-1 text-ink-2">{description}</p>
          {children}
          <p className="mt-10 text-small text-ink-3">
            Acadia is a student project and isn’t affiliated with SRMIST.
          </p>
        </div>
      </main>
    </div>
  );
}
