/**
 * The 8 suggested questions shown in the chat, with the demo-mode answer for
 * each. A template is only used when retrieval finds one of the sections it
 * cites (see pickTemplate in engine.ts), so demo answers go through the same
 * retrieval as live ones.
 * Citation numbers [n] refer to the n-th entry in `uses`.
 */
export type SuggestedQuestion = {
  id: string;
  question: string;
  /** The main section this answer is built on. */
  primary: string;
  uses: string[];
  answer: string;
};

export const SUGGESTED: SuggestedQuestion[] = [
  {
    id: "delivery",
    question: "How long does delivery take?",
    primary: "shipping#delivery-times",
    uses: ["shipping#delivery-times", "shipping#shipping-costs"],
    answer: [
      "Orders placed before 1 pm on a weekday leave the warehouse the same day [1]. From there:",
      "- **Standard delivery:** 3 to 5 business days. Free over $75, otherwise $6 [1][2].",
      "- **Express delivery:** 1 to 2 business days for $18. Not available for bikes [1][2].",
      "- **Bikes:** 5 to 8 business days and free. They travel by freight, so someone has to be home to sign [1][2].",
    ].join("\n"),
  },
  {
    id: "returns",
    question: "What is your return policy?",
    primary: "returns#return-window",
    uses: ["returns#return-window", "returns#return-shipping-costs", "returns#when-you-get-your-refund"],
    answer: [
      "You have 30 days from delivery to return most items. Bikes qualify too if they're unridden apart from a test ride, unscratched, and going back in the original box [1].",
      "- Returns are free if the item is faulty or we sent the wrong thing. Otherwise $8 comes off the refund for a parcel and $49 for a bike [2].",
      "- Your refund arrives within 5 business days of the return reaching our warehouse, on the payment method you used [3].",
    ].join("\n"),
  },
  {
    id: "warranty",
    question: "What does the warranty cover?",
    primary: "warranty#frames",
    uses: ["warranty#frames", "warranty#components-and-e-bike-parts", "warranty#what-the-warranty-doesnt-cover"],
    answer: [
      "- **Frames:** aluminium and steel frames have a lifetime warranty against manufacturing defects for the original owner. Carbon frames get 5 years [1].",
      "- **Parts:** Northwind-branded components are covered for 2 years. E-bike motors and batteries get 2 years or 500 charge cycles, whichever comes first [2].",
      "- **Not covered:** crash damage, normal wear on parts like tyres, chains and brake pads, and damage from incorrect assembly [3].",
    ].join("\n"),
  },
  {
    id: "sizing",
    question: "What size bike do I need?",
    primary: "sizing#size-chart-by-height",
    uses: ["sizing#size-chart-by-height", "sizing#between-two-sizes"],
    answer: [
      "Go by your height, and by your inseam if the two point to different sizes [1].",
      "- **XS:** 150 to 160 cm",
      "- **S:** 160 to 170 cm",
      "- **M:** 170 to 180 cm",
      "- **L:** 180 to 190 cm",
      "- **XL:** 190 to 200 cm",
      "If you're between sizes, take the smaller Talus trail bike for control on steep ground. You can also book a free 20-minute fit check in either store and try both [2].",
    ].join("\n"),
  },
  {
    id: "assembly",
    question: "Do bikes arrive assembled?",
    primary: "assembly#how-your-bike-arrives",
    uses: ["assembly#how-your-bike-arrives", "assembly#tools-in-the-box", "assembly#free-check-after-assembly"],
    answer: [
      "Mostly. Bikes arrive about 90% built, with the gears and brakes already adjusted. You fit the handlebar, front wheel and pedals and set the saddle height, which takes most people about 30 minutes [1].",
      "The box has every tool you need [2]. If you'd rather not build it yourself, choose \"Store pickup, built\" at checkout and we assemble it for $49 [3].",
    ].join("\n"),
  },
  {
    id: "payment",
    question: "Which payment methods do you accept?",
    primary: "payment-methods#what-we-accept",
    uses: ["payment-methods#what-we-accept", "payment-methods#paying-in-instalments", "payment-methods#when-youre-charged"],
    answer: [
      "Any major credit or debit card, a digital wallet if checkout offers one on your device, Northwind gift cards, or instalments through our financing partner. We don't take cash on delivery, cheques or cryptocurrency [1].",
      "Instalments work on orders from $300 to $6,000: 4 interest-free payments every two weeks, or 12 monthly payments [2]. We charge your card when the order ships, not when you place it [3].",
    ].join("\n"),
  },
  {
    id: "tracking",
    question: "How do I track my order?",
    primary: "order-tracking#finding-your-tracking-link",
    uses: ["order-tracking#finding-your-tracking-link", "order-tracking#what-the-tracking-statuses-mean"],
    answer: [
      "We email your tracking link within one business day of dispatch, in a message titled \"Your Northwind order is on its way\". Check your spam folder if it hasn't arrived [1].",
      "You can also enter your order number (it starts with NW-) and your email address on the Order status page, with no account needed [1]. \"In transit\" means it's moving between depots, and \"Out for delivery\" means it's on the van today [2].",
    ].join("\n"),
  },
  {
    id: "stores",
    question: "What are your store hours?",
    primary: "store-hours#harbor-street-store-portside",
    uses: ["store-hours#harbor-street-store-portside", "store-hours#millbrook-store", "store-hours#workshop-hours"],
    answer: [
      "- **Harbor Street, Portside:** Monday to Friday 9 am to 7 pm, Saturday 9 am to 6 pm, Sunday 10 am to 4 pm [1].",
      "- **Millbrook:** Tuesday to Saturday 10 am to 6 pm. Closed Sunday and Monday [2].",
      "Both workshops stop taking bikes in an hour before closing [3].",
    ].join("\n"),
  },
];
