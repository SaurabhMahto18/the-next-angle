import Link from "next/link";

export default function OfflinePage() {
  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">
      <section className="flex min-h-screen items-center">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 lg:px-10">
          <div className="max-w-3xl border-l-4 border-[#F22B2B] bg-white p-6 sm:p-10 lg:p-14">
            <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#F22B2B]">
              The Next Angle
            </p>

            <h1 className="mt-5 text-4xl font-black leading-[0.92] tracking-[-0.05em] sm:text-5xl lg:text-6xl">
              You&apos;re offline.
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-6 text-[#666] sm:text-base sm:leading-7">
              It looks like your internet connection is unavailable right
              now. Reconnect to continue reading the latest stories from The
              Next Angle.
            </p>

            <div className="mt-8 flex flex-col gap-2 sm:flex-row">
              <Link
                href="/offline"
                className="flex min-h-12 items-center justify-center bg-[#0A0A0A] px-6 text-[10px] font-black uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#F22B2B]"
              >
                Try Again
              </Link>

              <Link
                href="/"
                className="flex min-h-12 items-center justify-center border border-[#0A0A0A]/15 px-6 text-[10px] font-black uppercase tracking-[0.16em] transition-colors hover:bg-[#0A0A0A] hover:text-white"
              >
                Go Home
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}