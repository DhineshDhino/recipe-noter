import { calculateScaledDimensions } from './imageCompression';

describe('Story 83: imageCompression dimension scaling', () => {
  it('leaves images smaller than maxDimension unchanged', () => {
    expect(calculateScaledDimensions(1200, 800, 1600)).toEqual({
      width: 1200,
      height: 800,
    });
  });

  it('scales landscape images down proportionally to 1600px max width', () => {
    expect(calculateScaledDimensions(3200, 1600, 1600)).toEqual({
      width: 1600,
      height: 800,
    });
  });

  it('scales portrait images down proportionally to 1600px max height', () => {
    expect(calculateScaledDimensions(1500, 3000, 1600)).toEqual({
      width: 800,
      height: 1600,
    });
  });
});
