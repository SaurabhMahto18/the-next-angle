"use client";

import { FormEvent, useState } from "react";

export default function NewArticlePage() {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [featuredImage, setFeaturedImage] = useState<File | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    console.log({
      title,
      category,
      excerpt,
      content,
      featuredImage,
    });

    alert("Article form submitted. Backend will be connected next.");
  }

  return (
    <main className="min-h-screen bg-[#f8f7f4] px-5 py-10 text-[#171717] sm:px-8 lg:px-12">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-10">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-red-600">
            Admin Dashboard
          </p>

          <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
            Create New Article
          </h1>

          <p className="mt-3 text-gray-600">
            Create and publish a new article for The Next Angle.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-8 rounded-sm border border-gray-200 bg-white p-6 shadow-sm sm:p-8"
        >
          {/* Title */}
          <div>
            <label
              htmlFor="title"
              className="mb-2 block text-sm font-semibold"
            >
              Article Title
            </label>

            <input
              id="title"
              type="text"
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Enter article title"
              className="w-full border border-gray-300 bg-white px-4 py-3 outline-none transition focus:border-red-600"
            />
          </div>

          {/* Category */}
          <div>
            <label
              htmlFor="category"
              className="mb-2 block text-sm font-semibold"
            >
              Category
            </label>

            <select
              id="category"
              required
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="w-full border border-gray-300 bg-white px-4 py-3 outline-none transition focus:border-red-600"
            >
              <option value="">Select category</option>
              <option value="Culture">Culture</option>
              <option value="Technology">Technology</option>
              <option value="Ideas">Ideas</option>
              <option value="Society">Society</option>
              <option value="Politics">Politics</option>
              <option value="Lifestyle">Lifestyle</option>
            </select>
          </div>

          {/* Excerpt */}
          <div>
            <label
              htmlFor="excerpt"
              className="mb-2 block text-sm font-semibold"
            >
              Short Description
            </label>

            <textarea
              id="excerpt"
              required
              rows={3}
              value={excerpt}
              onChange={(event) => setExcerpt(event.target.value)}
              placeholder="Write a short description of the article"
              className="w-full resize-y border border-gray-300 bg-white px-4 py-3 outline-none transition focus:border-red-600"
            />
          </div>

          {/* Featured Image */}
          <div>
            <label
              htmlFor="featuredImage"
              className="mb-2 block text-sm font-semibold"
            >
              Featured Image
            </label>

            <input
              id="featuredImage"
              type="file"
              required
              accept="image/png,image/jpeg,image/webp"
              onChange={(event) =>
                setFeaturedImage(event.target.files?.[0] || null)
              }
              className="block w-full border border-gray-300 bg-white px-4 py-3 text-sm"
            />

            {featuredImage && (
              <p className="mt-2 text-sm text-gray-500">
                Selected: {featuredImage.name}
              </p>
            )}
          </div>

          {/* Content */}
          <div>
            <label
              htmlFor="content"
              className="mb-2 block text-sm font-semibold"
            >
              Article Content
            </label>

            <textarea
              id="content"
              required
              rows={16}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Write your complete article here..."
              className="w-full resize-y border border-gray-300 bg-white px-4 py-3 font-serif text-lg leading-relaxed outline-none transition focus:border-red-600"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="bg-red-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-red-700"
          >
            Save Article
          </button>
        </form>
      </div>
    </main>
  );
}