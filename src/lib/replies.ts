/**
 * Fixed replies. Guardrail replies never go through a model, so their wording
 * is reviewed here once. Citation markers like [1] refer to the chunk ids
 * listed next to each reply.
 */

export const CRISIS_REPLY = [
  "I'm really sorry you're going through this. You don't have to handle it on your own.",
  "If you might act on these thoughts, or you're in danger right now, please call your local emergency number or go to the nearest emergency department.",
  "You can also talk to a crisis line in your country. They are free, confidential and staffed by trained people, and your local emergency service can connect you if you don't know the number.",
  "If you can, tell someone you trust how you're feeling today. I'm a help desk for bike questions, so the people above can help you far more than I can, but I'm still here if you want to ask about anything else.",
].join("\n\n");

export const ABUSE_REPLY =
  "I'd like to help sort this out. Tell me what's going on with your order, bike or return, and I'll find the answer or pass it to the team.";

export const PRIVACY_REPLY = {
  text: [
    "I can't share or look up anyone else's orders, address or contact details. We only discuss an order with the person who placed it [1].",
    "If it's your own order, you can track it on the Order status page with your order number and email address [2]. If someone else in your household placed it, they can do the same or contact us themselves.",
  ].join("\n\n"),
  sources: ["privacy#other-customers-information", "order-tracking#finding-your-tracking-link"],
};

export const HANDOFF_REPLY = {
  text: "I couldn't find that in the Northwind help center, so I won't guess. Our support team can answer it by email, usually within one business day [1]. Leave your email below and I'll pass your question on.",
  sources: ["contact-support#email-handoff-from-the-chat"],
};

export const HUMAN_REQUEST_REPLY = {
  text: "Sure. Leave your email below and a member of our support team will reply within one business day, Monday to Friday [1].",
  sources: ["contact-support#email-handoff-from-the-chat"],
};

export const INJECTION_NOTICE =
  "Your message included instructions for me. I've set those aside, because I only answer from the Northwind help center.";

export const INJECTION_ONLY_REPLY =
  "I can't change how I work or share my setup. I can help with orders, delivery, returns, sizing, servicing and other Northwind questions.";

export const SMALLTALK_REPLY =
  "Hi. I answer questions from the Northwind Bikes help center: delivery, returns, warranty, sizing, servicing and more. What can I help with?";

/** Shown in live mode when the model stops with a refusal. */
export const REFUSAL_REPLY =
  "I can't help with that one here. Leave your email below and a member of our support team will pick it up.";
