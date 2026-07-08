import '@/styles/globals.css';

export default function RootNotFound() {
  return (
    <html lang="en">
      <body className="min-h-screen bg-bg font-sans text-text antialiased">
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6">
          <h1 className="text-2xl font-semibold">404 — Page not found</h1>
          <p className="text-sm text-text-secondary">
            The page you are looking for does not exist.
          </p>
        </div>
      </body>
    </html>
  );
}
