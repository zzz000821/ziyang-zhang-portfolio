function mountSeekablePlayer(media, label) {
  const source = media.querySelector("source");
  let file = source?.dataset.src ?? source?.getAttribute("src") ?? media.getAttribute("src");
  if (!file) return;

  const audio = media.localName === "audio";
  const kind = audio ? "audio" : "video";
  const type = source?.type || (audio ? "audio/mpeg" : "video/mp4");
  const frame = document.createElement("div");
  frame.className = audio ? "audio-frame" : "video-frame";
  const start = document.createElement("button");
  start.className = "video-start";
  start.type = "button";
  const describedBy = media.getAttribute("aria-labelledby");
  if (describedBy) start.setAttribute("aria-describedby", describedBy);
  const initialLabel = audio ? ["播放音频", "Play audio"] : ["播放视频", "Play video"];
  const loadingLabel = audio ? ["正在加载音频…", "Loading audio…"] : ["正在加载视频…", "Loading video…"];
  const retryLabel = audio ? ["重新加载音频", "Reload audio"] : ["重新加载视频", "Reload video"];
  label(start, ...initialLabel);
  source?.remove();
  media.removeAttribute("src");
  media.controls = false;
  media.hidden = audio;
  media.before(frame);
  frame.append(media, start);

  let request;
  let blobUrl;
  const play = () => {
    if (!media.closest("[hidden], details:not([open])")) media.play().catch(() => {});
  };

  async function load(nextFile = file) {
    if (nextFile !== file) {
      file = nextFile;
      request?.abort();
      request = undefined;
      media.pause();
      media.removeAttribute("src");
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      blobUrl = undefined;
    } else if (request) {
      return;
    } else if (blobUrl) {
      play();
      return;
    }

    media.controls = false;
    media.hidden = audio;
    start.hidden = false;
    start.setAttribute("aria-disabled", "true");
    label(start, ...loadingLabel);
    const controller = new AbortController();
    const { signal } = controller;
    request = controller;

    try {
      // Static hosting sends the full file for byte-range requests.
      // The browser's media controls can seek within a local Blob.
      const response = await fetch(file, { signal });
      const contentType = response.headers.get("Content-Type") || "";
      if (!response.ok || (!contentType.startsWith(kind + "/") && !contentType.startsWith("application/octet-stream"))) {
        throw new Error("Invalid media response");
      }
      const data = await response.blob();
      if (signal.aborted) return;
      if (!data.size) throw new Error("Empty media response");
      blobUrl = URL.createObjectURL(data.type.startsWith(kind + "/") ? data : new Blob([data], { type }));
      media.preload = "auto";

      await new Promise((resolve, reject) => {
        const events = new AbortController();
        const finish = (callback) => {
          events.abort();
          callback();
        };
        const abort = () => finish(reject);
        signal.addEventListener("abort", abort, { signal: events.signal, once: true });
        media.addEventListener("loadedmetadata", () => finish(resolve), { signal: events.signal, once: true });
        media.addEventListener("error", () => finish(reject), { signal: events.signal, once: true });
        media.src = blobUrl;
        media.load();
      });
      if (signal.aborted) return;

      media.hidden = false;
      media.controls = true;
      if (document.activeElement === start) {
        media.tabIndex = 0;
        media.focus({ preventScroll: true });
      }
      start.hidden = true;
      play();
    } catch {
      if (signal.aborted) return;
      media.removeAttribute("src");
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      blobUrl = undefined;
      label(start, ...retryLabel);
    } finally {
      if (request === controller) {
        request = undefined;
        start.removeAttribute("aria-disabled");
      }
    }
  }

  start.addEventListener("click", () => load());
  return { load };
}
