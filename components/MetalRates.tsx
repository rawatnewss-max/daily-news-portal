"use client";

import { ChevronRight, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { isRates, rateState, type Rates } from "@/lib/metals";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat("hi-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" });

function Bars({ silver = false }: { silver?: boolean }) {
  return (
    <svg viewBox="0 0 38 32" aria-hidden="true" className="metal-icon">
      <g stroke={silver ? "#71849b" : "#ae7008"} strokeWidth=".85" strokeLinejoin="round">
        {[[0,10], [17,10], [8.5,0]].map(([x,y]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <path d="M1 17 4 8h11l3 9Z" fill={silver ? "#c1cedc" : "#ffc44c"}/>
            <path d="m4 8 3-3h10l-2 3Z" fill={silver ? "#f3f8ff" : "#ffe894"}/>
            <path d="m15 8 2-3 3 9-2 3Z" fill={silver ? "#91a2b8" : "#dc910e"}/>
            <path d="m5 15 3-5" stroke={silver ? "white" : "#fff3b1"} strokeWidth="2.2" />
          </g>
        ))}
      </g>
    </svg>
  );
}

// Keep a successful quote across client-side navigation without writing to the device.
let recent: Rates | null = null;

export function MetalRates() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [rates, setRates] = useState<Rates | null>(null);
  const [now, setNow] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    if (recent) { setRates(recent); setFailed(true); }
    let controller: AbortController | undefined;
    let lastRequest = 0;
    async function refresh() {
      setNow(Date.now());
      if (document.hidden || controller || Date.now() - lastRequest < 120000) return;
      lastRequest = Date.now();
      controller = new AbortController();
      const timeout = window.setTimeout(() => controller?.abort(), 12500);
      try {
        const response = await fetch("/api/metals", { signal: controller.signal });
        if (!response.ok) throw new Error();
        const result = await response.json();
        if (!isRates(result)) throw new Error();
        if (active) {
          if (recent && result.asOf < recent.asOf) { setFailed(true); return; }
          recent = result; setRates(result); setFailed((result as Rates & { previous?: boolean }).previous === true);
        }
      } catch {
        if (active) setFailed(true);
      } finally {
        window.clearTimeout(timeout);
        controller = undefined;
        if (active) setNow(Date.now());
      }
    }
    refresh();
    const timer = window.setInterval(refresh, 300000);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("online", refresh);
    return () => {
      active = false;
      controller?.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("online", refresh);
    };
  }, []);

  const status = rateState(rates, now, failed);
  const visible = rates && status !== "offline";
  const metals = [
    { label: "सोना 24K", unit: "10 ग्राम", value: visible ? inr.format(rates.gold) : "—" },
    { label: "चाँदी 999", unit: "1 किलो", value: visible ? inr.format(rates.silver) : "—" },
  ];

  return (
    <div className="market">
      <button className="market-strip" onClick={() => dialog.current?.showModal()} aria-haspopup="dialog">
        {metals.map(({ label, unit, value }, index) => (
          <span className="metal" key={label}>
            <Bars silver={index === 1} />
            <span><span className="metal-label">{label} <span>· {unit}</span></span><b>{value}</b></span>
          </span>
        ))}
        <span className="market-state" data-status={status}>
          <span>{status === "latest" ? "IBJA बंद" : status === "previous" ? "पिछला बंद" : status === "offline" ? "अनुपलब्ध" : "बाज़ार"}</span>
          {visible ? <time dateTime={rates.rateDate}>{date.format(rates.asOf)}</time> : <span>{failed ? "विवरण" : "…"}</span>}
        </span>
        <ChevronRight size={15} aria-hidden="true" />
      </button>
      <dialog ref={dialog} className="reader-dialog rates-dialog" aria-labelledby="rates-title" onClick={(e) => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        <div>
          <div className="dialog-heading">
            <h2 id="rates-title">सोने और चाँदी के भाव</h2>
            <button className="tool" aria-label="भाव बंद करें" onClick={() => dialog.current?.close()}><X /></button>
          </div>
          {metals.map(({ label, unit, value }, index) => (
            <div className="price-line" key={label}><Bars silver={index === 1}/>{label} · {unit}<b>{value}</b></div>
          ))}
          <p role="status" className="price-update">
            {visible ? (status === "latest" ? "बंद भाव (PM)" : "पिछला सत्यापित बंद भाव (PM)") + " · " + date.format(rates.asOf) + " " + rates.rateDate.slice(0, 4) :
              failed || status === "offline" ? "अभी भाव उपलब्ध नहीं हैं। अगली जाँच अपने आप होगी।" : "भाव आ रहे हैं…"}
          </p>
          <p>ये भारत के IBJA के प्रकाशित बंद भाव हैं। इनमें 3% जीएसटी और बनवाई शामिल नहीं हैं। सप्ताहांत और सरकारी छुट्टियों पर पिछला उपलब्ध भाव दिखता है। अजमेर की दुकान के भाव अलग हो सकते हैं।</p>
          <p>स्रोत <a href="https://www.ibjarates.com/" target="_blank" rel="noopener noreferrer">IBJA</a> · हर 15 मिनट स्रोत की जाँच</p>
        </div>
      </dialog>
    </div>
  );
}
