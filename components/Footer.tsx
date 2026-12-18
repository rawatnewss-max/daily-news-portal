import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { getSiteSettings } from "@/lib/data";
import { Logo } from "./Logo";
import { VisitorCounter } from "./VisitorCounter";

export async function Footer() {
  const site = await getSiteSettings();
  return (
    <footer className="reader-footer">
      <div className="wrap">
        <div className="footer-top">
          <div>
            <Link href="/" className="footer-logo"><Logo/></Link>
            <p>{site.tagline}</p>
          </div>
          <nav aria-label="उपयोगी लिंक">
            <Link href="/latest">ताज़ा खबरें</Link>
            <Link href="/category/ajmer">अजमेर</Link>
            <Link href="/category/world">दुनिया</Link>
            <Link href="/search">खोजें</Link>
            <Link href="/photo-credits">तस्वीरों का श्रेय</Link>
            <Link href="/admin/login">एडमिन लॉगिन</Link>
          </nav>
          <div className="footer-info">
            {site.contact_phone && <a href={"tel:" + site.contact_phone.replace(/[^\d+]/g, "")}><Phone size={16}/>{site.contact_phone}</a>}
            {site.contact_email && <a href={"mailto:" + site.contact_email}><Mail size={16}/>{site.contact_email}</a>}
            <VisitorCounter />
          </div>
        </div>
        <div className="copyright">© {new Date().getFullYear()} {site.site_name} · सर्वाधिकार सुरक्षित</div>
      </div>
    </footer>
  );
}
