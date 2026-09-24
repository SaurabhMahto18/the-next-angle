import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">
      <div className="mx-auto flex min-h-screen max-w-[1440px] flex-col justify-between px-5 py-8 sm:px-8 lg:px-10">

        {/* Header */}

        <header className="border-b border-[#0A0A0A]/15 pb-5">
          <Link
            href="/"
            className="inline-flex items-center text-lg font-black tracking-[-0.04em] transition-colors hover:text-[#F22B2B]"
          >
            the next <span className="ml-1 font-black">angle<span className="text-[clamp(1.5rem,2vw,1rem)] text-[#F22B2B] font-red">.</span></span>
          </Link>
        </header>

        {/* Main */}

        <section className="py-20">

          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#F22B2B]">
            Error 404
          </p>

          <h1 className="mt-5 max-w-4xl text-[clamp(4rem,12vw,11rem)] font-black leading-[0.8] tracking-[-0.08em]">
            Lost
            <br />
            angle<span className="text-[clamp(4rem,12vw,10rem)] text-[#F22B2B] font-red">.</span>
          </h1>

          <div className="mt-10 max-w-xl border-l-2 border-[#F22B2B] pl-5">
            <p className="text-lg font-medium leading-7 text-[#555]">
              Looks like this story took a different turn.
              The page you're looking for doesn't exist or
              may have moved.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">

            <Link
              href="/"
              className="bg-[#0A0A0A] px-6 py-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#F22B2B]"
            >
              Back to home
            </Link>

            <Link
              href="/latest"
              className="border border-[#0A0A0A]/20 bg-white px-6 py-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A] transition-colors hover:border-[#F22B2B] hover:text-[#F22B2B]"
            >
              Read latest
            </Link>

          </div>

        </section>

        {/* Footer */}

        <footer className="border-t border-[#0A0A0A]/15 pt-5">
          <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#999]">
            See the story differently
          </p>
        </footer>

      </div>
    </main>
  );
}