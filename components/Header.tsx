import Link from "next/link";
import { MapPin, Search } from "lucide-react";
import { getCategories } from "@/lib/data";
import { Logo } from "./Logo";
import { HeaderMenu, TopicNav } from "./Navigation";
import { MetalRates } from "./MetalRates";

export async function Header() {
  const categories = await getCategories();
  const today = new Intl.DateTimeFormat("hi-IN", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata",
  }).format(new Date());

  return (
    <header className="masthead">
      <div className="wrap mast-inner">
        <HeaderMenu categories={categories} today={today} />
        <Link href="/" className="mast-brand" aria-label="Daily News Muhami होम"><Logo priority /></Link>
        <div className="edition">
          <b><MapPin size={16} aria-hidden="true" />अजमेर, राजस्थान</b>
          <span>{today}</span>
        </div>
        <MetalRates />
        <Link href="/search" className="tool mast-search" aria-label="खबर खोजें"><Search size={23} aria-hidden="true"/></Link>
        <TopicNav categories={categories}/>
      </div>
    </header>
  );
}
