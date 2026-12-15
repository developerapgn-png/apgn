import Image from "next/image";
import Countdown from "./components/Countdown";

export default function Home() {
  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-white">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_60%_at_50%_-10%,#efe0b0_0%,#ffffff_52%)]" />
        <div className="pulse-glow absolute left-1/2 top-[12%] h-[42vmin] w-[58vmin] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.35)_0%,transparent_68%)] blur-3xl" />
      </div>

      <div
        className="pointer-events-none absolute inset-3 border border-[#d4af37]/40 sm:inset-5"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-[14px] border border-[#d4af37]/15 sm:inset-[22px]"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 py-8 sm:px-10">
        <div className="flex w-full max-w-xl flex-col items-center text-center">
          <div className="rise" style={{ animationDelay: "0.04s" }}>
            <Image
              src="/logo.jpg"
              alt="Anupam Properties logo"
              width={220}
              height={220}
              priority
              className="h-auto w-[118px] rounded-2xl shadow-[0_18px_40px_-12px_rgba(0,0,0,0.28)] sm:w-[150px] md:w-[168px]"
            />
          </div>

          <h1
            className="rise mt-5 text-[1.35rem] font-bold text-[#111] sm:mt-6 sm:text-2xl md:text-[1.75rem]"
            style={{ animationDelay: "0.12s" }}
          >
            Anupam Properties | Greater Noida
          </h1>

          <p
            className="rise mt-5 text-[1.75rem] font-bold text-[#c5a035] sm:mt-6 sm:text-4xl md:text-[2.75rem]"
            style={{ animationDelay: "0.22s" }}
          >
            Coming Soon
          </p>

          <p
            className="rise mt-2.5 text-sm text-[#666] sm:text-[0.95rem]"
            style={{ animationDelay: "0.3s" }}
          >
            Our new website is almost ready. Check back soon.
          </p>

          <div
            className="rise mt-7 w-full sm:mt-8"
            style={{ animationDelay: "0.4s" }}
          >
            <Countdown />
          </div>
        </div>
      </div>

    </main>
  );
}
