// Sample learning content. Add lessons, scams or questions here to extend the app.
export type Lesson = { id: string; title: string; level: "Beginner" | "Intermediate"; minutes: number; en: string; hi: string; tip: string };

export const lessons: Lesson[] = [
  { id: "budget", title: "Budgeting with 50/30/20", level: "Beginner", minutes: 4,
    en: "Split your money: 50% for needs (rent, food, travel), 30% for wants (movies, eating out), and 20% for savings. It keeps spending in check without feeling strict.",
    hi: "Apne paise ko teen hisson mein baanto: 50% zaroorat ke liye (rent, khana, travel), 30% shauk ke liye (movies, bahar khana), aur 20% savings ke liye. Simple hai, aur kharcha control mein rehta hai.",
    tip: "Save first on the day your pocket money or stipend arrives." },
  { id: "emergency", title: "Emergency Fund", level: "Beginner", minutes: 3,
    en: "An emergency fund is money kept aside for surprises like a medical bill or a broken phone. Aim for 3–6 months of expenses in a savings account.",
    hi: "Emergency fund woh paisa hai jo achanak kharchon ke liye rakha jata hai — jaise hospital ka bill ya phone toot jana. 3–6 mahine ke kharche jitna save karo.",
    tip: "Start with ₹500 a month. Small amounts add up." },
  { id: "credit", title: "Credit Score & Credit Cards", level: "Beginner", minutes: 5,
    en: "Your credit score (300–900) shows lenders how reliably you repay. Pay the full card bill on time and use less than 30% of your limit.",
    hi: "Credit score (300–900) batata hai ki aap loan time pe chukaate ho ya nahi. Card ka poora bill time pe bharo aur limit ka 30% se kam use karo.",
    tip: "Paying only the 'minimum due' can cost 36–42% interest a year." },
  { id: "sip", title: "Mutual Funds & SIP", level: "Intermediate", minutes: 5,
    en: "A SIP lets you invest a fixed amount in a mutual fund every month. Over years, compounding makes your returns earn returns too.",
    hi: "SIP mein aap har mahine ek fixed amount mutual fund mein daalte ho. Saalon tak karne se compounding ka magic hota hai — returns pe bhi returns milte hain.",
    tip: "Starting at 20 instead of 30 can nearly triple your final amount." },
  { id: "tax", title: "Income Tax Basics", level: "Intermediate", minutes: 6,
    en: "When you start earning, you may need to file an Income Tax Return (ITR). Learn the difference between the old and new tax regimes and keep your PAN linked to Aadhaar.",
    hi: "Kamaana shuru karte hi ITR file karna pad sakta hai. Old aur new tax regime ka farak samjho, aur PAN ko Aadhaar se link rakho.",
    tip: "Filing ITR even with low income builds a financial record for loans and visas." },
  { id: "upi", title: "Safe UPI Habits", level: "Beginner", minutes: 3,
    en: "You never need to enter your UPI PIN to receive money. Only scan QR codes to pay, and always check the name shown before confirming.",
    hi: "Paise receive karne ke liye UPI PIN kabhi nahi daalna padta. QR code sirf pay karne ke liye scan hota hai — confirm karne se pehle naam zaroor check karo.",
    tip: "Set a daily UPI limit in your bank app." },
];

export const scams = [
  { title: "Fake UPI 'collect' requests", sign: "Someone asks you to enter your PIN to 'receive' a refund or prize.", action: "Decline. Entering a PIN always sends money out." },
  { title: "Part-time job / task scams", sign: "Earn ₹5,000 daily for liking videos — just pay a small 'joining fee' first.", action: "Real jobs never ask you to pay. Block and report on cybercrime.gov.in." },
  { title: "KYC update calls & SMS", sign: "'Your account will be blocked today, update KYC via this link.'", action: "Banks don't send KYC links. Visit your branch or official app." },
  { title: "Instant loan apps", sign: "No-document loans that later demand huge fees and threaten to share your contacts.", action: "Borrow only from RBI-registered lenders. Check the RBI list." },
  { title: "Crypto & trading 'gurus'", sign: "Telegram groups promising guaranteed 10% weekly returns.", action: "Guaranteed high returns don't exist. Check SEBI registration." },
  { title: "Digital arrest scam", sign: "Video call from fake 'police' or 'CBI' saying you're under arrest and must pay.", action: "Police never arrest over video calls. Hang up and call 1930." },
];

export type Question = { q: string; options: string[]; answer: number; why: string };
export const quiz: Question[] = [
  { q: "In the 50/30/20 rule, what is the 20% for?", options: ["Wants", "Savings", "Rent", "Shopping"], answer: 1, why: "20% goes to savings and investments." },
  { q: "Do you need your UPI PIN to receive money?", options: ["Yes, always", "Only for big amounts", "No, never", "Only on weekends"], answer: 2, why: "A UPI PIN is only for sending money." },
  { q: "What is a good credit score range in India?", options: ["300–500", "500–650", "750 and above", "It doesn't matter"], answer: 2, why: "750+ is considered good by most lenders." },
  { q: "What does SIP stand for?", options: ["Systematic Investment Plan", "Simple Interest Plan", "Savings Insurance Policy", "Stock Index Price"], answer: 0, why: "SIP = Systematic Investment Plan." },
  { q: "How many months of expenses should an emergency fund cover?", options: ["1 week", "3–6 months", "5 years", "None needed"], answer: 1, why: "3–6 months gives a comfortable cushion." },
  { q: "A job offer asks for a ₹999 registration fee. What is it likely to be?", options: ["A great deal", "A scam", "Normal process", "Government scheme"], answer: 1, why: "Genuine employers never charge you to join." },
  { q: "Which helpline do you call to report cyber fraud in India?", options: ["100", "1930", "108", "112 only for fire"], answer: 1, why: "1930 is the national cyber fraud helpline." },
];
