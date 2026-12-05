// The works share the browser's graphics stack, but retain separate render passes.
function makeProgram(gl, vertex, fragment) {
  const shaders = [vertex, fragment].map((code, index) => {
    const shader = gl.createShader(index ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER);
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    return shader;
  });
  const program = gl.createProgram();
  for (const shader of shaders) gl.attachShader(program, shader);
  gl.linkProgram(program);
  for (const shader of shaders) gl.deleteShader(shader);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  return program;
}

const particleVertex = `
attribute vec3 aPoint;
attribute vec3 aColor;
uniform vec3 uAngles;
uniform vec3 uLayout;
uniform float uScatter;
uniform float uTime;
uniform float uStars;
uniform float uSurface;
uniform float uPixelScale;
uniform float uDisplayScale;
varying vec3 vColor;
varying float vAlpha;
mat2 turn(float a) { return mat2(cos(a), sin(a), -sin(a), cos(a)); }
float seed(vec3 p) { return fract(sin(dot(p,vec3(37.71,73.39,26.43))) * 43758.5453); }
void main() {
  if (uStars > 0.5) {
    gl_Position = vec4(aPoint.xy + vec2(0.006*sin(uTime*.25+aPoint.z*41.),0.004*cos(uTime*.13+aPoint.z*30.)),0.,1.);
    gl_PointSize = (1.15 + aPoint.z * 3.4) * uPixelScale;
    vColor = aColor;
    vAlpha = 0.23 + 0.42 * aPoint.z;
    return;
  }
  float random = seed(aPoint);
  vec3 p = aPoint;
  vec3 drift = vec3(seed(p.yzx+.13), seed(p.zxy+.46), seed(p+.91)) * 2. - 1.;
  float haze = (.006 + pow(random, 5.) * .094);
  p += drift * (haze + uScatter * mix(.11, 1.5, random));
  p += sin(aPoint.zxy * 3.9 + uTime * .48) * uScatter * .12;
  p.xz = turn(uAngles.y) * p.xz;
  p.yz = turn(uAngles.x) * p.yz;
  p.xy = turn(uAngles.z) * p.xy;
  float depth = 1. + p.z * .17;
  vec2 xy = p.xy / max(.63, depth) * uLayout.xy + vec2(uLayout.z, 0.);
  gl_Position = vec4(xy, 0., 1.);
  float dispersion = smoothstep(.03, .55, uScatter);
  float cloudPoint = (mix(1.3, 3.3, pow(random, 4.)) + uScatter * .45) * uPixelScale;
  gl_PointSize = max(cloudPoint, 1.12 * uDisplayScale * dispersion);
  vColor = max(aColor, vec3(.075 + .06 * dispersion));
  vAlpha = (.072 + random * .26) * (1. + .64 * dispersion) * (1. - .12*p.z) * (1. - uSurface);
}
`;

const particleFragment = `
precision mediump float;
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec2 cell = gl_PointCoord * 2. - 1.;
  float falloff = 1. - smoothstep(.03, 1., dot(cell,cell));
  gl_FragColor = vec4(vColor, vAlpha * falloff);
}
`;

const detailVertex = `
attribute vec3 aPoint;
attribute vec3 aNormal;
attribute vec2 aUv;
uniform vec3 uAngles;
uniform vec3 uLayout;
varying vec2 vUv;
varying vec3 vNormal;
mat2 turn(float a) { return mat2(cos(a), sin(a), -sin(a), cos(a)); }
vec3 rotate(vec3 p) {
  p.xz = turn(uAngles.y) * p.xz;
  p.yz = turn(uAngles.x) * p.yz;
  p.xy = turn(uAngles.z) * p.xy;
  return p;
}
void main() {
  vec3 p = rotate(aPoint);
  float depth = max(.63, 1. + p.z * .17);
  gl_Position = vec4(p.xy * uLayout.xy + vec2(uLayout.z * depth, 0.), p.z * .42, depth);
  vUv = aUv;
  vNormal = rotate(aNormal);
}
`;

const detailFragment = `
precision mediump float;
uniform sampler2D uTexture;
uniform float uOpacity;
varying vec2 vUv;
varying vec3 vNormal;
void main() {
  vec3 pixels = texture2D(uTexture, vUv).rgb;
  vec3 normal = normalize(vNormal + vec3(0., 0., .0001));
  // Photographs already contain surface lighting. Preserve it on both faces and shade the edge.
  float facing = abs(normal.z);
  float edgeLight = .70 + .24 * max(0., dot(normal, vec3(-.38, .38, -.84)));
  vec3 color = pixels * mix(edgeLight, 1., smoothstep(.12, .85, facing));
  gl_FragColor = vec4(color, uOpacity);
}
`;

