import { createParticleRenderer, createWakeRenderer } from "./renderers.js?v=7";
import { createCanvasParticleRenderer, createCanvasWakeRenderer } from "./canvas-renderers.js?v=8";

const byId = (id) => document.getElementById(id);
const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const approach = (value, target, delta, seconds) => value + (target - value) * (1 - Math.exp(-delta / seconds));
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const pressed = (id, on) => byId(id).setAttribute("aria-pressed", String(on));
const isEnglish = () => document.documentElement.lang === "en";
const copy = (zh, en) => isEnglish() ? en : zh;
const query = new URLSearchParams(location.search);
const embedded = query.get("embed") === "1" && window.parent !== window;
const portfolioOrigin = location.origin;
if (embedded) document.documentElement.classList.add("is-embedded");
function setText(node, zh, en) {
  node.dataset.zh = zh;
  node.dataset.en = en;
  node.textContent = copy(zh, en);
}

const objects = [
  {
    date: "c. 1910",
    zh: "妇女参政运动旗帜横条胸针", en: "Votes for Women flag bar brooch",
    descZh: "珐琅小旗上写着「Votes for Women」，并用了紫、白、绿三色。胸针把争取选举权的口号带到日常穿戴和公共场合。",
    descEn: "A small enamel flag reads ‘Votes for Women’. Its purple, white and green colours made the campaign visible on everyday clothing and at public gatherings.",
    angle: [-.23, .23, .09], detailScale: 2.04, bounds: [1.02, .45, .235],
    source: "https://www.londonmuseum.org.uk/collections/v/object-944822/brooch-bar-brooch/",
    sourceLabel: ["伦敦博物馆图录", "London Museum catalogue"],
    facts: ["约 1910 年，镀金扣件配珐琅旗，长 42 毫米、宽 27 毫米。伦敦博物馆藏品编号 2015.36/14，原属妇女社会与政治联盟（WSPU）成员多萝西·路易丝·梅耶。", "London Museum 2015.36/14, c. 1910. A gilt metal fastening holds an enamel flag. The museum records a length of 42 mm and a width of 27 mm. The brooch belonged to Dorothy Louise Meihè, who was active in the Women’s Social and Political Union (WSPU)."],
    evidence: ["旗面和扣件参照这件胸针的正面与斜角照片，厚度按照片估算。", "The flag and fastening follow front and angled photographs of this brooch. Depth is estimated from the photographs."],
  },
  {
    date: "1903",
    zh: "妇女参政运动者便士", en: "Suffragette penny",
    descZh: "「Votes for Women」字样被打在一枚流通的便士上。硬币从一双手传到另一双手时，也把争取选举权的诉求带进日常交易。",
    descEn: "The words ‘Votes for Women’ were struck into a circulating penny. As the coin passed from hand to hand, the claim to the vote moved into everyday transactions.",
    angle: [-.08, .31, -.12], detailScale: 1.48, bounds: [1, 1, .06],
    source: "https://artsandculture.google.com/asset/suffragette-defaced-penny-united-kingdom/fQHNhgeqhbsjPQ?hl=en",
    sourceLabel: ["大英博物馆展签", "British Museum object label"],
    related: "https://www.britnumsoc.org/images/PDFs/2016_BNJ_86_10_Stamped.pdf",
    relatedLabel: ["钱币学论文及正反面图", "Numismatic study with both faces"],
    facts: ["大英博物馆藏品编号 1991,0733.1，重 9.360 克。硬币铸于 1903 年，口号加刻的时间未确定。", "British Museum 1991,0733.1. The coin weighs 9.360 g and was minted in 1903. The date of the counterstamp is unknown."],
    evidence: ["正反面参照馆藏照片。背面照片原为黑白，模型按正面的铜色补色。币边厚度按同版便士估算。", "Both faces follow photographs of the British Museum coin. The monochrome reverse photograph is tinted to match the obverse. Edge thickness is estimated from pennies of the same issue."],
  },
  {
    date: "1908–1909",
    zh: "妇女参政运动腰带", en: "Suffragette belt",
    descZh: "腰带把妇女参政运动的视觉元素带进日常服饰。转动文物，可以从不同角度观察腰带的细长形状和扣合部分。",
    descEn: "The belt brought the movement’s visual language into everyday dress. Rotate it to look along the narrow shape and see how the fitting sits at its end.",
    angle: [-.15, -.11, -.16], detailScale: 2.65, bounds: [1.01, .10, .026],
    source: "https://exhibitions.ed.ac.uk/exhibitions/voices-of-textiles/textiles",
    sourceLabel: ["爱丁堡大学展览图录", "University of Edinburgh exhibition catalogue"],
    facts: ["爱丁堡大学藏品编号 EU4277，约 1908 至 1909 年。刺绣织带宽 40 毫米、长 535 毫米，镀金带扣为 53 × 53 毫米。馆方从背面的修补痕迹推测，腰带曾被改短。", "University of Edinburgh EU4277, 1908–1909. The embroidered strap measures 40 × 535 mm and the gilt metal buckle measures 53 × 53 mm. The curators suggest the belt was shortened, based on repairs visible on the reverse."],
    evidence: ["正反面展览照片用于核对花饰、扣件和粉色内衬。织带和扣件的厚度按照片估算。", "The exhibition photographs show the ornaments, fastening and pink lining. Strap and buckle thicknesses are estimated from the photographs."],
  },
  {
    date: "1909",
    zh: "霍洛威监狱胸针", en: "Holloway Prison brooch",
    descZh: "西尔维娅·潘克赫斯特设计了这枚胸针，用来表彰因参与运动入狱的女性。胸针把监禁的经历变成可以公开佩戴的标志。",
    descEn: "Sylvia Pankhurst designed the brooch to recognise women imprisoned for their part in the campaign. Wearing it made an experience of imprisonment publicly visible.",
    angle: [-.10, -.25, .12], detailScale: 1.33, bounds: [.81, 1.02, .17],
    source: "https://www.londonmuseum.org.uk/collections/v/object-43297/brooch/",
    sourceLabel: ["伦敦博物馆同型藏品 NN3738", "London Museum comparison object NN3738"],
    related: "https://www.londonmuseum.org.uk/collections/v/object-744235/brooch/",
    relatedLabel: ["同型藏品 2005.145/6 的背面与链环", "Back and chain of comparison object 2005.145/6"],
    facts: ["银质闸门和链条构成胸针主体，上面覆有紫、白、绿珐琅箭头。伦敦博物馆藏有一枚颁给路易丝·利利的同型胸针，她于 1912 年获释后得到这枚胸针。", "The design combines a silver portcullis and chains with a purple, white and green enamel arrow. London Museum holds an example presented to Louise Lilley after her release from Holloway Prison in 1912."],
    evidence: ["链环按原始正面照片复原。这件胸针的馆藏编号与背面结构待核。模型厚度参考同型藏品 NN3738 的整体深度 4 毫米，背扣为简化复原。", "The chain links follow the reference photograph. The pictured brooch’s accession number and reverse are unconfirmed. Depth follows the 4 mm overall measurement of the related object NN3738. The reverse fastening is a simplified reconstruction."],
  },
];

