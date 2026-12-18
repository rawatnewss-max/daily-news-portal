import Image from "next/image";
import { PublicShell } from "@/components/PublicShell";
import { illustrations } from "@/lib/editorial";

export const metadata = { title: "सांकेतिक तस्वीरों का श्रेय" };

export default function PhotoCredits() {
  return (
    <PublicShell>
      <section className="wrap listing">
        <h1>सांकेतिक तस्वीरें</h1>
        <p>इन फ़ाइल तस्वीरों का उपयोग विषय समझाने के लिए किया गया है। चित्रों को वेब के लिए छोटा और WebP में बदला गया है। इनके मूल लाइसेंस लागू हैं।</p>
        <ul className="credits">
          {Object.entries(illustrations).map(([id, [label, file, author, license, url]]) => (
            <li key={id} id={id}>
              <Image src={"/editorial/" + id + ".webp"} alt="" width={96} height={72} />
              <span><b>{label}</b> · {author}<br/>
                <a href={"https://commons.wikimedia.org/wiki/File:" + file}>Wikimedia Commons</a> · <a href={"https://creativecommons.org/" + url + "/"}>{license}</a>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </PublicShell>
  );
}
