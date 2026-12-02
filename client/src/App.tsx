import { Link, Route, Routes } from "react-router-dom";
import Footer from "./components/Footer";
import Header from "./components/Header";
import AuthPage from "./pages/AuthPage";
import BookDetailsPage from "./pages/BookDetailsPage";
import CatalogPage from "./pages/CatalogPage";
import DashboardPage from "./pages/DashboardPage";
import HomePage from "./pages/HomePage";

function NotFound() {
  return (
    <div className="page-wrap py-16">
      <div className="card px-6 py-12 text-center">
        <h1 className="page-title">Sahifa topilmadi</h1>
        <p className="mt-2 text-sm text-muted">So‘ralgan sahifa mavjud emas.</p>
        <Link to="/" className="btn-primary mt-6">Bosh sahifaga qaytish</Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Header />
      <main className="flex flex-1 flex-col">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books" element={<CatalogPage />} />
          <Route path="/books/:id" element={<BookDetailsPage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