const stage = byId("ballot-stage");
const wakeStage = byId("wake-stage");
const wakePreview = byId("wake-preview");
let ballotRenderer;
let wakeRenderer;
function startRenderer(canvas, gpu, canvas2d, replace = false) {
  if (!replace) {
    try {
      const renderer = gpu(canvas);
      if (renderer) return renderer;
    } catch (error) { console.warn(error); }
  }
  const fallback = canvas.cloneNode();
  canvas.replaceWith(fallback);
  return canvas2d(fallback);
}
ballotRenderer = startRenderer(byId("ballot-canvas"), createParticleRenderer, createCanvasParticleRenderer);
wakeRenderer = startRenderer(byId("wake-canvas"), createWakeRenderer, createCanvasWakeRenderer);
if (!wakeRenderer) {
  byId("wake-fallback").hidden = false;
}
const handCanvas = byId("hand-outline");
const handInk = handCanvas.getContext("2d");
let selected = 0;
let selectionRevision = 0;
let scatter = false;
let closeup = false;
let scatterLevel = 0;
let diffusion = 0;
let scatteredInScene = 0;
let sceneZoom = 1;
let sceneCenter = -.44;
let detailBlend = 0;
let drag;
let angle = [...objects[0].angle];
let handRotation;
let handsForDisplay = {};
const modelDownloads = new Map();
const detailDownloads = new Map();
const displayMode = byId("display-mode");
function reportBasicGraphics() {
  displayMode.hidden = !(ballotRenderer?.loadDetail || wakeRenderer?.basic);
}
reportBasicGraphics();

byId("ballot-canvas").addEventListener("webglcontextlost", (event) => {
  event.preventDefault();
  ballotRenderer = startRenderer(event.target, createParticleRenderer, createCanvasParticleRenderer, true);
  modelDownloads.clear();
  detailDownloads.clear();
  reportBasicGraphics();
  selectObject(selected);
});
byId("wake-canvas").addEventListener("webglcontextlost", (event) => {
  event.preventDefault();
  wakeRenderer = startRenderer(event.target, createWakeRenderer, createCanvasWakeRenderer, true);
  byId("wake-fallback").hidden = Boolean(wakeRenderer);
  setWakeLive(false);
  reportBasicGraphics();
});

function downloadModel(index) {
  if (!modelDownloads.has(index)) {
    modelDownloads.set(index, fetch("assets/object-" + (index + 1) + ".bin?v=4").then(async (response) => {
      if (!response.ok) throw new Error("Model download failed");
      const bytes = await response.arrayBuffer();
      if (!bytes.byteLength || bytes.byteLength % 9) throw new Error("Invalid particle data");
      ballotRenderer.add(index, bytes);
    }).catch((error) => {
      modelDownloads.delete(index);
      throw error;
    }));
  }
  return modelDownloads.get(index);
}

function downloadDetail(index) {
  if (!ballotRenderer) return Promise.resolve(false);
  if (ballotRenderer.hasDetail(index)) return Promise.resolve(true);
  if (!detailDownloads.has(index)) {
    if (ballotRenderer.loadDetail) {
      return ballotRenderer.loadDetail(index).catch(() => false);
    }
    const image = new Image();
    image.src = "assets/detail-" + (index + 1) + ".webp?v=4";
    const mesh = fetch("assets/detail-" + (index + 1) + ".mesh?v=4").then((response) => {
      if (!response.ok) throw new Error("Detail mesh unavailable");
      return response.arrayBuffer();
    });
    detailDownloads.set(index, Promise.all([mesh, image.decode()]).then(([bytes]) => {
      if (index !== selected) return false;
      ballotRenderer.addDetail(index, bytes, image);
      return true;
    }).catch(() => false).finally(() => detailDownloads.delete(index)));
  }
  return detailDownloads.get(index);
}

function loadCloseup() {
  const index = selected;
  const label = byId("detail-status");
  if (!closeup || ballotRenderer?.hasDetail(index)) {
    label.hidden = true;
    return;
  }
  setText(label, "正在加载文物特写…", "Loading the object close-up…");
  label.hidden = false;
  downloadDetail(index).then((ready) => {
    if (selected !== index || !closeup) return;
    if (ready) label.hidden = true;
    else setText(label, "特写暂时无法加载，仍可查看粒子。", "The close-up could not load. The particles are still visible.");
  });
}

