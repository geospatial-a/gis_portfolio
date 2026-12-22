// 513 × 513 samples, north-west to south-east. Mapzen Terrain Tiles via AWS.
// NZ terrain data © 2011 Crown copyright, Land Information New Zealand and
// the New Zealand Government. All rights reserved.
const cells = 512;
const n = cells + 1;
export const vertical = 3.4 / (2199 * 27.6); // metres to model units, with 3.4× relief
export const base = -400;
export const summit = { u: 281 / cells, v: 54 / cells };

export async function loadRelief() {
  const tint = new Image();
  tint.src = new URL('../assets/terrain/tint.webp', import.meta.url);
  const [response] = await Promise.all([
    fetch(new URL('../assets/terrain/alps.bin', import.meta.url)),
    tint.decode(),
  ]);
  if (!response.ok) throw new Error('Terrain unavailable');
  const data = new Uint8Array(await response.arrayBuffer());
  const heights = new Float32Array(n * n);
  // Each row holds signed differences in metres, zigzag encoded in 1–2 bytes.
  let k = 0;
  for (let row = 0; row < n; row++) {
    let height = 0;
    for (let col = 0; col < n; col++) {
      let d = data[k++];
      if (d & 128) d = (d & 127) | (data[k++] << 7);
      height += (d >>> 1) ^ -(d & 1);
      heights[row * n + col] = height;
    }
  }
  if (k !== data.length) throw new Error('Invalid terrain grid');
  return { heights, tint };
}

export function coordinates({ u, v }) {
  // Zoom 12 Web Mercator source pixels, measured at pixel centres.
  const x = (3979 * 256 + 30.5 + 2199 * u) / 1048576;
  const y = (2598 * 256 + 340.5 + 2199 * v) / 1048576;
  const lat = (Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180) / Math.PI;
  return Math.abs(lat).toFixed(3) + '° S · ' + (360 * x - 180).toFixed(3) + '° E';
}

// Interpolate on the same diagonal as the mesh strips, including at the edges.
export function sample(h, u, v) {
  const x = u * cells,
    y = v * cells;
  const i = Math.min(Math.floor(x), cells - 1),
    j = Math.min(Math.floor(y), cells - 1);
  const a = x - i,
    b = y - j,
    k = j * n + i;
  return a + b <= 1
    ? (1 - a - b) * h[k] + a * h[k + 1] + b * h[k + n]
    : (a + b - 1) * h[k + n + 1] + (1 - a) * h[k + n] + (1 - b) * h[k + 1];
}

export function camera(h, width, height, view) {
  const s = Math.sin(view.yaw),
    c = Math.cos(view.yaw);
  const t = Math.sin(view.pitch),
    r = Math.cos(view.pitch);
  const bottom = (Math.abs(s) + Math.abs(c)) * 0.5 * t - base * vertical * r;
  let top = 0;
  // Fit the skyline without scanning the full grid on every pointer move.
  for (let j = 0; j <= cells; j += 8) {
    for (let i = 0; i <= cells; i += 8) {
      const d = (i / cells - 0.5) * s + (j / cells - 0.5) * c;
      top = Math.min(top, d * t - h[j * n + i] * vertical * r);
    }
  }
  const scale = Math.min((width - 6) / Math.SQRT2, (height - 12) / (bottom - top)) * view.zoom;
  const cx = width / 2 + view.x * width;
  const cy = height / 2 - (top + bottom) * 0.5 * scale + view.y * height;

  function project({ u, v }) {
    const x = u - 0.5,
      y = v - 0.5;
    return {
      x: cx + (c * x - s * y) * scale,
      y: cy + ((s * x + c * y) * t - sample(h, u, v) * vertical * r) * scale,
    };
  }

  function pick(x, y) {
    // March from the camera to the back, so nearer slopes occlude distant ridges.
    const across = (x - cx) / scale,
      target = (y - cy) / scale;
    const u0 = 0.5 + c * across,
      v0 = 0.5 - s * across;
    let previous;
    const step = 0.5 / cells;
    for (let d = 0.71; d >= -0.71; d -= step) {
      const u = u0 + s * d,
        v = v0 + c * d;
      if (u < 0 || u > 1 || v < 0 || v > 1) continue;
      const delta = d * t - sample(h, u, v) * vertical * r - target;
      if (delta <= 0) {
        if (previous === undefined) return null; // vertical side wall
        const offset = (step * delta) / (delta - previous);
        return { u: u + offset * s, v: v + offset * c };
      }
      previous = delta;
    }
    return null;
  }
  return { width, height, s, c, t, r, cx, cy, scale, project, pick };
}

