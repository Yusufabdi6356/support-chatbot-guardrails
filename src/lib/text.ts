import { stemmer } from "stemmer";

/**
 * Words that carry no topic in a support question. Besides ordinary English
 * stopwords this drops generic support words ("policy", "help", "need") so
 * "What is your return policy?" is scored on "return" alone.
 */
const STOPWORDS = new Set(
  `a about above after again all am an and any are as at be because been before being below between both but by
  can cant could did didnt do does doesnt doing dont down during each few for from further had has have having he her
  here hers him his how i id if im in into is isnt it its ive just me more most my myself no nor not now of off on once
  only or other our ours out over own same she should so some such than that thats the their them then there these they
  this those through to too under until up us very was we were what whats when where which while who whom why will with
  wont would you youre your yours yourself hi hello hey thanks thank please
  policy policies help know tell need want like get got question questions info information long take much many
  ok okay also still really way thing things anything something someone
  son sons daughter daughters kid kids child children wife husband partner mum mom dad friend`
    .split(/\s+/)
    .filter(Boolean),
);

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/\be[-\s]?bikes?\b/g, "ebike")
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function stem(word: string): string {
  return stemmer(word);
}

/** Lowercase, drop stopwords, Porter-stem. */
export function tokenize(text: string): string[] {
  return normalize(text)
    .split(" ")
    .filter((t) => t.length > 1 && !STOPWORDS.has(t))
    .map(stem);
}

/**
 * Small hand-made synonym list. Each group is stemmed once; a query term
 * expands to the rest of its group at a lower weight. The groups bridge
 * customer wording ("money back", "bicycle") and help-center wording.
 */
const SYNONYM_GROUPS: string[][] = [
  ["ship", "shipping", "deliver", "delivery", "delivered", "post", "postage", "dispatch"],
  ["return", "returns", "refund", "refunds", "money"],
  ["bike", "bicycle", "bikes", "cycle"],
  ["cost", "price", "fee", "fees", "pricing", "expensive", "cheap"],
  ["hour", "hours", "open", "opening", "close", "closing"],
  ["store", "stores", "shop", "location", "located"],
  ["pay", "payment", "payments", "paying", "instalment", "instalments", "installment", "installments", "finance", "financing"],
  ["size", "sizing", "sizes", "fit", "height", "tall"],
  ["warranty", "guarantee", "defect", "defective", "broken", "cracked", "faulty"],
  ["cancel", "cancelling", "canceling", "cancellation"],
  ["exchange", "exchanges", "swap", "swapping"],
  ["service", "servicing", "tune", "repair", "workshop", "maintenance"],
  ["assemble", "assembly", "assembled", "build", "built", "setup"],
  ["international", "internationally", "abroad", "overseas", "countries", "country"],
  ["track", "tracking", "status"],
  ["gift", "voucher", "vouchers"],
  ["charge", "charging", "charger"],
  ["privacy", "data", "personal"],
];

const SYNONYMS = new Map<string, Set<string>>();
for (const group of SYNONYM_GROUPS) {
  const stems = [...new Set(group.map((w) => stem(w)))];
  for (const s of stems) {
    const set = SYNONYMS.get(s) ?? new Set<string>();
    for (const other of stems) if (other !== s) set.add(other);
    SYNONYMS.set(s, set);
  }
}

export function synonymsOf(term: string): string[] {
  return [...(SYNONYMS.get(term) ?? [])];
}
