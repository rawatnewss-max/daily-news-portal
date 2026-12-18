import { Header } from "./Header";
import { Footer } from "./Footer";
import { BreakingTicker } from "./BreakingTicker";
import { MobileBottomNav } from "./MobileBottomNav";

export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="reader">
      <a className="skip-news" href="#news-main">सीधे खबरों पर जाएँ</a>
      <Header />
      <BreakingTicker />
      <main id="news-main">{children}</main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}
