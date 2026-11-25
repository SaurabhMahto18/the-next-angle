import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import AdminAIStudio from "../../AdminAIStudio";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default function AdminAIStudioPage() {
  return (
    <main className="min-h-screen bg-[#F7F6F2] px-3 py-5 text-[#171717] sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-[1440px]">
        <Link
          href="/admin/articles"
          className="mb-5 inline-flex min-h-10 items-center gap-2 border border-[#E7E4DC] bg-white px-3 text-[9px] font-black uppercase tracking-[0.12em] text-[#666] transition hover:border-[#D52B2B] hover:text-[#D52B2B]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Articles
        </Link>
        <AdminAIStudio />
        <footer className="mt-7 flex flex-wrap justify-between gap-2 border-t border-[#E7E4DC] pt-4 text-[8px] font-bold uppercase tracking-[0.16em] text-[#AAA69C]">
          <span>The Next Angle</span><span>AI-assisted · Human-edited</span>
        </footer>
      </div>
    </main>
  );
}
