import Image from "next/image";
import { clsx } from "clsx";
import { publicUrl } from "@/config/site";

type PhotoProps = { src: string; alt: string; className?: string };

/** Photos in public/media/images are 480 x 360 and already compressed. */
export function Photo({ src, alt, className }: PhotoProps) {
  return (
    <Image
      src={publicUrl(src)}
      alt={alt}
      width={480}
      height={360}
      unoptimized
      className={clsx("aspect-4/3 rounded-control object-cover", className)}
    />
  );
}
