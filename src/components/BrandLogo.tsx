import Image from "next/image";
import Link from "next/link";

type Props = {
  href?: string;
  size?: "sm" | "md" | "lg";
};

const heights = { sm: 48, md: 72, lg: 100 };

export function BrandLogo({ href, size = "md" }: Props) {
  const h = heights[size];
  const img = (
    <Image
      src="/logo.png"
      alt="Biebelhausener Mühle"
      width={Math.round(h * 0.85)}
      height={h}
      className="h-auto w-auto object-contain"
      priority
    />
  );

  if (href) {
    return (
      <Link href={href} className="shrink-0 transition opacity-90 hover:opacity-100">
        {img}
      </Link>
    );
  }

  return <div className="shrink-0">{img}</div>;
}
