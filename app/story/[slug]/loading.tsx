export default function StoryLoading() {
  return (
    <main className="min-h-screen bg-[#F4F5F7] text-[#24262B]">
      <div className="mx-auto max-w-[1340px] px-5 py-7 sm:px-8 lg:px-10 lg:py-10">
        {/* Breadcrumb */}
        <div className="mb-7 flex items-center gap-2">
          <div className="h-3 w-10 animate-pulse rounded-sm bg-black/10" />
          <div className="h-2 w-2 rounded-full bg-black/15" />
          <div className="h-3 w-24 animate-pulse rounded-sm bg-black/10" />
        </div>

        <div className="grid grid-cols-1 items-start gap-9 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12">
          {/* Main article column */}
          <article className="min-w-0">
            {/* Category */}
            <div className="h-7 w-28 animate-pulse rounded-sm bg-[#D52B2B]/15" />

            {/* Headline */}
            <div className="mt-5 space-y-3">
              <div className="h-9 w-full animate-pulse rounded-sm bg-[#24262B]/10 sm:h-12" />
              <div className="h-9 w-[94%] animate-pulse rounded-sm bg-[#24262B]/10 sm:h-12" />
              <div className="h-9 w-[68%] animate-pulse rounded-sm bg-[#24262B]/10 sm:h-12" />
            </div>

            {/* Subtitle */}
            <div className="mt-5 space-y-2">
              <div className="h-4 w-[96%] animate-pulse rounded-sm bg-black/[0.07] sm:h-5" />
              <div className="h-4 w-[82%] animate-pulse rounded-sm bg-black/[0.07] sm:h-5" />
            </div>

            {/* Author and publishing details */}
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 border-y border-black/10 py-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 animate-pulse rounded-full bg-black/10" />
                <div className="space-y-2">
                  <div className="h-2 w-14 animate-pulse rounded-sm bg-black/10" />
                  <div className="h-3 w-24 animate-pulse rounded-sm bg-black/15" />
                </div>
              </div>
              <div className="h-7 w-px bg-black/10" />
              <div className="space-y-2">
                <div className="h-2 w-14 animate-pulse rounded-sm bg-black/10" />
                <div className="h-3 w-24 animate-pulse rounded-sm bg-black/15" />
              </div>
              <div className="h-7 w-px bg-black/10" />
              <div className="space-y-2">
                <div className="h-2 w-16 animate-pulse rounded-sm bg-black/10" />
                <div className="h-3 w-16 animate-pulse rounded-sm bg-black/15" />
              </div>
            </div>

            {/* Hero image */}
            <div className="mt-7 aspect-[16/9] w-full animate-pulse overflow-hidden bg-[#E4E5E7]" />

            {/* Share row */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-5">
              <div className="h-3 w-28 animate-pulse rounded-sm bg-black/10" />
              <div className="flex gap-2">
                <div className="h-9 w-9 animate-pulse border border-black/10 bg-white" />
                <div className="h-9 w-9 animate-pulse border border-black/10 bg-white" />
                <div className="h-9 w-9 animate-pulse border border-black/10 bg-white" />
                <div className="h-9 w-9 animate-pulse border border-black/10 bg-white" />
              </div>
            </div>

            {/* Highlighted excerpt */}
            <div className="mt-7 border-l-[3px] border-[#D52B2B] bg-white px-5 py-5 sm:px-7 sm:py-6">
              <div className="mb-3 h-2 w-16 animate-pulse rounded-sm bg-[#D52B2B]/20" />
              <div className="space-y-2.5">
                <div className="h-4 w-full animate-pulse rounded-sm bg-black/[0.07] sm:h-5" />
                <div className="h-4 w-[94%] animate-pulse rounded-sm bg-black/[0.07] sm:h-5" />
                <div className="h-4 w-[72%] animate-pulse rounded-sm bg-black/[0.07] sm:h-5" />
              </div>
            </div>

            {/* Article body */}
            <div className="mx-auto mt-9 max-w-[760px] space-y-5 sm:mt-11">
              <div className="space-y-2.5">
                <div className="h-4 w-full animate-pulse rounded-sm bg-black/[0.06] sm:h-5" />
                <div className="h-4 w-full animate-pulse rounded-sm bg-black/[0.06] sm:h-5" />
                <div className="h-4 w-[91%] animate-pulse rounded-sm bg-black/[0.06] sm:h-5" />
                <div className="h-4 w-[76%] animate-pulse rounded-sm bg-black/[0.06] sm:h-5" />
              </div>

              <div className="h-7 w-[62%] animate-pulse rounded-sm bg-black/10 sm:h-8" />

              <div className="space-y-2.5">
                <div className="h-4 w-full animate-pulse rounded-sm bg-black/[0.06] sm:h-5" />
                <div className="h-4 w-full animate-pulse rounded-sm bg-black/[0.06] sm:h-5" />
                <div className="h-4 w-[94%] animate-pulse rounded-sm bg-black/[0.06] sm:h-5" />
                <div className="h-4 w-[83%] animate-pulse rounded-sm bg-black/[0.06] sm:h-5" />
              </div>

              <div className="h-7 w-[48%] animate-pulse rounded-sm bg-black/10 sm:h-8" />
              <div className="space-y-2.5">
                <div className="h-4 w-full animate-pulse rounded-sm bg-black/[0.06] sm:h-5" />
                <div className="h-4 w-[96%] animate-pulse rounded-sm bg-black/[0.06] sm:h-5" />
                <div className="h-4 w-[72%] animate-pulse rounded-sm bg-black/[0.06] sm:h-5" />
              </div>
            </div>
          </article>

          {/* Right sidebar */}
          <aside className="space-y-6 lg:sticky lg:top-6">
            {["RELATED NEWS", "MOST READ"].map((heading) => (
              <section key={heading} className="border border-black/[0.08] bg-white p-5 sm:p-6">
                <div className="flex items-center justify-between border-b-2 border-[#D52B2B] pb-3">
                  <div className="h-3 w-28 animate-pulse rounded-sm bg-black/15" />
                  <div className="h-3 w-5 animate-pulse rounded-sm bg-black/10" />
                </div>
                <div className="divide-y divide-black/[0.08]">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className="flex gap-3 py-4">
                      <div className="mt-0.5 h-4 w-4 shrink-0 animate-pulse rounded-sm bg-[#D52B2B]/15" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3 w-full animate-pulse rounded-sm bg-black/10" />
                        <div className="h-3 w-[88%] animate-pulse rounded-sm bg-black/10" />
                        <div className="h-3 w-[64%] animate-pulse rounded-sm bg-black/10" />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}

            {/* Follow / newsletter panel */}
            <section className="border border-black/[0.08] bg-white p-5 sm:p-6">
              <div className="mx-auto h-2 w-20 animate-pulse rounded-sm bg-black/10" />
              <div className="mt-4 flex justify-center gap-3">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="h-9 w-9 animate-pulse rounded-full bg-black/10" />
                ))}
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