function setScatter(active) {
  scatter = active;
  if (!active) diffusion = 0;
  pressed("scatter", active);
  setText(byId("scatter"), active ? "恢复文物" : "散开粒子", active ? "Restore object" : "Scatter");
}
function setCloseup(active) {
  closeup = active;
  stage.classList.toggle("is-close", active);
  pressed("closeup", active);
  setText(byId("closeup"), active ? "返回展品说明" : "看特写", active ? "Back to object info" : "Close-up");
  if (active) {
    handRotation = undefined;
    angle = [0, 0, 0];
  }
  loadCloseup();
}
async function selectObject(index) {
  selected = (index + objects.length) % objects.length;
  const revision = ++selectionRevision;
  const item = objects[selected];
  angle = closeup ? [0, 0, 0] : [...item.angle];
  if (closeup) sceneZoom = item.detailScale;
  handRotation = undefined;
  setText(byId("object-title"), item.zh, item.en);
  setText(byId("object-note"), item.descZh, item.descEn);
  setText(byId("object-facts"), ...item.facts);
  setText(byId("object-evidence"), ...item.evidence);
  const catalogue = byId("object-catalogue");
  catalogue.href = item.source;
  setText(catalogue, ...item.sourceLabel);
  const related = byId("object-related");
  related.hidden = !item.related;
  if (item.related) {
    related.href = item.related;
    setText(related, ...item.relatedLabel);
  } else related.removeAttribute("href");
  document.querySelector(".object-date").textContent = item.date;
  document.querySelector(".object-name").textContent = item.en;
  document.querySelector(".object-caption").textContent = item.descEn;
  byId("label-original").src = "assets/label-" + (selected + 1) + ".webp";
  if (closeup) loadCloseup();
  const status = byId("ballot-status");
  if (!ballotRenderer) {
    setText(status, "这台设备无法显示实时粒子，可以观看下方的原作录像。", "Live particles are unavailable on this device. The original recording is below.");
    return;
  }
  status.hidden = false;
  setText(status, "正在加载粒子…", "Loading particles…");
  try {
    await downloadModel(selected);
    if (revision === selectionRevision) status.hidden = true;
  } catch {
    if (revision === selectionRevision) setText(status, "模型加载失败。切换文物后可以重试。", "This object did not load. Switch objects to try again.");
  }
}

byId("previous").addEventListener("click", () => selectObject(selected - 1));
byId("next").addEventListener("click", () => selectObject(selected + 1));
byId("closeup").addEventListener("click", () => setCloseup(!closeup));
byId("scatter").addEventListener("click", () => setScatter(!scatter));
byId("spread").addEventListener("input", (event) => {
  scatterLevel = Number(event.target.value) / 100;
  diffusion = scatterLevel * .14;
});
scatterLevel = Number(byId("spread").value) / 100;
stage.addEventListener("pointerdown", (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
  stage.setPointerCapture(drag.id);
});
stage.addEventListener("pointermove", (event) => {
  if (drag?.id !== event.pointerId) return;
  const width = stage.clientWidth;
  angle[1] += (event.clientX - drag.x) * 6 / width;
  angle[0] += (event.clientY - drag.y) * 6 / width;
  drag.x = event.clientX;
  drag.y = event.clientY;
});
stage.addEventListener("lostpointercapture", () => { drag = undefined; });
stage.addEventListener("keydown", (event) => {
  const turn = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[event.key];
  if (!turn) return;
  event.preventDefault();
  handRotation = undefined;
  angle[0] += turn[0] * .20;
  angle[1] += turn[1] * .20;
});

function drawHands() {
  if (!handInk) return;
  handInk.clearRect(0, 0, handCanvas.width, handCanvas.height);
  handInk.fillStyle = "#e9e7db";
  for (const [role, points] of Object.entries(handsForDisplay)) {
    const x = role === "Right" ? 129 : 76;
    const wrist = points[0];
    for (const point of points) {
      handInk.beginPath();
      handInk.arc(x + clamp((point.x - wrist.x) * 112, -22, 22),
        480 + clamp((point.y - wrist.y) * 112, -38, 21), 1.55, 0, Math.PI * 2);
      handInk.fill();
    }
  }
}

const resting = new Float32Array([.41,.60, .59,.60, .30,.43, .70,.43, .45,.29, .55,.29]);
let activePose;
let lastPose = -Infinity;
let poseEnergy = 0;
let wristEnergy = 0;
let poseSpan = 0;
let span = 0;
let load = 0;
let motion = 0;
let presence = 0;
let water = 1;
let power = 1;
let refill = 0;
let strain = 0;
let warmth = 0;
let memory = 0;
let time = 0;
let action;
let until = 0;

function simulate(next) {
  action = action === next ? undefined : next;
  until = time + (action === "refill" ? 6 : 5);
  pressed("move", action === "move");
  pressed("refill", action === "refill");
  ensureFrame();
}
byId("move").addEventListener("click", () => simulate("move"));
byId("refill").addEventListener("click", () => simulate("refill"));

function recordPose(result, now) {
  const points = result.landmarks[0];
  if (!points || [11,12,15,16].some((i) => (points[i].visibility ?? 0) < .38)) return false;
  const coords = new Float32Array([11,12,15,16,23,24].flatMap((i) => [
    1 - points[i].x, 1 - points[i].y,
  ]));
  const width = Math.max(.025, Math.hypot(coords[0] - coords[2], coords[1] - coords[3]));
  const wristDistance = Math.hypot(coords[4] - coords[6], coords[5] - coords[7]);
  const seconds = (now - lastPose) / 1000;
  if (activePose && seconds > 0 && seconds < .38) {
    const difference = coords.reduce((sum, value, i) => sum + (value - activePose[i]) ** 2, 0);
    const speed = Math.sqrt(difference) / seconds;
    poseEnergy = approach(poseEnergy, clamp((speed - .3) / 7.7), seconds, .12);
    // Measure wrists relative to the shoulder midpoint so a small camera shift doesn't warm the image.
    const shoulderX = (coords[0] + coords[2] - activePose[0] - activePose[2]) / 2;
    const shoulderY = (coords[1] + coords[3] - activePose[1] - activePose[3]) / 2;
    const leftSpeed = Math.hypot(coords[4] - activePose[4] - shoulderX, coords[5] - activePose[5] - shoulderY);
    const rightSpeed = Math.hypot(coords[6] - activePose[6] - shoulderX, coords[7] - activePose[7] - shoulderY);
    const wristSpeed = Math.max(leftSpeed, rightSpeed) / (seconds * width);
    wristEnergy = approach(wristEnergy, clamp((wristSpeed - .55) / 4.2), seconds, .10);
  } else {
    poseEnergy = 0;
    wristEnergy = 0;
  }
  poseSpan = clamp((wristDistance / width - .25) / 1.75);
  activePose = coords;
  lastPose = now;
  return true;
}

