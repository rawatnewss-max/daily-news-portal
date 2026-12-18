import Link from "next/link";
import { ArrowRight, Globe2, MapPin, Newspaper, Radio } from "lucide-react";

const icons = { world: Globe2, ajmer: MapPin, latest: Radio, news: Newspaper };

export function SectionTitle({ children, href, icon = "news" }: {
  children: React.ReactNode; href?: string; icon?: keyof typeof icons;
}) {
  const Icon = icons[icon];
  return (
    <div className="section-heading">
      <h2><Icon size={23} strokeWidth={2.5} aria-hidden="true"/>{children}</h2>
      <span/>
      {href && <Link href={href}>सभी देखें <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true"/></Link>}
    </div>
  );
}
