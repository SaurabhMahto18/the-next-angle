import Link from "next/link";

export default function RelatedReading() {
  return (
    <section className="border-t border-gray-300 pt-10">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-red-600">
            Continue Reading
          </p>

          <h2 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            Related Reading
          </h2>
        </div>

        <Link
          href="/"
          className="hidden text-sm font-semibold text-gray-600 transition hover:text-red-600 sm:block"
        >
          View all articles →
        </Link>
      </div>

      <div className="rounded-sm border border-dashed border-gray-300 bg-white px-6 py-10 text-center">
        <p className="font-serif text-xl text-gray-700">
          Related articles will appear here.
        </p>

        <p className="mt-2 text-sm text-gray-500">
          They will be loaded automatically after articles are connected to the CMS.
        </p>
      </div>

      <Link
        href="/"
        className="mt-8 inline-block text-sm font-semibold text-gray-600 transition hover:text-red-600 sm:hidden"
      >
        View all articles →
      </Link>
    </section>
  );
}