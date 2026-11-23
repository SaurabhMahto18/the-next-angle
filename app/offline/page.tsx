import Link from "next/link";

export default function OfflinePage() {
  return (
    <main className="flex min-h-screen flex-col bg-[#F7F6F2] text-[#171717]">
      <header className="border-b border-[#171717]/10">
        <div className="mx-auto flex w-full max-w-[1240px] items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
          <Link
            href="/"
            className="text-xs font-black uppercase tracking-[0.18em]"
            aria-label="The Next Angle home"
          >
            The Next <span className="text-[#D52B2B]">Angle</span>
          </Link>
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#777]">
            Connection status
          </span>
        </div>
      </header>

      <section className="flex flex-1 items-center">
        <div className="mx-auto w-full max-w-[1240px] px-5 py-16 sm:px-8 lg:px-10">
          <div className="max-w-[760px] border-l-[3px] border-[#D52B2B] bg-white px-6 py-9 shadow-[0_12px_40px_rgba(23,23,23,0.04)] sm:px-10 sm:py-12 lg:px-14">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#D52B2B]">
              The Next Angle / Offline
            </p>

            <h1 className="mt-5 font-serif text-[clamp(2.5rem,6vw,4.25rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
              You&apos;re offline.
            </h1>

            <p className="mt-5 max-w-[540px] text-sm leading-7 text-[#666] sm:text-[15px]">
              Your internet connection seems to be unavailable. Check your
              connection and try again to continue reading the latest stories
              from The Next Angle.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href="/"
                className="inline-flex min-h-12 items-center justify-center bg-[#171717] px-7 text-[10px] font-extrabold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#D52B2B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D52B2B]"
              >
                Try Again
              </a>

              <Link
                href="/"
                className="inline-flex min-h-12 items-center justify-center border border-[#171717]/15 px-7 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#171717] transition-colors hover:border-[#171717] hover:bg-[#171717] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D52B2B]"
              >
                Go to Homepage
              </Link>
            </div>

            <p className="mt-8 border-t border-[#171717]/10 pt-5 text-xs leading-6 text-[#888]">
              If you&apos;re already connected, refresh the page or check your
              network settings.
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#171717]/10">
        <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-2 px-5 py-5 text-[10px] font-medium uppercase tracking-[0.12em] text-[#888] sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <span>Independent journalism. A wider perspective.</span>
          <span>© {new Date().getFullYear()} The Next Angle</span>
        </div>
      </footer>
    </main>
  );
}
