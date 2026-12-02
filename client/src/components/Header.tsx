import { FormEvent, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const primaryLinks = [
  { to: "/", label: "Bosh sahifa" },
  { to: "/books", label: "Katalog" },
  { to: "/dashboard", label: "Kitoblarim" },
];

const accountLinks = [
  { to: "/books", label: "Katalog" },
  { to: "/dashboard", label: "Kitoblarim" },
  { to: "/dashboard", label: "Bronlarim" },
  { to: "/dashboard", label: "Saqlangan kitoblar" },
  { to: "/dashboard", label: "Profil va sozlamalar" },
];

export default function Header() {
  const { user, error: authError } = useAuth();
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const search = query.trim();
    navigate(search ? `/books?q=${encodeURIComponent(search)}` : "/books");
  }

  function isCatalogLink(path: string) {
    return path === "/books" && location.pathname.startsWith("/books");
  }

  return (
    <header className="sticky top-0 z-30 bg-white">
      <div className="border-b border-line">
        <div className="mx-auto flex min-h-[72px] max-w-[1440px] items-center gap-6 px-5 lg:px-8">
          <Link to="/" className="flex shrink-0 items-center gap-3" aria-label="kitob. bosh sahifa">
            <span className="grid h-10 w-10 place-items-center rounded-[11px] bg-brand">
              <img src="/assets/book-mark.svg" alt="" width="22" height="22" />
            </span>
            <span className="text-[27px] font-bold leading-none tracking-tight text-ink">kitob.</span>
          </Link>

          <nav className="hidden items-center gap-6 xl:flex" aria-label="Asosiy navigatsiya">
            {primaryLinks.map((item) => (
              <NavLink
                end={item.to === "/"}
                key={item.label}
                to={item.to}
                className={({ isActive }) =>
                  `py-7 text-[13px] font-semibold transition-colors ${
                    (isActive || isCatalogLink(item.to)) && item.to !== "/"
                      ? "text-brand"
                      : isActive
                        ? "text-brand"
                        : "text-slate-500 hover:text-brand"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <form
            onSubmit={submitSearch}
            className="ml-auto hidden h-11 min-w-48 max-w-[420px] flex-1 items-center gap-3 rounded-[9px] border border-line bg-canvas px-3.5 md:flex"
            role="search"
          >
            <img src="/assets/search.svg" alt="" width="20" height="20" />
            <input
              aria-label="Kitob yoki muallifni qidirish"
              className="min-w-0 flex-1 bg-transparent text-xs font-medium text-ink outline-none placeholder:text-muted"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Kitoblar, mualliflar yoki ISBN bo‘yicha qidirish"
              value={query}
            />
            <button
              type="submit"
              className="rounded border border-line bg-white px-1.5 py-0.5 text-[10px] text-muted"
            >
              Enter
            </button>
          </form>

          <div className="hidden items-center gap-2 text-[11px] font-medium sm:flex">
            <button className="text-muted" type="button" aria-label="English">EN</button>
            <span className="text-slate-300">/</span>
            <button className="rounded-md bg-tint px-2 py-1.5 font-semibold text-brand" type="button" aria-current="true">UZ</button>
            <span className="text-slate-300">/</span>
            <button className="text-muted" type="button" aria-label="Русский">RU</button>
          </div>

          <div className="hidden items-center gap-4 sm:flex">
            {user ? (
              <>
                <span className="h-8 w-px bg-line" />
                <Link to="/dashboard" className="flex items-center gap-2.5">
                  <img
                    src="/assets/profile-portrait.jpg"
                    alt=""
                    className="h-10 w-10 rounded-full object-cover"
                    width="40"
                    height="40"
                  />
                  <span className="hidden leading-tight lg:block">
                    <span className="block text-[11px] font-semibold text-ink">{user.name}</span>
                    <span className="mt-1 block text-[10px] text-muted">{user.role === "ADMIN" ? "Administrator" : user.email}</span>
                  </span>
                  <img src="/assets/chevron.svg" alt="" width="16" height="16" />
                </Link>
              </>
            ) : <Link to="/login" className="btn-secondary px-3 py-2 text-xs">Kirish</Link>}
          </div>
          {!user && <Link to="/login" className="btn-secondary shrink-0 px-3 py-2 text-xs sm:hidden">Kirish</Link>}
        </div>
      </div>

      <nav className="border-b border-line bg-white" aria-label="Kutubxona navigatsiyasi">
        <div className="mx-auto flex max-w-[1440px] gap-1 overflow-x-auto px-5 py-1.5 lg:px-8">
          {accountLinks.map((item, index) => (
            <NavLink
              key={`${item.label}-${index}`}
              to={item.to}
              className={({ isActive }) => {
                const active =
                  (index === 0 && location.pathname.startsWith("/books")) ||
                  (index > 0 && location.pathname === "/dashboard" && index === 4) ||
                  (isActive && index === 0);
                return `shrink-0 rounded-lg px-4 py-2.5 text-xs font-medium transition-colors ${
                  active ? "bg-tint font-semibold text-brand" : "text-slate-500 hover:bg-slate-50"
                }`;
              }}
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
      {authError && <p role="alert" className="border-b border-red-100 bg-red-50 px-5 py-2 text-center text-xs text-red-800">{authError}</p>}
    </header>
  );
}
