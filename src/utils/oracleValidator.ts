import { DiffCell, PixelCell, ValidationReport } from '../types/framebuffer';

export function validateAgainstOracle(
  studentPixels: PixelCell[],
  expectedPixels: PixelCell[]
): ValidationReport {
  const studentMap = new Map<string, PixelCell>();
  for (const px of studentPixels) {
    studentMap.set(`${px.x},${px.y}`, px);
  }

  const expectedMap = new Map<string, PixelCell>();
  for (const px of expectedPixels) {
    expectedMap.set(`${px.x},${px.y}`, px);
  }

  const diffMap = new Map<string, DiffCell>();
  let matchedCount = 0;
  let missingCount = 0;
  let extraCount = 0;

  // Check expected pixels against student output
  for (const [key, expPx] of expectedMap.entries()) {
    const stuPx = studentMap.get(key);
    if (stuPx) {
      matchedCount += 1;
      diffMap.set(key, {
        x: expPx.x,
        y: expPx.y,
        status: 'match',
        studentColor: stuPx.color,
        expectedColor: expPx.color,
      });
    } else {
      missingCount += 1;
      diffMap.set(key, {
        x: expPx.x,
        y: expPx.y,
        status: 'missing',
        expectedColor: expPx.color,
      });
    }
  }

  // Check student pixels that were not in expected output
  for (const [key, stuPx] of studentMap.entries()) {
    if (!expectedMap.has(key)) {
      extraCount += 1;
      diffMap.set(key, {
        x: stuPx.x,
        y: stuPx.y,
        status: 'extra',
        studentColor: stuPx.color,
      });
    }
  }

  const expectedTotal = expectedMap.size;
  const studentTotal = studentMap.size;

  // Sorensen-Dice / Jaccard penalized accuracy formula so extra pixels decrease accuracy
  const unionTotal = expectedTotal + extraCount;
  const rawAccuracy = unionTotal === 0 ? 100 : (matchedCount / unionTotal) * 100;
  const accuracy = Math.round(rawAccuracy * 10) / 10;
  const isPassed = matchedCount === expectedTotal && extraCount === 0 && expectedTotal > 0;

  return {
    accuracy: isPassed ? 100 : accuracy,
    isPassed,
    matchedCount,
    missingCount,
    extraCount,
    expectedTotal,
    studentTotal,
    diffMap,
  };
}
