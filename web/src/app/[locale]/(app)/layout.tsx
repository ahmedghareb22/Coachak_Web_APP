import { Header } from '@/components/layout/header';
import { Sidebar } from '@/components/layout/sidebar';
import { MobileNav } from '@/components/layout/mobile-nav';
import { Footer } from '@/components/layout/footer';
import { RouteGuard } from '@/lib/auth/route-guard';

export default function AppShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RouteGuard>
      <div className="flex min-h-screen flex-col">
        <Header />
        <div className="flex flex-1">
          <Sidebar />
          <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 pb-24 md:px-6 lg:pb-6">
            {children}
          </main>
        </div>
        <Footer />
        <MobileNav />
      </div>
    </RouteGuard>
  );
}
