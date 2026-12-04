export function formatPriceFrom(product: {
  currency: string;
  priceAmount: bigint;
  priceIrrComputed?: bigint | null;
}): string {
  if (product.currency === "USD") {
    const irr = product.priceIrrComputed;
    if (irr != null) {
      return `از ${irr.toString()} ریال`;
    }
    return `از ${product.priceAmount.toString()} USD`;
  }
  return `از ${product.priceAmount.toString()} ریال`;
}