function signalAt(now) {
  // Independent slow variations, with the original outage/unstable/connected thresholds.
  return .52 + .21 * Math.sin(now * (Math.PI / 6) + 1.8)
    + .047 * Math.sin(now * 1.03 - .4) + .019 * Math.sin(now * 2.07 + .9);
}
function setMeter(id, value) {
  const percent = Math.round(value * 100);
  const label = byId(id + "-value");
  const text = percent + "%";
  if (label.textContent === text) return;
  byId(id).value = percent / 100;
  label.textContent = text;
}
function syncWakePreview() {
  if (wakeInView && !wakeStage.classList.contains("is-live") && !reducedMotion.matches) {
    wakePreview.play().catch(() => {});
  } else {
    wakePreview.pause();
  }
}
function setWakeLive(live) {
  if (wakeStage.classList.contains("is-live") === live) return;
  wakeStage.classList.toggle("is-live", live);
  syncWakePreview();
}
function updateWake(now, delta) {
  if (action && time >= until) simulate(action);
  const tracked = now - lastPose < 400;
  const moving = action === "move";
  const opening = action === "refill";
  const energy = moving ? .87 : opening || !tracked ? 0 : poseEnergy;
  const openness = opening ? 1 : moving ? .56 : tracked ? poseSpan : 0;
  const detected = tracked || action ? 1 : 0;
  presence = approach(presence, detected, delta, detected ? .25 : 4);
  span = approach(span, openness, delta, .15);
  motion = approach(motion, energy, delta, .25);
  load = approach(load, energy, delta, energy > load ? .15 : 1.5);
  refill = approach(refill, span >= .6 && detected ? 1 : 0, delta, span >= .6 && detected ? .8 : .15);
  water = clamp(water + delta * (-.08 * Math.max(0, load - .25) + (refill >= .9 ? .1 : 0)));
  power = clamp(power + delta * (.012 - .05 * load));
  const capacity = (water + power) / 2;
  const overload = clamp((motion * (1 - capacity)) / .15);
  strain = approach(strain, overload, delta, overload > strain ? .37 : 1.2);
  const nextWarmth = moving ? .95 : opening || !tracked ? 0 : wristEnergy;
  warmth = approach(warmth, nextWarmth, delta, nextWarmth > warmth ? .13 : .55);
  memory = approach(memory, warmth, delta, warmth > memory ? .7 : 5);
  setMeter("water", water);
  setMeter("power", power);
  const value = signalAt(time);
  const signal = byId("signal");
  const state = value < .45 ? "offline" : value < .55 ? "unstable" : "connected";
  if (signal.dataset.state !== state) {
    signal.dataset.state = state;
    if (state === "offline") setText(signal, "已断开", "Disconnected");
    if (state === "unstable") setText(signal, "不稳定", "Unstable");
    if (state === "connected") setText(signal, "已连上", "Connected");
  }
  let pose = activePose ?? resting;
  if (action) {
    pose = new Float32Array(resting);
    const drift = reducedMotion.matches ? 0 : time;
    pose[4] = opening ? .13 : .32 + .14 * Math.sin(drift * 5.6);
    pose[5] = opening ? .59 : .53 + .14 * Math.sin(drift * 8.1);
    pose[6] = opening ? .87 : .68 + .17 * Math.cos(drift * 7.8);
    pose[7] = opening ? .59 : .53 + .17 * Math.sin(drift * 4.8);
  }
  if (!wakeInView || (!detected && presence < .008 && !wakeWasDrawing)) return;
  wakeWasDrawing = Boolean(detected || presence >= .008);
  // Let the live image fill in before hiding the preview. Let live trails fade before it returns.
  const threshold = wakeStage.classList.contains("is-live") ? .20 : .56;
  const live = Boolean(wakeRenderer && presence > threshold);
  wakeRenderer?.draw({
    pose, span, movement: motion, strain, warmth, memory, presence,
    capacity: .25 + .75 * capacity,
    persistence: reducedMotion.matches ? .82 : (.92 + .065 * energy) ** (delta * 60),
    time: reducedMotion.matches ? 0 : time,
  });
  setWakeLive(live);
}

const soundTracks = {
  "ballot-sound": "assets/ballot-score.mp3",
  "wake-sound": "assets/td-audio-curated.mp3",
};
let playing;
const audio = new Audio();
audio.loop = true;
for (const [id, file] of Object.entries(soundTracks)) {
  byId(id).addEventListener("click", async () => {
    for (const key of Object.keys(soundTracks)) pressed(key, false);
    if (playing === id) {
      playing = undefined;
      audio.pause();
      return;
    }
    playing = id;
    audio.src = file;
    try {
      await audio.play();
      if (playing === id) pressed(id, true);
    } catch {
      if (playing === id) playing = undefined;
    }
  });
}

const cameraButton = byId("camera");
const swap = byId("swap");
const feed = document.createElement("video");
feed.muted = true;
feed.playsInline = true;
const mirrored = document.createElement("canvas");
const mirror = mirrored.getContext("2d");
const trackingFiles = new URL("assets/tracking/", import.meta.url);
let detectorPromise;
let detectors;
let stream;
let cameraRevision = 0;
let starting = false;
let active = false;
let swapped = false;
const lastCapture = { pose: -Infinity, hands: -Infinity };
const lastVideo = { pose: -1, hands: -1 };
let lastDetection;
const hands = {
  Left: { pinch: 0, fist: 0, pinched: false, closed: false },
  Right: { pinch: 0, fist: 0, pinched: false, closed: false },
};

const archive = byId("approach-video");
const archivePlayer = mountSeekablePlayer(archive, setText);
for (const video of document.querySelectorAll("video.reference, .exhibit-films video")) {
  mountSeekablePlayer(video, setText);
}
const approachLight = byId("approach-light");
const proximityStatus = byId("approach-status");
const proximityButton = byId("approach-try");
const dwellSeconds = 3;
let lastNear = -Infinity;
let simulatedApproach = false;
let dwell = 0;
let nearLatched = false;
let archiveAwake = false;
let archiveSound = false;

function playArchive(awake) {
  archiveAwake = awake;
  approachLight.dataset.awake = String(awake);
  archive.loop = !awake;
  archive.muted = !awake || !archiveSound;
  archivePlayer.load(awake ? "assets/suffrage-historical-context.mp4" : "assets/suffrage-marches.mp4");
}

