/** I Ching line mechanics. Lines are always stored from the bottom up. */
import { kingWenNumber } from "./iching";
export type Coin = 2 | 3;
export type LineSum = 6 | 7 | 8 | 9;
export type HexagramReading = {
  lines: LineSum[];
  changedLines: number[];
  primaryIndex: number;
  changedIndex: number;
  kingWenNumber: number;
};

export function lineFromCoins(coins: readonly Coin[]): LineSum {
  if (coins.length !== 3 || coins.some(coin => coin !== 2 && coin !== 3)) {
    throw new Error("Mỗi hào cần đúng ba đồng xu hợp lệ.");
  }
  return coins.reduce<number>((sum, coin) => sum + coin, 0) as LineSum;
}

export function readHexagram(lines: readonly LineSum[]): HexagramReading {
  if (lines.length !== 6 || lines.some(line => ![6, 7, 8, 9].includes(line))) {
    throw new Error("Quẻ cần đủ sáu hào, xếp từ dưới lên.");
  }
  let primaryIndex = 0;
  let changedIndex = 0;
  const changedLines: number[] = [];
  lines.forEach((line, index) => {
    const yang = line === 7 || line === 9;
    if (yang) primaryIndex |= 1 << index;
    const changed = line === 6 || line === 9;
    if (changed) changedLines.push(index + 1);
    if (yang !== changed) changedIndex |= 1 << index;
  });
  return { lines: [...lines], changedLines, primaryIndex, changedIndex, kingWenNumber: kingWenNumber(lines)! };
}

export function tossLine(random: () => number = Math.random): LineSum {
  return lineFromCoins([0, 0, 0].map(() => random() < 0.5 ? 2 : 3) as Coin[]);
}

// Deterministic vectors also serve as regression checks for coin sums and bit order.
export const testVectors = [
  { coins: [3, 3, 3] as const, line: 9 },
  { coins: [2, 2, 2] as const, line: 6 },
  { coins: [2, 3, 2] as const, line: 7 },
  { coins: [3, 2, 3] as const, line: 8 },
] as const;

export function verifyTestVectors(): boolean {
  const mixed = readHexagram([9, 7, 8, 6, 7, 8]);
  return testVectors.every(vector => lineFromCoins(vector.coins) === vector.line)
    && readHexagram([7, 7, 7, 7, 7, 7]).primaryIndex === 63
    && readHexagram([8, 8, 8, 8, 8, 8]).primaryIndex === 0
    && mixed.changedLines.join(",") === "1,4"
    && mixed.changedIndex === 26
    && mixed.kingWenNumber === 60;
}
