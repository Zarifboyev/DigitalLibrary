import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";

const initialProfile = {
  firstName: "Javohir",
  lastName: "Zarifboyev",
  email: "",
  phone: "",
};

export default function DashboardPage() {
  const [profile, setProfile] = useState(initialProfile);
  const [saved, setSaved] = useState(false);
  const [reservationAlerts, setReservationAlerts] = useState(true);
  const [returnReminders, setReturnReminders] = useState(true);
  const [language, setLanguage] = useState<"uz" | "en">("uz");

  function updateProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved(true);
  }

  function updateField(field: keyof typeof initialProfile, value: string) {
    setSaved(false);
    setProfile((current) => ({ ...current, [field]: value }));
  }

  return (
    <div className="page-wrap py-8 sm:py-10">
      <p className="eyebrow"><Link to="/books">Katalog</Link><span className="px-2">/</span>Profil va sozlamalar</p>
      <h1 className="page-title mt-3">Profil va sozlamalar</h1>
      <p className="mt-2 text-sm text-muted">Shaxsiy ma’lumotlar va kutubxona sozlamalarini boshqaring.</p>

      <div className="mt-7 grid items-start gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="card p-5">
          <div className="flex items-center gap-4 lg:flex-col lg:gap-2 lg:text-center">
            <img
              src="/assets/profile-portrait.jpg"
              alt="Javohir Zarifboyev"
              width="80"
              height="80"
              className="h-16 w-16 rounded-full object-cover lg:mt-2 lg:h-20 lg:w-20"
            />
            <div>
              <p className="font-semibold text-ink">Javohir Zarifboyev</p>
              <p className="mt-1 text-xs text-muted">Talaba</p>
            </div>
          </div>
          <button type="button" className="btn-secondary mt-4 w-full justify-center text-xs">Rasmni o‘zgartirish</button>
          <nav className="mt-5 flex gap-1 overflow-x-auto lg:flex-col" aria-label="Kabinet sozlamalari">
            {["Shaxsiy ma’lumotlar", "Bildirishnomalar", "Xavfsizlik", "Til va ko‘rinish"].map((item, index) => (
              <a
                href={`#${["shaxsiy-malumotlar", "bildirishnomalar", "xavfsizlik", "til"][index]}`}
                key={item}
                className={`shrink-0 rounded-lg px-3 py-3 text-xs font-medium lg:text-sm ${
                  index === 0 ? "bg-tint font-semibold text-brand" : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                {item}
              </a>
            ))}
          </nav>
          <div className="mt-5 hidden border-t border-line pt-4 lg:block">
            <a href="mailto:yordam@kitob.uz" className="block px-3 py-2 text-sm text-muted">Yordam markazi</a>
            <Link to="/login" className="block px-3 py-2 text-sm font-medium text-red-700">Hisobdan chiqish →</Link>
          </div>
        </aside>

        <div className="space-y-5">
          <section id="shaxsiy-malumotlar" className="card p-5 sm:p-7">
            <h2 className="text-lg font-semibold text-ink">Shaxsiy ma’lumotlar</h2>
            <p className="mt-1 text-xs text-muted">Profilingizdagi ma’lumotlarni yangilang.</p>
            <form onSubmit={updateProfile} className="mt-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="form-field">
                  Ism
                  <input value={profile.firstName} onChange={(event) => updateField("firstName", event.target.value)} required />
                </label>
                <label className="form-field">
                  Familiya
                  <input value={profile.lastName} onChange={(event) => updateField("lastName", event.target.value)} required />
                </label>
                <label className="form-field">
                  Email manzili
                  <input type="email" placeholder="Email manzilingizni kiriting" value={profile.email} onChange={(event) => updateField("email", event.target.value)} />
                </label>
                <label className="form-field">
                  Telefon raqami
                  <input type="tel" placeholder="+998 __ ___ __ __" value={profile.phone} onChange={(event) => updateField("phone", event.target.value)} />
                </label>
              </div>
              <p className="mt-3 text-xs text-muted">Email va telefon — kutubxona xabarnomalari uchun.</p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button type="submit" className="btn-primary">O‘zgarishlarni saqlash</button>
                <button type="button" onClick={() => { setProfile(initialProfile); setSaved(false); }} className="btn-secondary">Bekor qilish</button>
                {saved && <span role="status" className="text-xs font-medium text-emerald-700">O‘zgarishlar saqlandi.</span>}
              </div>
            </form>
          </section>

          <section id="bildirishnomalar" className="card p-5 sm:p-7">
            <h2 className="text-lg font-semibold text-ink">Bildirishnomalar va til</h2>
            <div className="mt-5 grid gap-6 md:grid-cols-[1fr_220px]">
              <div className="space-y-5">
                <ToggleSetting
                  checked={reservationAlerts}
                  description="Kitobingiz tayyor bo‘lganda xabar oling."
                  label="Bron holati haqida xabarlar"
                  onChange={() => setReservationAlerts(!reservationAlerts)}
                />
                <ToggleSetting
                  checked={returnReminders}
                  description="Qaytarish muddati yaqinlashganda eslatma oling."
                  label="Qaytarish eslatmalari"
                  onChange={() => setReturnReminders(!returnReminders)}
                />
              </div>
              <div id="til" className="rounded-xl bg-canvas p-4">
                <h3 className="text-sm font-semibold text-ink">Interfeys tili</h3>
                <p className="mt-1 text-xs text-muted">O‘zingizga qulay tilni tanlang.</p>
                <div className="mt-4 flex gap-2">
                  <button type="button" onClick={() => setLanguage("uz")} aria-pressed={language === "uz"} className={`rounded-lg px-3 py-2 text-xs font-semibold ${language === "uz" ? "bg-brand text-white" : "border border-line bg-white text-brand"}`}>O‘zbekcha</button>
                  <button type="button" onClick={() => setLanguage("en")} aria-pressed={language === "en"} className={`rounded-lg px-3 py-2 text-xs font-semibold ${language === "en" ? "bg-brand text-white" : "border border-line bg-white text-brand"}`}>EN / RU</button>
                </div>
              </div>
            </div>
          </section>

          <section id="xavfsizlik" className="card flex flex-wrap items-center justify-between gap-4 p-5 sm:p-7">
            <div>
              <h2 className="text-lg font-semibold text-ink">Hisob xavfsizligi</h2>
              <p className="mt-1 text-xs text-muted">Hisobingizni himoyalash uchun parolingizni yangilab turing.</p>
            </div>
            <Link to="/login" className="btn-secondary">Parolni o‘zgartirish</Link>
          </section>

          <section className="card p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-ink">Hozir o‘qiyotganlarim</h2>
                <p className="mt-1 text-xs text-muted">Shaxsiy kabinetingizdagi joriy kitoblar.</p>
              </div>
              <Link to="/books" className="text-xs font-semibold text-brand">Yana kitob topish →</Link>
            </div>
            <div className="mt-4 flex items-center gap-4 rounded-lg bg-canvas p-4">
              <span className="book-cover book-cover--blue h-20 w-14 shrink-0 rounded-md"><span className="book-cover__title text-[9px]">O‘tkan kunlar</span></span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">O‘tkan kunlar</p>
                <p className="mt-1 text-xs text-muted">Abdulla Qodiriy</p>
                <p className="mt-2 text-xs font-medium text-amber-700">Qaytarish: 18-dekabr</p>
              </div>
              <Link to="/books/days-gone-by" className="hidden text-xs font-semibold text-brand sm:block">Batafsil</Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

type ToggleSettingProps = {
  checked: boolean;
  description: string;
  label: string;
  onChange: () => void;
};

function ToggleSetting({ checked, description, label, onChange }: ToggleSettingProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-ink">{label}</p>
        <p className="mt-1 text-xs text-muted">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onChange}
        className={`relative h-[26px] w-[44px] shrink-0 rounded-full transition-colors ${checked ? "bg-transparent" : "bg-slate-300"}`}
      >
        {checked ? (
          <img src="/assets/notification-switch.svg" alt="" width="44" height="26" />
        ) : (
          <span className="absolute left-[3px] top-[3px] h-5 w-5 rounded-full bg-white shadow-sm" />
        )}
      </button>
    </div>
  );
}
