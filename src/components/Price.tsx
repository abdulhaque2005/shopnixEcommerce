"use client";

import { formatInrFromUsd } from "@/lib/currency";
import { translate } from "@/lib/i18n";
import { useLocaleSettings } from "@/components/LocaleProvider";

export default function Price({
  amount,
  className,
}: {
  amount: number;
  className?: string;
}) {
  const { locale, usdToInrRate } = useLocaleSettings();

  if (usdToInrRate === null) {
    return (
      <span className={className} role="status">
        {translate(locale, "Price unavailable")}
      </span>
    );
  }

  return <span className={className}>{formatInrFromUsd(amount, usdToInrRate, locale)}</span>;
}
