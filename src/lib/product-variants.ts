export type VariantSelection = {
  variantSku?: string;
  selectedColor?: string;
  selectedSize?: string;
  variant?: string;
};

type VariantLabelParts = {
  color?: string;
  size?: string;
};

export function getVariantLabel(variant: VariantLabelParts) {
  return [
    variant.color,
    variant.size ? `Size ${variant.size}` : "",
  ]
    .filter(Boolean)
    .join(" / ");
}

export function findProductVariant<T extends VariantLabelParts & { sku?: string }>(
  variants: readonly T[],
  selection: VariantSelection,
) {
  if (selection.variantSku) {
    return variants.find((variant) => variant.sku === selection.variantSku);
  }

  if (selection.selectedColor || selection.selectedSize) {
    return variants.find(
      (variant) =>
        (!selection.selectedColor || variant.color === selection.selectedColor) &&
        (!selection.selectedSize || variant.size === selection.selectedSize),
    );
  }

  if (selection.variant) {
    return variants.find(
      (variant) => getVariantLabel(variant) === selection.variant,
    );
  }

  return variants[0];
}
