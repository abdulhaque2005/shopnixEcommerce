import Link from "next/link";

type BrandLogoProps = {
  compact?: boolean;
  inverse?: boolean;
  className?: string;
};

export default function BrandLogo({
  compact = false,
  inverse = false,
  className = "",
}: BrandLogoProps) {
  return (
    <Link
      href="/"
      aria-label="Shopnix home"
      className={`inline-flex shrink-0 items-center gap-2.5 ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 44 44"
        className="h-9 w-9 shrink-0"
      >
        <rect width="44" height="44" rx="13" fill="#FFFFFF" stroke="#FCE7F3" />
        <path
          d="M12.5 17.5v-4.2a9.5 9.5 0 0 1 19 0v4.2"
          fill="none"
          stroke="#3B1726"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M10.5 16.5h23l2.2 18.8H8.3l2.2-18.8Z"
          fill="#EC4899"
        />
        <path
          d="M16.5 24.5c0-3 2.4-5.4 5.4-5.4h4.7c3 0 5.4 2.4 5.4 5.4v.2c0 3-2.4 5.4-5.4 5.4h-4.7c-3 0-5.4-2.4-5.4-5.4v-.2Z"
          fill="#FFFFFF"
        />
        <path
          d="M16.5 24.5c0-1.7 1.4-3.1 3.1-3.1h6.8c1.7 0 3.1 1.4 3.1 3.1v.2c0 1.7-1.4 3.1-3.1 3.1h-6.8c-1.7 0-3.1-1.4-3.1-3.1v-.2Z"
          fill="#FFF9F5"
        />
      </svg>
      {!compact && (
        <span className="flex flex-col gap-1">
          <span className={`text-[15px] font-black leading-none tracking-[0.12em] ${inverse ? "text-white" : "text-[#3B1726]"}`}>
            SHOP<span className="text-[#EC4899]">NIX</span>
          </span>
          <span className={`text-[8px] font-semibold leading-none tracking-[0.19em] ${inverse ? "text-white/65" : "text-[#8F7780]"}`}>
            EVERYDAY MARKETPLACE
          </span>
        </span>
      )}
    </Link>
  );
}
