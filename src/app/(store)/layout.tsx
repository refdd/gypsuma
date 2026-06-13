import { Footer } from "@/components/store/footer";
import { Header } from "@/components/store/header";
import { Toast } from "@/components/store/toast";

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-cream text-ink">
      <Header />
      <div className="flex-1">{children}</div>
      <Footer />
      <Toast />
    </div>
  );
}
