import { randomInt } from "crypto";

const uppercase = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const lowercase = "abcdefghijkmnopqrstuvwxyz";
const numbers = "23456789";
const symbols = "!@#$%&*?";
const all = uppercase + lowercase + numbers + symbols;

export function generateTemporaryPassword(length = 12) {
  const required = [
    uppercase[randomInt(uppercase.length)],
    lowercase[randomInt(lowercase.length)],
    numbers[randomInt(numbers.length)],
    symbols[randomInt(symbols.length)]
  ];

  const remaining = Array.from(
    { length: Math.max(length - required.length, 4) },
    () => all[randomInt(all.length)]
  );

  const characters = [...required, ...remaining];

  for (let index = characters.length - 1; index > 0; index--) {
    const swapIndex = randomInt(index + 1);
    [characters[index], characters[swapIndex]] = [
      characters[swapIndex],
      characters[index]
    ];
  }

  return characters.join("");
}
