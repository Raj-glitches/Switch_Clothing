export function formatMoney(amount, currency = 'USD') {
  const n = Number(amount || 0)
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(n)
  } catch {
    return `$${n.toFixed(2)}`
  }
}

export function computeTotals({ subtotal = 0, discount = 0, shippingCost = 0, tax = 0 }) {
  const s = Number(subtotal || 0)
  const d = Number(discount || 0)
  const sh = Number(shippingCost || 0)
  const t = Number(tax || 0)
  const total = s - d + sh + t
  return { subtotal: s, discount: d, shippingCost: sh, tax: t, total }
}