function updateProximity(now, delta) {
  const near = simulatedApproach || (active && now - lastNear < 420);
  if (near) {
    dwell = Math.min(dwell + delta, dwellSeconds);
    if (dwell >= dwellSeconds && !nearLatched) {
      nearLatched = true;
      if (!archiveAwake) playArchive(true);
      simulatedApproach = false;
      pressed("approach-try", false);
    }
  } else {
    dwell = 0;
    nearLatched = false;
  }
  if (!near && !active && !archiveAwake && proximityStatus.dataset.zh === undefined) return;
  const seconds = Math.max(1, Math.ceil(dwellSeconds - dwell));
  const [zh, en] = archiveAwake
    ? ["已唤醒。正在播放展览左屏的历史影像。", "Awakened. Playing the historical film from the left exhibition screen."]
    : near && !nearLatched
      ? [`继续停留 ${seconds} 秒。`, `Stay there for ${seconds} ${seconds === 1 ? "second" : "seconds"}.`]
      : nearLatched
        ? ["退后一步，再靠近即可重新触发。", "Step back and approach again to retrigger."]
        : active
          ? ["向摄像头靠近，保持肩膀在画面内。", "Approach the camera and keep both shoulders in frame."]
          : ["开启摄像头后可体验距离触发。", "Enable the camera to try proximity."];
  if (proximityStatus.dataset.zh !== zh) setText(proximityStatus, zh, en);
}

proximityButton.addEventListener("click", () => {
  if (archiveAwake) return;
  simulatedApproach = !simulatedApproach;
  if (simulatedApproach && archive.paused) archivePlayer.load();
  pressed("approach-try", simulatedApproach);
  ensureFrame();
});
byId("approach-audio").addEventListener("click", () => {
  archiveSound = !archiveSound;
  pressed("approach-audio", archiveSound);
  archive.muted = !archiveAwake || !archiveSound;
  if (archiveAwake && archiveSound) archivePlayer.load();
});
archive.addEventListener("ended", () => {
  if (archiveAwake) playArchive(false);
  updateProximity(performance.now(), 0);
});

function cameraStatus(zh, en) {
  setText(byId("camera-status"), zh, en);
}
function loadDetectors() {
  if (!detectorPromise) {
    detectorPromise = import(new URL("vision_bundle.js", trackingFiles)).then(async (vision) => {
      const files = await vision.FilesetResolver.forVisionTasks(new URL("wasm", trackingFiles).href);
      const options = (name) => ({
        runningMode: "VIDEO",
        baseOptions: { modelAssetPath: new URL(name + ".task", trackingFiles).href },
      });
      const results = await Promise.allSettled([
        vision.GestureRecognizer.createFromOptions(files, {
          ...options("gesture_recognizer"), numHands: 2,
          cannedGesturesClassifierOptions: { categoryAllowlist: ["Closed_Fist"] },
        }),
        vision.PoseLandmarker.createFromOptions(files, { ...options("pose_landmarker_lite"), numPoses: 1 }),
      ]);
      if (results.some((result) => result.status === "fulfilled")) return results.map((result) => result.value);
      throw new Error("Tracking could not start");
    }).catch((error) => {
      detectorPromise = undefined;
      throw error;
    });
  }
  return detectorPromise;
}

function stopCamera() {
  cameraRevision++;
  feed.pause();
  for (const track of stream?.getTracks() ?? []) track.stop();
  feed.srcObject = null;
  stream = undefined;
  starting = active = false;
  lastVideo.pose = lastVideo.hands = -1;
  lastCapture.pose = lastCapture.hands = -Infinity;
  lastPose = -Infinity;
  lastNear = -Infinity;
  updateProximity(performance.now(), 0);
  lastDetection = undefined;
  handsForDisplay = {};
  handRotation = undefined;
  drawHands();
  for (const state of Object.values(hands)) {
    state.pinch = state.fist = 0;
    state.closed = state.pinched = false;
  }
  setText(cameraButton, "开启摄像头", "Enable camera");
  swap.hidden = true;
  cameraStatus("摄像头画面只在你的设备上处理。也可以使用下方的按钮体验。",
    "Camera images stay on your device. You can also try both works with the controls below.");
}
cameraButton.addEventListener("click", async () => {
  if (active || starting) return stopCamera();
  if (!navigator.mediaDevices?.getUserMedia) {
    cameraStatus("当前浏览器无法开启摄像头。可以使用下方的按钮体验。", "This browser cannot open a camera here. You can use the controls below.");
    return;
  }
  const revision = ++cameraRevision;
  starting = true;
  setText(cameraButton, "取消开启", "Cancel start");
  cameraStatus("正在等待摄像头授权…", "Waiting for camera permission…");
  const tracking = loadDetectors();
  tracking.catch(() => {});
  try {
    const input = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" }, audio: false,
    });
    if (revision !== cameraRevision) {
      for (const track of input.getTracks()) track.stop();
      return;
    }
    stream = input;
    for (const track of stream.getVideoTracks()) {
      track.addEventListener("ended", () => {
        if (revision !== cameraRevision) return;
        stopCamera();
        cameraStatus("摄像头已断开，可以重新开启。", "The camera disconnected. You can start it again.");
      });
    }
    feed.srcObject = input;
    await feed.play();
    if (revision !== cameraRevision) return;
    cameraStatus("正在加载两件作品的动作识别…", "Loading hand and body tracking…");
    const ready = await tracking;
    if (revision !== cameraRevision) return;
    detectors = ready;
    starting = false;
    active = true;
    setText(cameraButton, "关闭摄像头", "Turn camera off");
    swap.hidden = false;
    if (!archiveAwake && archive.paused && proximityInView) archivePlayer.load();
    ensureFrame();
  } catch (error) {
    if (revision !== cameraRevision) return;
    stopCamera();
    if (error.name === "NotAllowedError" || error.name === "SecurityError") {
      cameraStatus("摄像头未授权。可以改用按钮，或在浏览器设置中允许摄像头。", "Camera permission was not granted. Use the controls below or allow access in your browser.");
    } else {
      cameraStatus("摄像头体验加载失败。请重试，或使用下方按钮。", "The camera experience did not load. Try again or use the controls below.");
      console.warn(error);
    }
  }
});
swap.addEventListener("click", () => {
  swapped = !swapped;
  pressed("swap", swapped);
  handRotation = undefined;
  for (const state of Object.values(hands)) {
    state.pinch = state.fist = 0;
    state.closed = state.pinched = true;
  }
});
window.addEventListener("pagehide", () => {
  if (active || starting) stopCamera();
  audio.pause();
  archive.pause();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && (active || starting)) stopCamera();
});

