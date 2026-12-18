import Link from "next/link";
import { PublicShell } from "@/components/PublicShell";

export default function NotFound() {
  return (
    <PublicShell>
      <div className="wrap listing empty">
        <h1>पेज नहीं मिला</h1>
        <p>यह खबर हटाई गई हो सकती है या लिंक गलत है।</p>
        <Link href="/" className="btn-primary mt-5">होम पर जाएँ</Link>
      </div>
    </PublicShell>
  );
}
