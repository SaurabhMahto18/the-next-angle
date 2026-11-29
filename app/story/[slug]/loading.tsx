export default function StoryLoading() {
  return (
    <main className="min-h-screen overflow-x-clip bg-[#F3F4F6] text-[#171717]">
      <div className="mx-auto max-w-[1320px] px-3 py-4 sm:px-5 sm:py-5 lg:px-6 lg:py-6">
        {/* Breadcrumb */}
        <div className="mb-3 flex items-center gap-2">
          <div className="h-3 w-10 animate-pulse rounded-none bg-black/10" />
          <div className="h-2.5 w-1.5 animate-pulse rounded-none bg-black/15" />
          <div className="h-3 w-24 animate-pulse rounded-none bg-black/10" />
        </div>

        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px] xl:gap-9">
          {/* Main article column */}
          <article className="w-full min-w-0">
            {/* Category & sub-badges */}
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <div className="h-7 w-28 animate-pulse rounded-none bg-[#D52B2B]/20" />
              <div className="h-7 w-24 animate-pulse rounded-none border border-[#D9DCE1] bg-white" />
            </div>

            {/* Headline */}
            <div className="space-y-2.5">
              <div className="h-8 w-full animate-pulse rounded-none bg-black/15 sm:h-10" />
              <div className="h-8 w-[92%] animate-pulse rounded-none bg-black/15 sm:h-10" />
              <div className="h-8 w-[66%] animate-pulse rounded-none bg-black/15 sm:h-10" />
            </div>

            {/* Subtitle */}
            <div className="mt-3 space-y-2">
              <div className="h-4 w-[95%] animate-pulse rounded-none bg-black/[0.08]" />
              <div className="h-4 w-[80%] animate-pulse rounded-none bg-black/[0.08]" />
            </div>

            {/* Author and publishing details */}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[#D9DCE1] pb-3">
              <div className="h-3.5 w-44 animate-pulse rounded-none bg-black/10" />
              <div className="h-3.5 w-36 animate-pulse rounded-none bg-black/10" />
              <div className="h-3.5 w-20 animate-pulse rounded-none bg-black/10" />
            </div>

            {/* Hero image */}
            <div className="mt-4 aspect-[16/9] w-full animate-pulse overflow-hidden rounded-none bg-[#E5E7EB]" />

            {/* Share row */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-b border-[#D9DCE1] pb-3">
              <div className="h-3 w-28 animate-pulse rounded-none bg-black/10" />
              <div className="flex gap-2">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-8 w-8 animate-pulse rounded-none border border-[#D9DCE1] bg-white"
                  />
                ))}
              </div>
            </div>

            {/* Highlighted excerpt */}
            <div className="relative mt-5 overflow-hidden rounded-none border-y border-[#D9DCE1] bg-white px-4 py-4 sm:px-6 sm:py-5">
              <div className="absolute inset-y-0 left-0 w-[4px] bg-[#D52B2B]" />
              <div className="mb-2.5 h-2.5 w-16 animate-pulse rounded-none bg-[#D52B2B]/20" />
              <div className="space-y-2">
                <div className="h-4 w-full animate-pulse rounded-none bg-black/[0.08]" />
                <div className="h-4 w-[93%] animate-pulse rounded-none bg-black/[0.08]" />
                <div className="h-4 w-[74%] animate-pulse rounded-none bg-black/[0.08]" />
              </div>
            </div>

            {/* Article body */}
            <div className="mt-6 space-y-5">
              <div className="space-y-2">
                <div className="h-4 w-full animate-pulse rounded-none bg-black/[0.07]" />
                <div className="h-4 w-full animate-pulse rounded-none bg-black/[0.07]" />
                <div className="h-4 w-[92%] animate-pulse rounded-none bg-black/[0.07]" />
                <div className="h-4 w-[78%] animate-pulse rounded-none bg-black/[0.07]" />
              </div>

              <div className="h-6 w-[58%] animate-pulse rounded-none bg-black/10" />

              <div className="space-y-2">
                <div className="h-4 w-full animate-pulse rounded-none bg-black/[0.07]" />
                <div className="h-4 w-full animate-pulse rounded-none bg-black/[0.07]" />
                <div className="h-4 w-[94%] animate-pulse rounded-none bg-black/[0.07]" />
                <div className="h-4 w-[82%] animate-pulse rounded-none bg-black/[0.07]" />
              </div>

              <div className="h-6 w-[46%] animate-pulse rounded-none bg-black/10" />

              <div className="space-y-2">
                <div className="h-4 w-full animate-pulse rounded-none bg-black/[0.07]" />
                <div className="h-4 w-[96%] animate-pulse rounded-none bg-black/[0.07]" />
                <div className="h-4 w-[70%] animate-pulse rounded-none bg-black/[0.07]" />
              </div>
            </div>
          </article>

          {/* Right sidebar */}
          <aside className="w-full min-w-0 space-y-6 lg:sticky lg:top-5 lg:w-[340px] lg:self-start">
            {["MORE TO READ", "RELATED STORIES"].map((heading) => (
              <section
                key={heading}
                className="rounded-none border border-[#E0E3E8] bg-white p-4 sm:p-5"
              >
                <div className="flex items-center justify-between border-b-2 border-[#D52B2B] pb-2">
                  <div className="h-3 w-28 animate-pulse rounded-none bg-black/15" />
                  <div className="h-3 w-12 animate-pulse rounded-none bg-black/10" />
                </div>
                <div className="divide-y divide-[#E8E8E8]">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div
                      key={index}
                      className="grid grid-cols-[20px_1fr] gap-2 py-2.5 first:pt-2 last:pb-0"
                    >
                      <div className="mt-0.5 h-3.5 w-4 animate-pulse rounded-none bg-[#D52B2B]/20" />
                      <div className="space-y-1.5">
                        <div className="h-3.5 w-full animate-pulse rounded-none bg-black/10" />
                        <div className="h-3.5 w-[86%] animate-pulse rounded-none bg-black/10" />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </aside>
        </div>
      </div>
    </main>
  );
}