import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const NotFoundPage = () => {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#09090b] px-5 text-zinc-100">
      <div className="text-center">
        <p className="text-sm font-semibold tracking-[0.3em] text-sky-400">
          ERROR 404
        </p>

        <h1 className="mt-4 text-7xl font-bold tracking-tight">404</h1>

        <h2 className="mt-4 text-xl font-semibold">
          Page not found
        </h2>

        <p className="mt-2 text-sm text-zinc-500">
          The page you're looking for doesn't exist.
        </p>

        <Link
          to="/dashboard"
          className="mt-7 inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-sky-400"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>
      </div>
    </main>
  );
};

export default NotFoundPage;