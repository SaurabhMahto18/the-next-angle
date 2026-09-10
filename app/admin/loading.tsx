export default function AdminLoading() {
  return (
    <main className="min-h-screen bg-[#F7F5F0] px-5 py-8 sm:px-8 lg:px-10">
      <div className="mx-auto w-full max-w-7xl">

        {/* Header skeleton */}

        <div className="border-b-2 border-[#0A0A0A]/10 pb-7">

          <div className="h-3 w-32 animate-pulse bg-[#0A0A0A]/10" />

          <div className="mt-5 h-12 w-64 animate-pulse bg-[#0A0A0A]/10 sm:h-14 sm:w-80" />

          <div className="mt-4 h-4 w-72 animate-pulse bg-[#0A0A0A]/5" />

        </div>

        {/* Stats skeleton */}

        <section className="mt-8">

          <div className="mb-5 h-6 w-40 animate-pulse bg-[#0A0A0A]/10" />

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="border-2 border-[#0A0A0A]/10 bg-white p-6"
              >
                <div className="h-4 w-24 animate-pulse bg-[#0A0A0A]/10" />

                <div className="mt-7 h-10 w-20 animate-pulse bg-[#0A0A0A]/10" />

                <div className="mt-3 h-3 w-28 animate-pulse bg-[#0A0A0A]/5" />
              </div>
            ))}

          </div>

        </section>

        {/* Content skeleton */}

        <section className="mt-10">

          <div className="mb-5 h-6 w-48 animate-pulse bg-[#0A0A0A]/10" />

          <div className="border border-[#0A0A0A]/10 bg-white">

            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center gap-5 border-b border-[#0A0A0A]/10 px-5 py-5 last:border-0"
              >
                <div className="h-6 w-6 animate-pulse bg-[#0A0A0A]/10" />

                <div className="flex-1">
                  <div className="h-4 w-3/4 animate-pulse bg-[#0A0A0A]/10" />
                  <div className="mt-2 h-3 w-1/3 animate-pulse bg-[#0A0A0A]/5" />
                </div>

                <div className="h-7 w-16 animate-pulse bg-[#0A0A0A]/10" />
              </div>
            ))}

          </div>

        </section>

      </div>
    </main>
  );
}