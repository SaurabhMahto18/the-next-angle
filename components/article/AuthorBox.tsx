import Image from "next/image";
import Link from "next/link";

type AuthorBoxProps = {
  name: string;
  slug?: string | null;
  avatarUrl?: string | null;
};

export default function AuthorBox({
  name,
  slug,
  avatarUrl,
}: AuthorBoxProps) {
  const content = (
    <div className="flex items-center gap-4">
      <div className="relative h-14 w-14 shrink-0 overflow-hidden bg-black/5">
        {avatarUrl ? (
          <Image
            src={avatarUrl}
            alt={name}
            fill
            sizes="56px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-black text-xs font-bold text-white">
            {name.charAt(0).toUpperCase()}
          </div>
        )}
      </div>

      <div>
        <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-black/45">
          Written By
        </p>

        <h3 className="mt-1 text-[15px] font-bold text-black transition-colors group-hover:text-[#F22B2B]">
          {name}
        </h3>

        <p className="mt-1 text-[10px] text-black/50">
          View author profile →
        </p>
      </div>
    </div>
  );

  if (slug) {
    return (
      <Link
        href={`/author/${slug}`}
        className="group block border-t border-black/15 pt-5 transition-opacity hover:opacity-90"
      >
        {content}
      </Link>
    );
  }

  return (
    <div className="border-t border-black/15 pt-5">
      {content}
    </div>
  );
}