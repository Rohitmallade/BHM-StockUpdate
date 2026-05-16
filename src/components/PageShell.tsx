import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

type Props = {
  title: string;
  subtitle?: string;
  badge?: string;
  homeHref?: string;
  showProductsLink?: boolean;
  children: React.ReactNode;
  narrow?: boolean;
};

export function PageShell({
  title,
  subtitle,
  badge,
  homeHref,
  showProductsLink,
  children,
  narrow,
}: Props) {
  return (
    <div className="bakery-grain flex min-h-full flex-col">
      <Header
        title={title}
        subtitle={subtitle}
        badge={badge}
        homeHref={homeHref}
        showProductsLink={showProductsLink}
      />
      <main
        className={`mx-auto w-full flex-1 px-4 py-8 sm:px-6 ${
          narrow ? "max-w-2xl" : "max-w-6xl"
        }`}
      >
        {children}
      </main>
      <Footer />
    </div>
  );
}
