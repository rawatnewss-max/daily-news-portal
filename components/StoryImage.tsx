"use client";

import { useState } from "react";
import Image from "next/image";
import { Globe2, Newspaper } from "lucide-react";
import { illustrations, type Illustration } from "@/lib/editorial";

type Props = {
  src: string | null;
  substitute?: Illustration;
  priority?: boolean;
  sizes: string;
  world?: boolean;
};

export function StoryImage({ src, substitute, priority, sizes, world }: Props) {
  const [broken, setBroken] = useState("");
  const file = src && src !== broken ? src : null;
  const image = file || (substitute && "/editorial/" + substitute + ".webp");
  const Icon = world ? Globe2 : Newspaper;
  if (!image) {
    return <span className="news-graphic" aria-hidden="true"><Icon strokeWidth={1.15}/></span>;
  }
  return (
    <>
      <Image key={image} src={image} alt="" fill sizes={sizes} priority={priority}
        onError={file ? () => setBroken(file) : undefined} className="story-photo"/>
      {!file && substitute && (
        <span className="file-label" title={illustrations[substitute][0] + " · " + illustrations[substitute][2]}>सांकेतिक</span>
      )}
    </>
  );
}