function recordHands(result) {
  const roles = {};
  const aspectRatio = mirrored.height / mirrored.width;
  const measure = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * aspectRatio);
  for (const [index, points] of result.landmarks.entries()) {
    // The original TouchDesigner project maps its first hand to the right-hand controls.
    const role = (index === 0) !== swapped ? "Right" : "Left";
    roles[role] = points;
    const state = hands[role];
    const score = result.gestures[index]?.find((gesture) => gesture.categoryName === "Closed_Fist")?.score ?? 0;
    const palm = Math.max(.025, measure(points[0], points[9]));
    const pinch = measure(points[4], points[8]) / palm;
    const isFist = score >= .7;
    state.fist = isFist ? state.fist + 1 : 0;
    if (score < .28) state.closed = false;
    if (role === "Right" && !state.closed && state.fist >= 2) {
      state.closed = true;
      selectObject(selected + 1);
    }
    state.pinch = !isFist && pinch < .38 ? state.pinch + 1 : 0;
    if (pinch > .55 && !isFist) state.pinched = false;
    if (!state.pinched && state.pinch >= 2) {
      state.pinched = true;
      if (role === "Right") setCloseup(!closeup);
      else setScatter(!scatter);
    }
    if (role === "Left" && !isFist && pinch > .55) {
      scatterLevel = clamp((.86 - points[11].y) / .66);
      diffusion = scatterLevel * .14;
      byId("spread").value = Math.round(scatterLevel * 100);
    }
    if (role === "Right" && !drag && !isFist) {
      const middle = points[11];
      handRotation = [objects[selected].angle[0], (middle.x - .5) * Math.PI * 2, (.5 - middle.y) * Math.PI];
    }
  }
  for (const [role, state] of Object.entries(hands)) {
    if (!roles[role]) state.pinch = state.fist = 0;
  }
  if (!roles.Right) handRotation = undefined;
  handsForDisplay = roles;
  return Object.keys(roles).length > 0;
}

function trackCamera(now) {
  if (!active || feed.readyState < 2) return;
  const [handDetector, poseDetector] = detectors;
  const interval = quality < .85 ? 75 : 47;
  const wantHands = Boolean(handDetector && ballotInView);
  const wantPose = Boolean(poseDetector && (wakeInView || proximityInView));
  const next = [wantHands && "hands", wantPose && "pose"].filter(Boolean)
    .filter((kind) => now - lastCapture[kind] >= interval && feed.currentTime !== lastVideo[kind]);
  const kind = next.length === 2 && lastCapture.pose < lastCapture.hands ? "pose" : next[0];
  if (!kind) return;
  lastCapture[kind] = now;
  lastVideo[kind] = feed.currentTime;
  try {
    if (kind === "pose") {
      const poseResult = poseDetector.detectForVideo(feed, now);
      const shoulders = poseResult.landmarks[0]?.slice(11, 13);
      const frameRatio = feed.videoWidth / Math.min(feed.videoWidth, feed.videoHeight);
      if (shoulders?.every((point) => point.visibility >= .55)) {
        lastNear = Math.abs(shoulders[0].x - shoulders[1].x) * frameRatio >= .36 ? now : -Infinity;
      }
      recordPose(poseResult, now);
    } else {
      if (mirrored.width !== feed.videoWidth || mirrored.height !== feed.videoHeight) {
        mirrored.width = feed.videoWidth;
        mirrored.height = feed.videoHeight;
      }
      mirror.setTransform(-1, 0, 0, 1, mirrored.width, 0);
      mirror.drawImage(feed, 0, 0);
      recordHands(handDetector.recognizeForVideo(mirrored, now));
    }
    const handCount = wantHands && now - lastCapture.hands < 350 ? Object.keys(handsForDisplay).length : 0;
    const pose = wantPose && now - lastPose < 400;
    const detection = `${handCount}:${pose}`;
    if (lastDetection === detection) return;
    lastDetection = detection;
    if (!handDetector) cameraStatus("手势识别无法加载，可以用按钮操作文物。身体追踪仍可使用。", "Hand tracking could not load. Use the object controls. Body tracking is available.");
    else if (!poseDetector) cameraStatus("身体追踪无法加载，可以用按钮体验。手势识别仍可使用。", "Body tracking could not load. Use the on-screen controls. Hand tracking is available.");
    else if (handCount || pose) cameraStatus(`摄像头已开启。${handCount ? `识别到 ${handCount} 只手。` : ""}${pose ? "已识别身体。" : ""}`,
      `Camera on. ${handCount ? `${handCount} ${handCount === 1 ? "hand" : "hands"} detected. ` : ""}${pose ? "Body detected." : ""}`.trim());
    else cameraStatus("摄像头已开启。请让肩膀和双手入镜。", "Camera on. Bring your shoulders and hands into frame.");
  } catch (error) {
    stopCamera();
    cameraStatus("动作识别已停止。可以重新开启摄像头。", "Tracking stopped. You can restart the camera.");
    console.warn(error);
  }
}

