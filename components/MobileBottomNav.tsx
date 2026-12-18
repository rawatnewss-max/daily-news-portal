"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe2, House, MapPin, Radio, Search } from "lucide-react";

const items = [
  { href: "/", label: "होम", Icon: House },
  { href: "/category/ajmer", label: "अजमेर", Icon: MapPin },
  { href: "/latest", label: "ताज़ा", Icon: Radio },
  { href: "/category/world", label: "दुनिया", Icon: Globe2 },
  { href: "/search", label: "खोजें", Icon: Search },
];

export function MobileBottomNav() {
  const path = usePathname();
  return (
    <nav aria-label="मोबाइल नेविगेशन" className="mobile-bottom-nav">
      {items.map(({ href, label, Icon }) => (
        <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>
          <Icon size={21} strokeWidth={path === href ? 2.6 : 2} aria-hidden="true" />
          {label}
        </Link>
      ))}
    </nav>
  );
}
