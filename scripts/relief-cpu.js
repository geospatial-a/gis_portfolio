// Optional software rasteriser for browsers with WebGL disabled. Trace each
// screen column from front to back, drawing only newly visible parts of the
// height field. The camera, map coordinates and picking are shared with WebGL.
import { sample, vertical, base } from './relief.js';

const ramp = [
  [0, 25, 87, 81],
  [550, 39, 117, 108],
  [1200, 105, 167, 143],
  [1900, 195, 209, 160],
  [2600, 244, 226, 179],
  [3800, 248, 251, 241],
];

export function softwareRenderer(canvas, { heights, tint }) {
  const ctx = canvas.getContext('2d');
  const side = tint.naturalWidth;
  const source = document.createElement('canvas');
  source.width = source.height = side;
  const texture = source.getContext('2d');
  texture.drawImage(tint, 0, 0);
  const rgb = texture.getImageData(0, 0, side, side).data;
  source.width = 0;
  let image;

  return ({ width, height, c, s, t, r, scale, cx, cy }, contours, moving) => {
    const ratio = Math.min(moving ? 0.85 : 1.6, (moving ? 510 : 1450) / Math.max(width, height));
    const w = Math.round(width * ratio),
      h = Math.round(height * ratio);
    if (!image || w !== image.width || h !== image.height) {
      canvas.width = w;
      canvas.height = h;
      image = ctx.createImageData(w, h);
    }
    const pixels = image.data;
    pixels.fill(0);
    const step = 1 / (moving ? 320 : 1250);
    for (let x = 0; x < w; x++) {
      const across = ((x + 0.5) / ratio - cx) / scale;
      const u0 = 0.5 + c * across,
        v0 = 0.5 - s * across;
      let cut = h,
        wall = true;
      for (let d = 0.71; d >= -0.71 && cut > 0; d -= step) {
        const u = u0 + s * d,
          v = v0 + c * d;
        if (u < 0 || u > 1 || v < 0 || v > 1) {
          if (!wall) break;
          continue;
        }
        const z = sample(heights, u, v);
        const y = Math.max(0, Math.round((cy + (d * t - z * vertical * r) * scale) * ratio));
        let red, green, blue;
        if (wall) {
          wall = false;
          cut = Math.min(h, Math.round((cy + (d * t - base * vertical * r) * scale) * ratio));
          const shade = Math.min(u, 1 - u) < Math.min(v, 1 - v) ? 0.66 : 1;
          red = 50 * shade;
          green = blue = 83 * shade;
        } else {
          if (y >= cut) continue;
          const k = 4 * (Math.round(v * (side - 1)) * side + Math.round(u * (side - 1)));
          red = rgb[k];
          green = rgb[k + 1];
          blue = rgb[k + 2];
          if (contours) {
            let i = 1;
            while (i < ramp.length - 1 && z > ramp[i][0]) i++;
            const a = ramp[i - 1],
              b = ramp[i];
            const f = (z - a[0]) / (b[0] - a[0]);
            const light =
              (0.6 + (red + 2 * green + blue) / 1520) * (Math.abs(((z + 100) % 200) - 100) < 15 ? 0.74 : 1);
            red = (a[1] + (b[1] - a[1]) * f) * light;
            green = (a[2] + (b[2] - a[2]) * f) * light;
            blue = (a[3] + (b[3] - a[3]) * f) * light;
          }
        }
        for (; cut > y; cut--) {
          const k = 4 * ((cut - 1) * w + x);
          pixels[k] = red;
          pixels[k + 1] = green;
          pixels[k + 2] = blue;
          pixels[k + 3] = 255;
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  };
}
