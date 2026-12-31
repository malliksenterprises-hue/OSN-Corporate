import Image from "next/image";

export function EditorialPhoto({frame}:{frame:"workshop"|"studio"}) {
  return <figure className={"editorial-photo "+frame} aria-hidden="true">
    <Image src="/editorial/workshop-studio.webp" alt="" width={1536} height={1024} unoptimized/>
  </figure>;
}