let frame = 0;
let lastFrame = 0;
let ballotInView = false;
let wakeInView = false;
let proximityInView = false;
let wakeWasDrawing = false;
let quality = 1;
let averageFrameTime = 16.7;
let lastQualityCheck = 0;
function fitCloseupZoom(zoom, center, [width, height, depth], rotation) {
  const [sx, sy, sz] = rotation.map(Math.sin);
  const [cx, cy, cz] = rotation.map(Math.cos);
  let maxX = 0;
  let maxY = 0;
  // Project the eight corners using the same rotation and perspective as the model.
  for (const x of [-width, width]) {
    for (const y of [-height, height]) {
      for (const z of [-depth, depth]) {
        const ax = x * cy - z * sy;
        const az = x * sy + z * cy;
        const ay = y * cx - az * sx;
        const distance = 1 + .17 * (y * sx + az * cx);
        maxX = Math.max(maxX, Math.abs(ax * cz - ay * sz) * .34 / distance);
        maxY = Math.max(maxY, Math.abs(ax * sz + ay * cz) * .60 / distance);
      }
    }
  }
  return Math.min(zoom, (.94 - Math.abs(center)) / maxX, .94 / maxY);
}
function ensureFrame() {
  if (!frame) frame = requestAnimationFrame(tick);
}
function tick(now) {
  frame = 0;
  if (!ballotInView && !wakeInView && !active && !simulatedApproach && !action) {
    lastFrame = 0;
    return;
  }
  if (now - lastFrame >= 13) {
    const elapsed = lastFrame ? now - lastFrame : 16.7;
    const delta = clamp(elapsed / 1000, 0, .25);
    lastFrame = now;
    if (ballotInView || wakeInView) {
      averageFrameTime += (Math.min(90, elapsed) - averageFrameTime) * .07;
      if (now - lastQualityCheck > 1800) {
        lastQualityCheck = now;
        const nextQuality = averageFrameTime > 26 ? Math.max(.60, quality - .15)
          : averageFrameTime < 19 ? Math.min(1, quality + .15) : quality;
        if (nextQuality !== quality) {
          quality = nextQuality;
          ballotRenderer?.setQuality(quality);
          wakeRenderer?.setQuality(quality);
        }
      }
    }
    time += delta;
    trackCamera(now);
    updateProximity(now, delta);
    if (handRotation && !drag) {
      angle = angle.map((value, i) => approach(value, handRotation[i], delta, .16));
    } else if (!closeup && !reducedMotion.matches && !drag) {
      angle[1] += delta * Math.PI / 36;
    }
    const blendTime = reducedMotion.matches ? .015 : .29;
    sceneZoom = approach(sceneZoom, closeup ? objects[selected].detailScale : 1, delta, blendTime);
    sceneCenter = approach(sceneCenter, closeup ? 0 : -.44, delta, blendTime);
    detailBlend = approach(detailBlend, closeup ? 1 : 0, delta, blendTime);
    scatteredInScene = approach(scatteredInScene, scatter ? .38 + scatterLevel * .61 : diffusion, delta, blendTime);
    if (ballotInView) {
      const zoom = closeup ? fitCloseupZoom(sceneZoom, sceneCenter, objects[selected].bounds, angle) : sceneZoom;
      ballotRenderer?.draw({
        index: selected, angle, zoom, centered: sceneCenter, scatter: scatteredInScene, detail: detailBlend,
        time: reducedMotion.matches ? 0 : time,
      });
      drawHands();
    }
    updateWake(now, delta);
  }
  ensureFrame();
}
const visibility = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.target === stage) ballotInView = entry.isIntersecting;
    else if (entry.target === approachLight) proximityInView = entry.isIntersecting;
    else {
      wakeInView = entry.isIntersecting;
      syncWakePreview();
    }
  }
  if (ballotInView || wakeInView || proximityInView) ensureFrame();
}, { rootMargin: "240px" });
for (const target of [stage, wakeStage, approachLight]) visibility.observe(target);
reducedMotion.addEventListener("change", syncWakePreview);

const galleryData = {
  "ballot-gallery": [
    ["", "原工程截图", "Original project screenshots"],
    ["ballot-network-main.webp", "四件文物和右侧展览屏幕的制作界面", "The four objects and the right-hand screen in the original project"],
    ["ballot-diffusion-detail.webp", "抬高第二只手时，粒子向外散开", "The particle spread as the second hand moves up"],
    ["ballot-pinch-nodes.webp", "在原工程里检查左手捏合是否能触发粒子散开", "Checking the pinch that breaks the object into particles"],
    ["", "原始展示录像截图", "Frames from the original demonstration"],
    ["ballot-flag-close.webp", "旗帜横条胸针 · 原版特写", "Flag bar brooch · Original close-up"],
    ["ballot-flag-dispersal.webp", "旗帜横条胸针散开，右侧展品说明仍在", "Flag bar brooch dispersing with the object label still visible"],
    ["ballot-penny-close.webp", "妇女参政运动者便士 · 原版旋转特写", "Suffragette penny · Original rotating close-up"],
    ["ballot-penny-particles.webp", "便士散开后，铜色粒子铺满画面", "Copper-coloured particles after the penny breaks apart"],
    ["ballot-belt-close.webp", "妇女参政运动腰带 · 原版特写", "Suffragette belt · Original close-up"],
    ["ballot-belt-fragments.webp", "腰带粒子开始散开时的画面", "Belt particles as they disperse"],
    ["ballot-holloway-profile.webp", "霍洛威监狱胸针 · 转到侧面", "Holloway Prison brooch · Side profile"],
    ["ballot-holloway-front.webp", "霍洛威监狱胸针 · 转回正面", "Holloway Prison brooch · Front view"],
    ["ballot-context.webp", "旗帜胸针与右侧展品说明", "Flag brooch with its object label"],
  ],
  "exhibition-gallery": [
    ["", "双屏、灯箱和操作台", "Screens, light box and control station"],
    ["exhibition.webp", "左屏放映游行档案，右屏显示霍洛威监狱胸针", "March footage on the left and the Holloway Prison brooch on the right"],
    ["exhibition-01.webp", "双屏、灯箱和操作台的全景", "Wide view of the two screens, light box and control station"],
    ["exhibition-02.webp", "左屏播放档案明信片，右屏是粒子画面", "An archival postcard on the left and a particle image on the right"],
    ["exhibition-03.webp", "左屏是早期请愿材料，右屏展示文物模型", "An early suffrage petition beside an interactive object model"],
    ["", "展签、灯光与操作说明", "Label, lights and visitor instructions"],
    ["exhibition-07.webp", "贴在灯箱上的双语展签", "The bilingual exhibition label attached to the light box"],
    ["exhibition-08.webp", "现场的手势与距离操作说明", "The original gesture and proximity instructions"],
    ["exhibition-04.webp", "灯箱亮紫光，上方装有距离传感器", "The distance sensor above the purple-lit box"],
    ["exhibition-05.webp", "操作说明旁亮起的绿光", "Green light beside the gesture guide"],
    ["exhibition-06.webp", "灯箱切到白光", "The light box in its white-light state"],
    ["", "现场屏幕", "What played on the screens"],
    ["exhibition-09.webp", "右屏上的妇女参政运动旗帜横条胸针", "The Votes for Women flag bar brooch on the right screen"],
    ["exhibition-10.webp", "右屏上的霍洛威监狱胸针及其说明", "The Holloway Prison brooch and its label on the right screen"],
    ["exhibition-11.webp", "转动后的霍洛威监狱胸针", "The Holloway Prison brooch viewed after a turn"],
    ["exhibition-12.webp", "左屏档案影像中的 1832 年《改革法案》卷轴", "The 1832 Reform Act scroll shown on the left screen"],
    ["exhibition-13.webp", "左屏播放的妇女参政运动集体影像", "A group portrait of suffrage campaigners on the left screen"],
    ["exhibition-14.webp", "集体影像在色彩变化中的另一帧", "The group portrait during a colour shift"],
    ["", "布展调试", "Installation checks"],
    ["exhibition-15.webp", "布展时在电脑上查看距离传感器的读数", "Checking distance sensor readings during installation"],
    ["exhibition-16.webp", "布展调试时铺满画面的粒子", "Particles across the screen during setup"],
    ["exhibition-17.webp", "在编辑器里检查粒子画面与声音输入", "Checking the particle image and audio input in the editor"],
  ],
  "wake-gallery": [
    ["", "原工程截图", "Original project screenshots"],
    ["wake-network.webp", "原工程里正在淡去的轮廓", "Fading outlines in the original project"],
    ["wake-parameters.webp", "原工程中肩膀、手腕和动作强度的读数", "Shoulder, wrist and movement readings in the original project"],
    ["wake-merge-controls.webp", "原工程里两项并排的读数，张臂幅度和动作强度", "Two readings side by side: arm span and movement intensity"],
    ["wake-arm-span.webp", "双臂张开幅度的读数", "The reading for how far the arms are spread"],
    ["wake-original-audio.webp", "原工程里使用的配乐文件", "The soundtrack file in the original project"],
    ["", "原始展示录像截图", "Frames from the original demonstration"],
    ["wake-rings-return.webp", "暗底上开始浮出几道细线", "Fine lines reappearing against the dark background"],
    ["wake-cool-lines.webp", "蓝色轮廓沿画面边缘扩开", "Blue contours spread along the edges"],
    ["wake-heat-distortion.webp", "橙色轮廓向两边错开，边缘起了波纹", "Orange contours distort into offset ripples"],
    ["wake-pale-contours.webp", "亮色轮廓慢慢变淡", "Pale contours begin to fade"],
    ["wake-afterimage.webp", "画面暗下来后，还留着轮廓的残影", "A faint outline remains as the picture dims"],
  ],
};

