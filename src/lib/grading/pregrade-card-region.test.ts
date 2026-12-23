import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { estimateCardRegion, estimateDisplayCrop, pinOutsideCardRegion } from './pregrade-card-region';

function fill(
  width: number,
  height: number,
  paint: (x: number, y: number) => [number, number, number],
) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const [r, g, b] = paint(x, y);
      const i = (y * width + x) * 4;
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = 255;
    }
  }
  return { width, height, data };
}

describe('estimateCardRegion', () => {
  it('finds a dark card on a pale surround', () => {
    const buffer = fill(100, 140, (x, y) => (x >= 12 && x <= 86 && y >= 16 && y <= 122 ? [40, 40, 50] : [230, 230, 228]));
    const region = estimateCardRegion(buffer);
    assert.ok(region);
    assert.equal(pinOutsideCardRegion(94, 30, region!), true);
    assert.equal(pinOutsideCardRegion(50, 50, region!), false);
  });

  it('returns null when the photo has no clear card region', () => {
    const buffer = fill(80, 80, () => [200, 200, 200]);
    assert.equal(estimateCardRegion(buffer), null);
  });

  it('crops a yellow face on a beige sleeve when luma is too close', () => {
    const buffer = fill(100, 140, (x, y) => (x >= 14 && x <= 84 && y >= 18 && y <= 120 ? [236, 196, 48] : [214, 198, 168]));
    assert.equal(estimateCardRegion(buffer), null);
    const crop = estimateDisplayCrop(buffer);
    assert.ok(crop);
    assert.ok(crop!.left > 10 && crop!.left < 18);
    assert.ok(crop!.right > 80 && crop!.right < 88);
  });
});