export function createParticleRenderer(canvas) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return null;
  const program = makeProgram(gl, particleVertex, particleFragment);
  const locations = Object.fromEntries(["uAngles", "uLayout", "uScatter", "uTime", "uStars", "uSurface", "uPixelScale", "uDisplayScale"].map((name) => [name, gl.getUniformLocation(program, name)]));
  const surfaceProgram = makeProgram(gl, detailVertex, detailFragment);
  const details = Object.fromEntries(["uAngles", "uLayout", "uOpacity", "uTexture"].map((name) => [name, gl.getUniformLocation(surfaceProgram, name)]));
  const meshAttributes = ["aPoint", "aNormal", "aUv"].map((name) => gl.getAttribLocation(surfaceProgram, name));
  const textureLimit = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  const anisotropy = gl.getExtension("EXT_texture_filter_anisotropic");
  const point = gl.getAttribLocation(program, "aPoint");
  const color = gl.getAttribLocation(program, "aColor");
  const stars = gl.createBuffer();
  const models = new Map();
  let closeModel;
  const ambient = new Float32Array(174 * 6);
  for (let i = 0; i < ambient.length; i += 6) {
    ambient[i] = Math.random() * 2 - 1;
    ambient[i + 1] = Math.random() * 2 - 1;
    ambient[i + 2] = Math.random();
    const green = ambient[i + 2] > .82;
    ambient[i + 3] = green ? .15 : .45;
    ambient[i + 4] = green ? .9 : .52;
    ambient[i + 5] = green ? .39 : .60;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, stars);
  gl.bufferData(gl.ARRAY_BUFFER, ambient, gl.STATIC_DRAW);
  function bind(buffer) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(point);
    gl.enableVertexAttribArray(color);
    gl.vertexAttribPointer(point, 3, gl.FLOAT, false, 24, 0);
    gl.vertexAttribPointer(color, 3, gl.FLOAT, false, 24, 12);
  }
  function uploadDetail(index, bytes, image) {
    const header = new DataView(bytes);
    const count = header.getUint32(4, true);
    const triangles = header.getUint32(8, true);
    const start = 12 + count * 32;
    if (header.getUint32(0, true) !== 0x314d4454 || !count || count > 65535 ||
      !triangles || triangles % 3 || bytes.byteLength !== start + triangles * 2) {
      throw new Error("Invalid detail mesh");
    }

    if (closeModel) {
      gl.deleteBuffer(closeModel.vertices);
      gl.deleteBuffer(closeModel.indices);
      gl.deleteTexture(closeModel.texture);
    }
    const vertices = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(bytes, 12, count * 8), gl.STATIC_DRAW);
    const indices = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(bytes, start, triangles), gl.STATIC_DRAW);

    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    const width = canvas.clientWidth * (devicePixelRatio || 1);
    const size = Math.min(textureLimit, width < 680 ? 2048 : 4096);
    let source = image;
    if (image.naturalWidth > size || image.naturalHeight > size) {
      source = document.createElement("canvas");
      source.width = source.height = size;
      source.getContext("2d").drawImage(image, 0, 0, size, size);
    }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    if (anisotropy) {
      gl.texParameterf(gl.TEXTURE_2D, anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,
        Math.min(8, gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    }
    closeModel = { index, vertices, indices, texture, count: triangles };
  }

  function drawDetail(angle, layout, opacity) {
    gl.useProgram(surfaceProgram);
    gl.enable(gl.DEPTH_TEST);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform3fv(details.uAngles, angle);
    gl.uniform3fv(details.uLayout, layout);
    gl.uniform1f(details.uOpacity, opacity);
    gl.uniform1i(details.uTexture, 0);
    gl.bindTexture(gl.TEXTURE_2D, closeModel.texture);
    gl.bindBuffer(gl.ARRAY_BUFFER, closeModel.vertices);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, closeModel.indices);
    for (const [i, attribute] of meshAttributes.entries()) {
      gl.enableVertexAttribArray(attribute);
      gl.vertexAttribPointer(attribute, i === 2 ? 2 : 3, gl.FLOAT, false, 32, i * 12);
    }
    gl.drawElements(gl.TRIANGLES, closeModel.count, gl.UNSIGNED_SHORT, 0);
    for (const attribute of meshAttributes) gl.disableVertexAttribArray(attribute);
    gl.disable(gl.DEPTH_TEST);
  }

  let quality = 1;
  let displayWidth = 0;
  function resize() {
    if (!displayWidth) return;
    const ideal = Math.min(1920, Math.max(540, displayWidth * Math.min(devicePixelRatio || 1, 2.5)));
    const width = Math.round(ideal * quality);
    if (width === canvas.width) return;
    canvas.width = width;
    canvas.height = Math.round(width * 9 / 16);
  }
  new ResizeObserver(([entry]) => {
    displayWidth = entry.contentRect.width;
    resize();
  }).observe(canvas);

  return {
    setQuality(value) { quality = value; resize(); },
    add(index, bytes) {
      if (models.has(index)) return;
      const data = new DataView(bytes);
      const vertices = new Float32Array(bytes.byteLength / 9 * 6);
      for (let offset = 0, position = 0; offset < bytes.byteLength; offset += 9, position += 6) {
        for (let axis = 0; axis < 3; axis++) {
          vertices[position + axis] = data.getInt16(offset + axis * 2, true) / 15000;
          vertices[position + axis + 3] = data.getUint8(offset + axis + 6) / 255;
        }
      }
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
      models.set(index, { buffer, count: vertices.length / 6 });
    },
    addDetail: uploadDetail,
    hasDetail: (index) => closeModel?.index === index,
    draw({ index, angle, zoom, centered, scatter, detail, time }) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(.011, .011, .017, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(program);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      gl.uniform1f(locations.uTime, time);
      gl.uniform1f(locations.uPixelScale, canvas.width / 960);
      gl.uniform1f(locations.uDisplayScale, canvas.width / (displayWidth || canvas.width));
      gl.uniform1f(locations.uStars, 1);
      bind(stars);
      gl.drawArrays(gl.POINTS, 0, ambient.length / 6);
      const layout = [zoom * .34, zoom * .60, centered];
      const surface = closeModel?.index === index ? (1 - Math.min(1, scatter * 3)) * detail : 0;
      if (surface > .005) drawDetail(angle, layout, surface);
      const model = models.get(index);
      if (!model) return;
      gl.useProgram(program);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      gl.uniform1f(locations.uStars, 0);
      gl.uniform3fv(locations.uAngles, angle);
      gl.uniform3fv(locations.uLayout, layout);
      gl.uniform1f(locations.uScatter, scatter);
      gl.uniform1f(locations.uSurface, surface);
      bind(model.buffer);
      gl.drawArrays(gl.POINTS, 0, Math.floor(model.count * (.54 + quality * .46)));
    },
  };
}

