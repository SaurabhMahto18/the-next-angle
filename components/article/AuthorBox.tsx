import Link from "next/link";
import Image from "next/image";

interface AuthorBoxProps {
  name: string;
  slug?: string | null;
  avatarUrl?: string | null;
}

export default function AuthorBox({
  name,
  slug,
  avatarUrl,
}: AuthorBoxProps) {
  const authorContent = (
    <div className="flex flex-col gap-5 border border-black/10 bg-white p-6 sm:flex-row sm:items-center sm:p-7">
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full bg-[#F7F5F0]">
        {avatarUrl ? (
          <Image
            src={avatarUrl}
            alt={name}
            fill
            className="object-cover"
            sizes="80px"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-[#F22B2B]">
            {name.charAt(0).toUpperCase()}
          </div>
        )}
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F22B2B]">
          Written by
        </p>

        <h3 className="mt-1 text-xl font-bold tracking-tight text-[#0A0A0A]">
          {name}
        </h3>

        <p className="mt-2 text-sm leading-6 text-[#666666]">
          Exploring ideas, current affairs and stories from a different
          perspective.
        </p>

        {slug && (
          <span className="mt-3 inline-block text-sm font-semibold text-[#0A0A0A]">
            View author profile →
          </span>
        )}
      </div>
    </div>
  );

  if (slug) {
    return (
      <Link
        href={`/author/${slug}`}
        className="group block transition hover:-translate-y-0.5"
      >
        {authorContent}
      </Link>
    );
  }

  return authorContent;
}