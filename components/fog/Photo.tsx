/* A decorative photo that fills its (positioned) parent. */
import Image, { type StaticImageData } from "next/image";

export function Photo({
  src,
  className,
  priority = false,
  sizes = "100vw",
  position = "50% 50%",
}: {
  src: StaticImageData;
  className?: string;
  priority?: boolean;
  sizes?: string;
  position?: string;
}) {
  return (
    <Image
      src={src}
      alt=""
      fill
      sizes={sizes}
      priority={priority}
      placeholder={src.blurDataURL ? "blur" : "empty"}
      quality={82}
      className={className}
      style={{ objectFit: "cover", objectPosition: position }}
    />
  );
}
