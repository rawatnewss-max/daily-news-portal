"use client";

import { Check, Share2 } from "lucide-react";
import { useState } from "react";

export function QuickShare({ title, slug }: { title: string; slug: string }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const url = new URL("/news/" + slug, location.origin).href;
    if (navigator.share) {
      try { await navigator.share({ title, text: title, url }); return; }
      catch (e) { if (e instanceof DOMException && e.name === "AbortError") return; }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2300);
    } catch {
      window.prompt("खबर का लिंक कॉपी करें", url);
    }
  }
  return (
    <button className="quick-share" aria-label={"शेयर करें · " + title} title="शेयर करें" onClick={share}>
      {copied ? <><Check size={17}/><span role="status">लिंक कॉपी हुआ</span></> : <Share2 size={17} aria-hidden="true"/>}
    </button>
  );
}
