const stack = ["React 19", "TypeScript", "Vite", "Tailwind CSS 4", "Cloudflare Workers"] as const;

export default function App() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-slate-950 px-5 py-10 text-slate-100 antialiased">
      <section className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl shadow-black/40 sm:p-8">
        <p className="text-xs font-semibold tracking-widest text-sky-400 uppercase">
          Template ready
        </p>
        <h1 className="mt-3 text-2xl font-bold tracking-tight break-words sm:text-3xl">
          react-cf-template
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          Your React SPA is running locally with Vite. Edit{" "}
          <code className="rounded bg-slate-800 px-1.5 py-0.5 text-xs text-sky-300">
            src/App.tsx
          </code>{" "}
          to get started.
        </p>
        <ul className="mt-6 flex flex-wrap gap-2">
          {stack.map((item) => (
            <li
              key={item}
              className="rounded-full border border-slate-700 bg-slate-800/60 px-3 py-1 text-xs font-medium text-slate-300"
            >
              {item}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
