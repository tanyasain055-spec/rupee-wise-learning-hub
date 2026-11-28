import { Home, GraduationCap, Calculator, TrendingUp, Wallet, ShieldAlert, Brain } from "lucide-react";

export const navItems = [
  { to: "/", label: "Home", icon: Home, desc: "" },
  { to: "/academy", label: "Academy", icon: GraduationCap, desc: "Short lessons on money basics" },
  { to: "/emi-calculator", label: "EMI", icon: Calculator, desc: "Know your loan's real cost" },
  { to: "/sip-calculator", label: "SIP", icon: TrendingUp, desc: "See how small savings grow" },
  { to: "/budget", label: "Budget", icon: Wallet, desc: "Plan your monthly spending" },
  { to: "/expenses", label: "Expenses", icon: Wallet, desc: "Your private expense records" },
  { to: "/scams", label: "Scam Alert", icon: ShieldAlert, desc: "Spot and avoid frauds" },
  { to: "/quiz", label: "Quiz", icon: Brain, desc: "Test what you've learned" },
] as const;
