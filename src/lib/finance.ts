export function calcEmi(principal: number, annualRate: number, months: number) {
  if (principal <= 0 || months <= 0) return { emi: 0, totalPayment: 0, totalInterest: 0 };
  const r = annualRate / 12 / 100;
  const emi = r === 0 ? principal / months : (principal * r * (1 + r) ** months) / ((1 + r) ** months - 1);
  const totalPayment = emi * months;
  return { emi, totalPayment, totalInterest: totalPayment - principal };
}

export function calcSip(monthly: number, annualReturn: number, years: number) {
  const n = Math.max(0, Math.round(years * 12));
  const r = annualReturn / 12 / 100;
  const invested = monthly * n;
  const futureValue = r === 0 ? invested : monthly * (((1 + r) ** n - 1) / r) * (1 + r);
  return { invested, futureValue, gains: futureValue - invested };
}

export const inr = (v: number) =>
  "₹" + Math.round(v).toLocaleString("en-IN");
