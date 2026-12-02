import { FormEvent, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import BookCard from "../components/BookCard";
import { books, categories } from "../data/books";

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const activeCategory = searchParams.get("category") ?? "Barchasi";
  const [search, setSearch] = useState(query);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sort, setSort] = useState("popular");

  const filteredBooks = useMemo(() => {
    const normalizedQuery = query.toLocaleLowerCase();
    return books
      .filter((book) => {
        const matchesQuery =
          !normalizedQuery ||
          `${book.title} ${book.author} ${book.category}`.toLocaleLowerCase().includes(normalizedQuery);
        const matchesCategory = activeCategory === "Barchasi" || book.category === activeCategory;
        return matchesQuery && matchesCategory && (!availableOnly || book.available);
      })
      .sort((a, b) => (sort === "title" ? a.title.localeCompare(b.title) : b.rating.localeCompare(a.rating)));
  }, [activeCategory, availableOnly, query, sort]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextParams = new URLSearchParams(searchParams);
    if (search.trim()) nextParams.set("q", search.trim());
    else nextParams.delete("q");
    setSearchParams(nextParams);
  }

  function chooseCategory(category: string) {
    const nextParams = new URLSearchParams(searchParams);
    if (category === "Barchasi") nextParams.delete("category");
    else nextParams.set("category", category);
    setSearchParams(nextParams);
  }

  return (
    <div className="page-wrap py-8 sm:py-10">
      <div className="mb-8">
        <p className="eyebrow"><Link to="/">Bosh sahifa</Link> <span className="px-2">/</span> Katalog</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="page-title">Kitoblar katalogi</h1>
            <p className="mt-2 text-sm text-muted">O‘qish uchun keyingi sevimli kitobingizni toping.</p>
          </div>
          <span className="text-sm text-muted">{filteredBooks.length} ta kitob</span>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="card p-5">
          <h2 className="font-semibold text-ink">Filtrlar</h2>
          <p className="mb-3 mt-5 text-xs font-semibold uppercase tracking-wide text-muted">Kategoriya</p>
          <div className="flex flex-wrap gap-2 lg:flex-col">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => chooseCategory(category)}
                aria-pressed={activeCategory === category}
                className={`rounded-lg px-3 py-2 text-left text-xs font-medium transition ${
                  activeCategory === category ? "bg-tint text-brand" : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
          <label className="mt-5 flex cursor-pointer items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(event) => setAvailableOnly(event.target.checked)}
              className="h-4 w-4 accent-brand"
            />
            Faqat mavjud kitoblar
          </label>
        </aside>

        <section>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row">
            <form onSubmit={submitSearch} role="search" className="flex min-h-11 flex-1 items-center gap-3 rounded-lg border border-line bg-white px-3.5">
              <img src="/assets/search.svg" alt="" width="20" height="20" />
              <input
                aria-label="Katalogdan qidirish"
                className="min-w-0 flex-1 text-sm outline-none placeholder:text-slate-400"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Kitob nomi yoki muallif"
                value={search}
              />
              <button type="submit" className="text-xs font-semibold text-brand">Qidirish</button>
            </form>
            <label className="flex min-h-11 items-center gap-2 rounded-lg border border-line bg-white px-3.5 text-xs text-muted">
              Saralash
              <select value={sort} onChange={(event) => setSort(event.target.value)} className="bg-transparent font-semibold text-ink outline-none">
                <option value="popular">Mashhurligi</option>
                <option value="title">Nomi bo‘yicha</option>
              </select>
            </label>
          </div>

          {filteredBooks.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredBooks.map((book) => <BookCard key={book.id} book={book} />)}
            </div>
          ) : (
            <div className="card px-6 py-14 text-center">
              <p className="text-lg font-semibold text-ink">Kitob topilmadi</p>
              <p className="mt-2 text-sm text-muted">Qidiruv so‘zini yoki tanlangan filtrlarni o‘zgartirib ko‘ring.</p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSearchParams({});
                }}
                className="mt-4 text-sm font-semibold text-brand"
              >
                Filtrlarni tozalash
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
