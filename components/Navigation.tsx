"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { ChevronRight, House, Menu, Search, X } from "lucide-react";
import { Logo } from "./Logo";

type Section = { slug: string; name: string };
function topics(categories: Section[]) {
  const first = ["ajmer", "rajasthan", "world"];
  const ordered = [...first.flatMap(slug => categories.filter(c => c.slug === slug)), ...categories.filter(c => !first.includes(c.slug))];
  return [
    { href: "/", label: "होम" },
    ...ordered.map(({ slug, name }) => ({ href: "/category/" + slug, label: slug === "world" ? "दुनिया" : name })),
  ];
}

export function TopicNav({ categories }: { categories: Section[] }) {
  const path = usePathname();
  const selected = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const item = selected.current;
    if (item && item.parentElement) {
      const strip = item.parentElement;
      strip.scrollLeft = item.offsetLeft - (strip.clientWidth - item.clientWidth) / 2;
    }
  }, [path]);

  return (
    <nav className="topics news-nav-scroll" aria-label="समाचार श्रेणियाँ">
      {topics(categories).map(({ href, label }) => (
        <Link key={href} href={href} ref={path === href ? selected : undefined} aria-current={path === href ? "page" : undefined}>
          {href === "/" && <House size={17} strokeWidth={2.35} aria-hidden="true"/>}
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function HeaderMenu({ categories, today }: { categories: Section[]; today: string }) {
  const panel = useRef<HTMLDialogElement>(null);
  const close = () => panel.current?.close();
  return (
    <>
      <button className="tool mast-menu" aria-haspopup="dialog" aria-label="मेन्यू खोलें" onClick={() => panel.current?.showModal()}><Menu size={25}/></button>
      <dialog ref={panel} className="reader-dialog menu-dialog" aria-label="साइट मेन्यू" onClick={e => { if (e.target === e.currentTarget) close(); }}>
        <div>
          <div className="dialog-heading">
            <Logo className="w-[132px]"/>
            <button className="tool" aria-label="मेन्यू बंद करें" onClick={close}><X/></button>
          </div>
          <p className="edition-date">अजमेर, राजस्थान · {today}</p>
          <form role="search" action="/search" className="news-search">
            <input name="q" type="search" required placeholder="खबर, गाँव या विषय खोजें" aria-label="खबर खोजें" />
            <button aria-label="खोजें"><Search size={20}/></button>
          </form>
          <nav aria-label="सभी अनुभाग">
            {[...topics(categories), {href: "/latest", label: "ताज़ा खबरें"}].map(({ href, label }) => (
              <Link key={href} href={href} onClick={close}>{label}<ChevronRight size={16}/></Link>
            ))}
          </nav>
          <Link href="/admin/login" className="admin-entry" onClick={close}>एडमिन लॉगिन</Link>
        </div>
      </dialog>
    </>
  );
}