const vertex = `#version 300 es
layout(location=0) in vec4 point;
uniform vec4 angles, screen;
uniform float vertical;
out vec2 uv;
out float metres, wall;
void main() {
  uv = point.xy;
  metres = point.z;
  wall = point.w;
  vec2 xy = uv - 0.5;
  float x = dot(xy, vec2(angles.x, -angles.y));
  float d = dot(xy, angles.yx);
  float z = metres * vertical;
  float y = d * angles.z - z * angles.w;
  float depth = d * angles.w + z * angles.z;
  gl_Position = vec4(vec2(x,y) * screen.xy + screen.zw, -depth, 1.0);
}`;

const fragment = `#version 300 es
precision highp float;
uniform sampler2D tint;
uniform bool elevation;
in vec2 uv;
in float metres, wall;
out vec4 pixel;
vec3 ramp(float h) {
  vec3 low = mix(vec3(25,87,81), vec3(39,117,108), clamp(h/550.,0.,1.));
  low = mix(low, vec3(105,167,143), clamp((h-550.)/650.,0.,1.));
  low = mix(low, vec3(195,209,160), clamp((h-1200.)/700.,0.,1.));
  low = mix(low, vec3(244,226,179), clamp((h-1900.)/700.,0.,1.));
  return mix(low, vec3(248,251,241), clamp((h-2600.)/1100.,0.,1.)) / 255.;
}
void main() {
  vec3 colour = texture(tint,uv).rgb;
  float interval = max(2., fwidth(metres));
  if (wall > 0.) {
    float h = metres + 400.;
    float strata = .025 * sin(.014*h + 9.*(uv.x+uv.y)) + .03 * sin(h*.053);
    float line = 1. - smoothstep(10.,35.,abs(h-255.));
    colour = vec3(.20,.33,.33) * (wall + strata + .24*line)
      + vec3(.10 * smoothstep(0.,2200.,h) - .052 * (1.-smoothstep(40.,100.,h)));
  } else if (elevation) {
    float shade = dot(colour,vec3(.24,.67,.09));
    float dist = abs(mod(metres+100.,200.)-100.);
    float contour = (1.-smoothstep(0.,.95*interval,dist)) * (1.-smoothstep(45.,145.,interval));
    colour = ramp(metres) * (.60 + .67*shade) * (1.-.36*contour);
  }
  pixel = vec4(colour,1.);
}`;

// Each row is a triangle strip. A fixed-index primitive restart separates
// strips in WebGL 2. Duplicate edge vertices keep the sides sharply defined.
function geometry(heights) {
  const points = new Float32Array((n * n + 8 * n) * 4);
  let offset = 0;
  function append(x, y, z, wall) {
    points[offset++] = x / cells;
    points[offset++] = y / cells;
    points[offset++] = z;
    points[offset++] = wall;
  }
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) append(i, j, heights[j * n + i], 0);
  }
  for (const edge of [0, cells]) {
    for (let axis = 0; axis < 2; axis++) {
      for (let i = 0; i < n; i++) {
        const x = axis ? edge : i,
          y = axis ? i : edge;
        append(x, y, heights[y * n + x], axis ? 0.63 : 0.98);
        append(x, y, base, axis ? 0.63 : 0.98);
      }
    }
  }
  return points;
}

function strips(step) {
  const indices = new Uint32Array((cells / step + 4) * (2 * (cells / step + 1) + 1));
  let offset = 0;
  function row(start, stride, next) {
    for (let i = 0; i <= cells; i += step) {
      indices[offset++] = start + i * stride;
      indices[offset++] = start + i * stride + next;
    }
    indices[offset++] = 0xffffffff;
  }
  for (let j = 0; j < cells; j += step) row(j * n, 1, step * n);
  for (let i = 0; i < 4; i++) row(n * n + 2 * i * n, 2, 1);
  return indices;
}

export function renderer(gl, { heights, tint }) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const uniform = (name) => gl.getUniformLocation(program, name);
  const angles = uniform('angles'),
    screen = uniform('screen'),
    elevation = uniform('elevation');
  gl.uniform1f(uniform('vertical'), vertical);
  gl.enable(gl.DEPTH_TEST);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tint);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, geometry(heights), gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(0);
  const levels = [1, 4].map((step) => {
    const buffer = gl.createBuffer(),
      indices = strips(step);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    return { buffer, count: indices.length };
  });
  return ({ width, height, c, s, t, r, scale, cx, cy }, contours, moving) => {
    const ratio = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(2400000 / (width * height)));
    const w = Math.round(width * ratio),
      h = Math.round(height * ratio);
    if (gl.canvas.width !== w) gl.canvas.width = w;
    if (gl.canvas.height !== h) gl.canvas.height = h;
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(angles, c, s, t, r);
    gl.uniform4f(
      screen,
      (2 * scale) / width,
      (-2 * scale) / height,
      (2 * cx) / width - 1,
      1 - (2 * cy) / height,
    );
    gl.uniform1i(elevation, contours);
    const level = levels[moving ? 1 : 0];
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, level.buffer);
    gl.drawElements(gl.TRIANGLE_STRIP, level.count, gl.UNSIGNED_INT, 0);
  };
}