const viewer = byId("viewer");
let viewerItems = [];
let viewed = 0;
let lastTile;
function showCapture(index) {
  viewed = (index + viewerItems.length) % viewerItems.length;
  const [file, zh, en] = viewerItems[viewed];
  const src = "assets/process/" + file;
  byId("viewer-image").src = src;
  byId("viewer-open").href = src;
  byId("viewer-count").textContent = (viewed + 1) + " / " + viewerItems.length;
  setText(byId("viewer-caption"), zh, en);
}
for (const [id, entries] of Object.entries(galleryData)) {
  const gallery = byId(id);
  const captures = entries.filter(([file]) => file);
  let index = 0;
  for (const [file, zh, en] of entries) {
    if (!file) {
      const heading = document.createElement("h4");
      setText(heading, zh, en);
      gallery.append(heading);
      continue;
    }
    const position = index++;
    const tile = document.createElement("button");
    tile.type = "button";
    const thumb = document.createElement("img");
    thumb.src = "assets/process/" + file;
    thumb.loading = "lazy";
    thumb.decoding = "async";
    thumb.alt = "";
    const caption = document.createElement("span");
    setText(caption, zh, en);
    tile.append(thumb, caption);
    tile.addEventListener("click", () => {
      lastTile = tile;
      viewerItems = captures;
      showCapture(position);
      viewer.showModal();
    });
    gallery.append(tile);
  }
}
byId("viewer-previous").addEventListener("click", () => showCapture(viewed - 1));
byId("viewer-next").addEventListener("click", () => showCapture(viewed + 1));
byId("viewer-close").addEventListener("click", () => viewer.close());
viewer.addEventListener("close", () => lastTile?.focus());
viewer.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  showCapture(viewed + (event.key === "ArrowLeft" ? -1 : 1));
});
viewer.addEventListener("click", (event) => {
  if (event.target === viewer) viewer.close();
});

function setLanguage(english) {
  document.documentElement.lang = english ? "en" : "zh-Hans";
  document.querySelectorAll("[data-en]").forEach((node) => {
    node.dataset.zh ??= node.textContent;
    node.textContent = english ? node.dataset.en : node.dataset.zh;
  });
  document.querySelectorAll("[data-label-en]").forEach((node) => {
    node.dataset.labelZh ??= node.getAttribute("aria-label");
    node.setAttribute("aria-label", english ? node.dataset.labelEn : node.dataset.labelZh);
  });
  byId("language").textContent = english ? "中文" : "EN";
  byId("language").setAttribute("aria-label", english ? "切换到中文" : "Switch to English");
  byId("viewer-close").setAttribute("aria-label", english ? "Close" : "关闭");
  document.title = english ? "Ziyang Zhang · TouchDesigner Interactions" : "张子阳 · TouchDesigner 交互作品";
}
let preferred;
try { preferred = localStorage.getItem("td-experience-language"); } catch {}
setText(cameraButton, "开启摄像头", "Enable camera");
const requestedLanguage = query.get("lang");
setLanguage(requestedLanguage === "en" || requestedLanguage === "zh" ? requestedLanguage === "en"
  : preferred ? preferred === "en" : !navigator.language.startsWith("zh"));
byId("language").addEventListener("click", () => {
  setLanguage(!isEnglish());
  try { localStorage.setItem("td-experience-language", isEnglish() ? "en" : "zh"); } catch {}
});
selectObject(0);

if (embedded) {
  function reportHeight() {
    const height = Math.ceil(document.querySelector("main").getBoundingClientRect().height);
    window.parent.postMessage({ type: "td-interaction-height", height }, portfolioOrigin);
  }
  new ResizeObserver(reportHeight).observe(document.querySelector("main"));
  window.addEventListener("message", ({ origin, source, data }) => {
    if (origin !== portfolioOrigin || source !== window.parent || data?.type !== "td-interaction-language") return;
    if (data.language === "en" || data.language === "zh") setLanguage(data.language === "en");
  });
}