const wakeVertex = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * .5 + .5;
  gl_Position = vec4(aPosition,0.,1.);
}
`;

const wakeFragment = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uHistory;
uniform vec2 uBody[6];
uniform vec4 uState;
uniform float uWarmth;
uniform float uTime;
uniform float uRetention;
uniform float uMemory;
uniform float uPresent;
uniform int uShow;

float hash(vec2 p) {
  p = fract(p * vec2(123.34,456.21));
  p += dot(p,p+45.32);
  return fract(p.x*p.y);
}
float noise(vec2 p) {
  vec2 cell=floor(p), local=fract(p);
  local=local*local*(3.-2.*local);
  return mix(mix(hash(cell),hash(cell+vec2(1,0)),local.x),
    mix(hash(cell+vec2(0,1)),hash(cell+vec2(1,1)),local.x),local.y);
}
float field(vec2 p) {
  mat2 turn=mat2(.80,.60,-.60,.80);
  return .55*noise(p)+.26*noise(turn*p*2.02+7.9)+.12*noise(p*4.07+22.1)+.07*noise(p*8.2+43.5);
}
void main() {
  vec2 uv = vUv;
  if (uShow == 1) {
    vec3 trails = texture2D(uHistory, uv).rgb;
    vec3 idle = vec3(.003,.006,.014) + .002*sin(uTime*.31)*vec3(.5,.8,1.);
    vec3 residue = vec3(.038,.009,.003)*uMemory;
    gl_FragColor = vec4(clamp(trails+idle+residue*uPresent,0.,1.),1.);
    return;
  }
  float bodySpan=uState.x, motion=uState.y, strain=uState.z, capacity=uState.w;
  vec2 metric=vec2(1.7778,1.);
  vec2 p=(uv-.5)*metric;
  vec2 push=vec2(0);
  for (int i=0;i<6;i++) {
    vec2 d=(uv-uBody[i])*metric;
    push+=d*exp(-dot(d,d)*27.);
  }
  vec2 flow=vec2(field(p*3.4+uTime*.043),field(p*3.1-18.-uTime*.037))-.5;
  vec2 warped = p + flow * (.24 + .45*bodySpan) - push * motion * .69;
  warped.x += max(uWarmth,strain) * .055 * sin(warped.y*37.+field(p*4.7)*5.+uTime*.82);
  vec2 drift=vec2(uTime*.031,-uTime*.025);
  float value=field(warped*3.2+drift+vec2(.82,-.3));
  float border=abs(value-.56);
  float line=(1.-smoothstep(.004,.021,border));
  float glow=exp(-border*48.);
  float sections=smoothstep(.21,.64,field(warped*1.63+vec2(-.2,11.)));
  float strength=(line*.53+glow*.19)*sections*(.33+.67*capacity);
  float spectral=clamp(uWarmth,0.,1.);
  vec3 cyan=mix(vec3(.16,.61,.83),vec3(.65,.73,.79),spectral*.48);
  vec3 color=mix(cyan,vec3(1.,.27,.051),spectral);
  vec2 oldUv=(uv-.5)/1.001+.5 + push*.006*motion - flow*.0019;
  vec3 prior=texture2D(uHistory,clamp(oldUv,0.,1.)).rgb*uRetention;
  vec3 current = color * strength * uPresent;
  gl_FragColor=vec4(max(prior,current),1.);
}
`;

