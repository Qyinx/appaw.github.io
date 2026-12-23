import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  clientPointToImagePercent,
  fitImageToStage,
  imagePercentToStagePoint,
  pinCropImageStyle,
  pinPercentToBoxPoint,
  PIN_CROP_FRACTION,
  zoomAtCursor,
  imagePercentToCropPercent,
  layoutCustomerPins,
  FULL_PHOTO_CROP,
} from './pregrade-pin-geometry';

describe('pregrade pin geometry', () => {
  const fit = fitImageToStage(100, 200, 400, 400);

  it('maps the image centre at fit zoom', () => {
    const point = clientPointToImagePercent(200, 200, { left: 0, top: 0 }, fit, {
      zoom: 1,
      panX: 0,
      panY: 0,
    });
    assert.deepEqual(point, { x: 50, y: 50 });
  });

  it('round-trips a percent through zoom and pan', () => {
    const view = { zoom: 2.5, panX: -40, panY: 18 };
    const stage = imagePercentToStagePoint(20, 80, fit, view);
    const back = clientPointToImagePercent(stage.x, stage.y, { left: 0, top: 0 }, fit, view);
    assert.deepEqual(back, { x: 20, y: 80 });
  });

  it('keeps the cursor image point after zoom', () => {
    const view = { zoom: 1, panX: 0, panY: 0 };
    const next = zoomAtCursor(view, 2, 220, 160, fit);
    const before = clientPointToImagePercent(220, 160, { left: 0, top: 0 }, fit, view);
    const after = clientPointToImagePercent(220, 160, { left: 0, top: 0 }, fit, next);
    assert.deepEqual(after, before);
  });

  it('crops about a quarter of the photo width with the pin at the centre', () => {
    const style = pinCropImageStyle(94, 30);
    assert.equal(PIN_CROP_FRACTION, 0.25);
    assert.equal(style.width, '400%');
    assert.equal(style.transform, 'translate(-94%, -30%)');
  });

  it('maps pin percents onto a letterboxed image, not the outer box', () => {
    const mapped = pinPercentToBoxPoint(100, 0, 100, 200, 400, 400);
    assert.equal(mapped.fit.displayW, 200);
    assert.equal(mapped.fit.baseX, 100);
    assert.equal(mapped.left, 300);
    assert.equal(mapped.top, 0);
  });

  it('maps a full-image pin onto the cropped card face', () => {
    const crop = { left: 10, top: 8, right: 90, bottom: 92 };
    assert.deepEqual(imagePercentToCropPercent(10, 8, crop), { x: 0, y: 0 });
    assert.deepEqual(imagePercentToCropPercent(50, 50, crop), { x: 50, y: 50 });
    assert.deepEqual(imagePercentToCropPercent(50, 50, FULL_PHOTO_CROP), { x: 50, y: 50 });
  });

  it('offsets overlapping pins and keeps every pin fully inside the frame', () => {
    const laid = layoutCustomerPins(
      [
        { id: 'a', x: 2, y: 2 },
        { id: 'b', x: 8, y: 6 },
        { id: 'c', x: 198, y: 198 },
      ],
      200,
      200,
      24,
    );
    for (const point of Object.values(laid)) {
      assert.ok(point.x >= 12 && point.x <= 188);
      assert.ok(point.y >= 12 && point.y <= 188);
    }
    const dist = Math.hypot(laid.a.x - laid.b.x, laid.a.y - laid.b.y);
    assert.ok(dist >= 20);
  });
});
