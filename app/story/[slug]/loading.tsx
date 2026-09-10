export default function StoryLoading() {
  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#0A0A0A]">
      <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 lg:px-10 lg:py-20">

        {/* Article header */}

        <div className="mx-auto max-w-5xl">

          <div className="h-3 w-28 animate-pulse bg-[#F22B2B]/20" />

          <div className="mt-7 space-y-3">
            <div className="h-12 w-full animate-pulse bg-[#0A0A0A]/10 sm:h-16" />
            <div className="h-12 w-4/5 animate-pulse bg-[#0A0A0A]/10 sm:h-16" />
          </div>

          <div className="mt-7 h-5 w-3/4 animate-pulse bg-[#0A0A0A]/5" />

          {/* Meta */}

          <div className="mt-8 flex gap-4">
            <div className="h-3 w-24 animate-pulse bg-[#0A0A0A]/10" />
            <div className="h-3 w-20 animate-pulse bg-[#0A0A0A]/10" />
            <div className="h-3 w-24 animate-pulse bg-[#0A0A0A]/10" />
          </div>

        </div>

        {/* Cover */}

        <div className="mx-auto mt-12 aspect-[16/8] max-w-6xl animate-pulse bg-[#E8E5DE] lg:mt-16" />

        {/* Article body */}

        <div className="mx-auto mt-12 max-w-3xl space-y-5 lg:mt-16">

          <div className="h-5 w-full animate-pulse bg-[#0A0A0A]/5" />
          <div className="h-5 w-full animate-pulse bg-[#0A0A0A]/5" />
          <div className="h-5 w-11/12 animate-pulse bg-[#0A0A0A]/5" />

          <div className="h-8 w-2/3 animate-pulse bg-[#0A0A0A]/10" />

          <div className="h-5 w-full animate-pulse bg-[#0A0A0A]/5" />
          <div className="h-5 w-full animate-pulse bg-[#0A0A0A]/5" />
          <div className="h-5 w-4/5 animate-pulse bg-[#0A0A0A]/5" />

        </div>

      </div>
    </main>
  );
}