export function createWakeRenderer(canvas) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return null;
  const program = makeProgram(gl, wakeVertex, wakeFragment);
  const vertices = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const attribute = gl.getAttribLocation(program, "aPosition");
  gl.enableVertexAttribArray(attribute);
  gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0);
  gl.useProgram(program);
  gl.activeTexture(gl.TEXTURE0);
  const buffers = Array.from({ length: 2 }, () => {
    const texture = gl.createTexture();
    const target = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return { texture, target };
  });
  const uniforms = Object.fromEntries(["uBody[0]", "uState", "uWarmth", "uTime", "uRetention", "uMemory", "uPresent", "uShow"].map((name) => [name, gl.getUniformLocation(program, name)]));
  let displayWidth = canvas.width;
  let historyWidth = 0;
  let historyHeight = 0;
  let quality = 1;
  let current = 0;
  function resize() {
    if (!displayWidth) return;
    const ideal = Math.round(Math.min(1536, Math.max(540, displayWidth * Math.min(devicePixelRatio || 1, 2))));
    canvas.width = ideal;
    canvas.height = Math.round(ideal * 9 / 16);
    const width = Math.round(Math.min(1120, ideal) * quality);
    if (width === historyWidth) return;
    historyWidth = width;
    historyHeight = Math.round(width * 9 / 16);
    for (const { texture, target } of buffers) {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, historyWidth, historyHeight, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  resize();
  new ResizeObserver(([entry]) => {
    displayWidth = entry.contentRect.width;
    resize();
  }).observe(canvas);
  return {
    setQuality(value) { quality = value; resize(); },
    draw({ pose, span, movement, strain, warmth, capacity, presence, memory, persistence, time }) {
      const past = buffers[current];
      current = 1 - current;
      const next = buffers[current];
      gl.viewport(0, 0, historyWidth, historyHeight);
      gl.uniform2fv(uniforms["uBody[0]"], pose);
      gl.uniform4f(uniforms.uState, span, movement, strain, capacity);
      gl.uniform1f(uniforms.uWarmth, warmth);
      gl.uniform1f(uniforms.uTime, time);
      gl.uniform1f(uniforms.uRetention, persistence);
      gl.uniform1f(uniforms.uMemory, memory);
      gl.uniform1f(uniforms.uPresent, presence);
      gl.uniform1i(uniforms.uShow, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, next.target);
      gl.bindTexture(gl.TEXTURE_2D, past.texture);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.bindTexture(gl.TEXTURE_2D, next.texture);
      gl.uniform1i(uniforms.uShow, 1);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}
