import Image from "next/image";

export function Logo({ priority = false, className = "" }: { priority?: boolean; className?: string }) {
  return <Image src="/daily-news-muhami.webp" alt="Daily News Muhami" width={580} height={209} priority={priority} unoptimized className={className} />;
}
