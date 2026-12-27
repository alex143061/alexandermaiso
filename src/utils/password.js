// A rough guess of how long it takes to find a password. It knows the tricks an attacker tries
// first: the most used passwords, words, years, and rows of digits. Nothing leaves the browser.
export const GUESSES_PER_SECOND = 1e10;

const COMMON = new Set(
  `123456 1234567 12345678 123456789 1234567890 12345 1234 123 111111 000000 0000 123123 654321 666666 696969 112233 121212 987654321
  password password1 password123 passw0rd p@ssw0rd qwerty qwerty123 qwertyuiop asdfgh asdfghjkl zxcvbn zxcvbnm 1q2w3e 1q2w3e4r 1qaz2wsx abc123 abcd1234 a1b2c3
  admin admin123 administrator root toor user guest test test123 login welcome welcome1 letmein access secret changeme default master
  iloveyou love lovely princess sunshine flower angel angels babygirl baby daniel jessica michael jordan ashley nicole charlie thomas robert andrew joshua matthew anthony
  dragon monkey football baseball basketball superman batman pokemon naruto starwars shadow ninja killer hunter soccer hockey ranger tigger pepper cookie cheese chocolate
  hello freedom whatever computer internet samsung google facebook iphone summer winter spring autumn mahal mahalkita pilipinas philippines dota dota2 alexander alex`.split(/\s+/)
);

// Signs that people use instead of letters. Attackers know them too.
const LETTERS = { 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", "@": "a", $: "s", "!": "i" };
const SIGNS = /[013457@$!]/g;
const isLetter = (sign = "") => /[a-z]/i.test(sign);

const WORD = 8000; // about as many words as people really pick from

// Letters that could be a word: enough vowels, and never five other letters in a row.
const looksLikeWord = (letters) => {
  const vowels = letters.match(/[aeiouy]/gi)?.length ?? 0;
  return vowels / letters.length > 0.19 && vowels / letters.length < 0.75 && !/[^aeiouy]{5}/i.test(letters);
};

// 1234, 9876 or 7777.
const isRow = (digits) => {
  const steps = [...digits].slice(1).map((digit, i) => digit - digits[i]);
  return steps.every((step) => step === steps[0]) && Math.abs(steps[0]) < 2;
};

// How many different signs somebody has to try for every place.
const kindsIn = (text) =>
  [[/[a-z]/, 26], [/[A-Z]/, 26], [/\d/, 10], [/[^A-Za-z\d]/, 33]].reduce((sum, [kind, size]) => sum + (kind.test(text) ? size : 0), 0);

// How many tries a password needs, at most.
export const guessesFor = (password) => {
  if (!password) return 0;
  const simple = password.toLowerCase();
  if (COMMON.has(simple) || COMMON.has(simple.replace(SIGNS, (sign) => LETTERS[sign]))) return 100;

  // tr0ub4dor is only a word in disguise.
  const open = password.replace(SIGNS, (sign, i) => (isLetter(password[i - 1]) && isLetter(password[i + 1]) ? LETTERS[sign] : sign));
  let tries = open === password ? 1 : 8;
  let words = 0;
  let rest = "";
  open.split(/((?:19|20)\d\d(?!\d)|\d{3,}|[A-Z][a-z]{2,}|[a-z]{3,}|[A-Z]{3,})/).forEach((piece, i) => {
    if (i % 2 && /^(19|20)\d\d$/.test(piece)) tries *= 140;
    else if (i % 2 && /^\d/.test(piece)) tries *= isRow(piece) ? 100 : 10 ** piece.length;
    else if (i % 2 && looksLikeWord(piece)) {
      // Many letters without a space are probably several words.
      const count = Math.ceil(piece.length / 7.5);
      words += count;
      tries *= WORD ** count * (/^[a-z]/.test(piece) ? 1 : 2);
    } else rest += piece;
  });

  const same = new Set(rest).size === 1;
  // The same sign between all the words is only one more thing to try.
  if (rest && same && words > 1) tries *= /[ ._-]/.test(rest) ? 4 : 33;
  else if (rest && same) tries *= kindsIn(rest) * rest.length;
  else tries *= kindsIn(rest) ** rest.length;
  return Math.min(tries, kindsIn(password) ** password.length);
};

// On average the right one comes up halfway.
export const secondsFor = (password) => guessesFor(password) / 2 / GUESSES_PER_SECOND;

const UNITS = [["second", 60], ["minute", 60], ["hour", 24], ["day", 30.4], ["month", 12]];

export const timeInWords = (seconds) => {
  if (seconds < 1) return "at once";
  let left = seconds;
  for (const [unit, size] of UNITS) {
    if (left < size) return `${Math.round(left)} ${unit}${Math.round(left) === 1 ? "" : "s"}`;
    left /= size;
  }
  if (left > 1e12) return "forever";
  if (left >= 1e9) return `${Math.round(left / 1e9).toLocaleString("en-US")} billion years`;
  if (left >= 1e6) return `${Math.round(left / 1e6).toLocaleString("en-US")} million years`;
  const digits = 10 ** Math.max(0, Math.floor(Math.log10(left)) - 1);
  const years = Math.round(left / digits) * digits;
  return `${years.toLocaleString("en-US")} year${years === 1 ? "" : "s"}`;
};
