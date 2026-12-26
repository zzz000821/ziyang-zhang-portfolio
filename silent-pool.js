(() => {
  const section = document.querySelector("#silent-pool");
  const library = section.querySelector("#pool-library");
  const loadingMessage = library.querySelector("#pool-library-loading");
  const errorMessage = library.querySelector("#pool-library-error");
  const retryButton = library.querySelector("#pool-library-retry");
  const mediaRoot = "assets/silent-pool/";
  const stages = [
    ["background", "Score", "配乐"],
    ["prologue", "Prologue", "序章"],
    ["station background", "Station mix", "车站背景"],
    ["part1", "I · Station", "第一幕 · 车站"],
    ["part2", "II · Village", "第二幕 · 村庄"],
    ["part3", "III · Lake and departure", "第三幕 · 湖边与离站"],
    ["footsteps", "Footsteps", "脚步声"],
    ["UI", "Interface", "界面音效"],
  ];
  const chinese = {
    "silent pool master": "《静湖》配乐总混音", "station background master": "车站背景总混音",
    "concrete footsteps": "水泥地脚步", "grass footsteps": "草地脚步",
    clue: "发现线索", digit: "输入数字", empty: "空站提示", exit: "离开", "journal_open": "打开笔记",
    "journal_page": "笔记翻页", photo: "拿起照片", reset: "重置", rule: "规则提示", submit: "提交",
    timetable: "查看时刻表", train: "列车", "dial lockbox": "拨动密码锁", "open lid lockbox": "掀开箱盖",
    "unlock lockbox": "密码箱解锁", "wrong code lockbox": "密码错误", door: "门声", duck: "鸭叫",
    error: "错误提示", marbles: "弹珠", music: "店内音乐", seeds: "种子", sequence: "旋律顺序",
    shop: "商店环境", stop: "停止提示", success: "成功提示", trail: "林间小径", chase: "追逐",
    chop: "劈柴", inspect: "查看提示", lamp: "点灯", night: "村庄夜景", path: "小路脚步",
    robin: "知更鸟", drag: "拖动物件", match: "匹配提示", pick: "拿起物件", return: "放回物件",
    tapestry: "织物展开", workshop: "织物工坊", carriage: "车厢", "rail joints": "铁轨接缝",
    boarding: "上车", departure: "列车离站", "door close": "关车门", "door open": "开车门",
    "platform return": "回到站台", "train from lake": "湖边列车", "train waiting": "列车停靠",
    alighting: "下车", announcement: "站内广播", crowd: "站内人群", "modern air": "现代站环境",
    "modern arrival": "现代站进站", "old air": "旧站环境", "old arrival": "旧站进站", canopy: "树冠",
    "choice water": "选择时的水声", choice: "选择提示", "cloth brush": "衣料摩擦",
    "girl turn": "女孩转身", "grass steps": "草地脚步", insects: "虫鸣", "lake air": "湖面环境",
    "leaf steps": "落叶脚步", reeds: "芦苇", ripples: "涟漪", shore: "湖岸",
    "soil steps": "泥地脚步", "spirit fade": "身影淡出", village: "远处村庄",
    "water through trees": "林间水声", woodland: "树林环境", arrival: "抵达", drowse: "打盹",
    joints: "铁轨接缝", murmur: "低声交谈", pa: "车厢广播", "prologue all": "序章总混音",
    back: "返回", begin: "开始", click: "点击", "confirm quit": "确认退出", pause: "暂停", resume: "继续",
  };
  const subgroups = {
    "part1 else": "车站交互", "part1 lockbox": "密码箱", "Shop and Exit": "商店与出口",
    village: "村庄", "work department": "织物工坊", "in transit": "列车途中",
    "lake to departure": "从湖边到离站", "modern station": "现代车站", "old station": "旧车站",
    "woodland and lake": "林地与湖边",
  };
  const sceneNames = {
    "part1 else": "Station interactions", "part1 lockbox": "Lockbox", "Shop and Exit": "Shop and exit",
    "work department": "Textile workshop", "in transit": "In transit",
    "lake to departure": "Lake to departure", "woodland and lake": "Woodland and lake",
  };
  const isChinese = () => document.documentElement.lang.startsWith("zh");
  const label = (en, zh) => isChinese() ? zh : en;
  const element = (tag, content, className) => {
    const item = document.createElement(tag);
    if (content) item.textContent = content;
    if (className) item.className = className;
    return item;
  };
  const fetchIndex = async (name) => {
    const request = new AbortController();
    const timer = setTimeout(() => request.abort(), 15000);
    try {
      const response = await fetch(mediaRoot + name, { signal: request.signal });
      if (!response.ok) throw new Error(name);
      return await response.json();
    } finally {
      clearTimeout(timer);
    }
  };
  const pathParts = (track) => track.path.split("/");
  const plainName = (track) => pathParts(track).at(-1).slice(0, -4);
  function trackNames(track) {
    const base = plainName(track);
    const en = base === "silent pool master"
      ? "Silent Pool Mix All Sound"
      : base.replaceAll("_", " ").replace(/^./, (s) => s.toUpperCase());
    return [en, chinese[base.toLowerCase()] ?? en];
  }
  function locationNames(track) {
    const [stage, subgroup, ...rest] = pathParts(track);
    const [, en, zh] = stages.find(([key]) => key === stage);
    if (!rest.length || !subgroups[subgroup]) return [en, zh];
    const sub = sceneNames[subgroup] ?? subgroup.replace(/^./, (s) => s.toUpperCase());
    return [sub, subgroups[subgroup]];
  }
  const trackName = (track) => label(...trackNames(track));
  const locationName = (track) => label(...locationNames(track));
  function lengthLabel(seconds) {
    if (seconds < 1) return `${seconds.toFixed(2)}s`;
    return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
  }
  function makeSearch(en, zh) {
    const wrap = element("label");
    const text = element("span", label(en, zh));
    const input = element("input");
    input.type = "search";
    wrap.append(text, input);
    return {wrap, input, text};
  }

  let tracks;
  let current;
  let libraryUpdate = () => {};
  let wasLoading = false;
  async function openLibrary() {
    if (tracks || wasLoading) return;
    wasLoading = true;
    loadingMessage.hidden = false;
    errorMessage.hidden = retryButton.hidden = true;
    try {
      tracks = await fetchIndex("sounds.json?v=4");
    } catch {
      loadingMessage.hidden = true;
      errorMessage.hidden = retryButton.hidden = false;
    } finally {
      wasLoading = false;
    }
    if (tracks) buildLibrary();
  }
  retryButton.addEventListener("click", openLibrary);
  const openedProjects = new Set();
  function buildLibrary() {
    const tools = element("div", "", "pool-library-tools");
    const search = makeSearch("Search sounds", "查找声音");
    const stageSelect = element("select");
    const stageLabel = element("label");
    const stageTitle = element("span");
    stageLabel.append(stageTitle, stageSelect);
    tools.append(search.wrap, stageLabel);

    const player = element("div", "", "pool-player");
    const wave = element("div", "", "pool-wave");
    wave.setAttribute("aria-hidden", "true");
    const audio = element("audio");
    audio.controls = true;
    audio.preload = "none";
    const toolsRow = element("div", "", "pool-player-tools");
    const status = element("p");
    status.setAttribute("role", "status");
    status.hidden = true;
    const unmute = element("button");
    unmute.type = "button";
    unmute.hidden = true;
    const direct = element("a");
    direct.target = "_blank";
    direct.rel = "noopener";
    toolsRow.append(status, unmute, direct);
    player.append(wave, audio, toolsRow);

    const list = element("div", "", "pool-list");
    const empty = element("p");
    library.replaceChildren(tools, list, empty);
    const rows = new Map();
    const shownProjects = new Map();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let playbackError = false;

    function reflectCurrent() {
      for (const [track, { row, play }] of rows) {
        const active = track === current;
        const playing = active && !audio.paused && !audio.ended;
        row.dataset.current = String(active);
        row.dataset.playing = String(playing);
        play.textContent = playing ? "Ⅱ" : "▶";
        play.setAttribute("aria-label", (playing ? label("Pause", "暂停") : label("Play", "播放")) + " · " + trackName(track));
      }
      if (!current) return;
      audio.setAttribute("aria-label", trackName(current));
      direct.textContent = label("Open audio file ↗", "直接打开音频 ↗");
      unmute.textContent = label("Turn sound on", "开启声音");
      const silent = audio.muted || audio.volume === 0;
      unmute.hidden = !silent;
      status.hidden = !playbackError;
      status.textContent = playbackError
        ? label("Playback failed. Try Play again or open the audio file.", "播放失败。可以重试播放，或直接打开音频。")
        : "";
    }
    function displayProgress() {
      const progress = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.currentTime / audio.duration : 0;
      wave.style.setProperty("--progress", (progress * 100) + "%");
      Array.from(wave.children).forEach((bar, i, all) => bar.classList.toggle("heard", (i + 0.5) / all.length < progress));
    }
    function playCurrent() {
      const requested = current;
      playbackError = false;
      audio.play().catch((error) => {
        if (current !== requested || error.name === "AbortError") return;
        playbackError = true;
        reflectCurrent();
      });
      reflectCurrent();
    }
    function activate(track) {
      if (current === track) {
        if (audio.paused || audio.ended) playCurrent();
        else audio.pause();
        return;
      }
      const row = rows.get(track).row;
      const top = row.getBoundingClientRect().top;
      audio.pause();
      current = track;
      row.querySelector(".pool-player-anchor").after(player);
      wave.replaceChildren(...track.levels.map((level) => {
        const bar = element("span");
        bar.style.height = level + "%";
        return bar;
      }));
      wave.style.setProperty("--progress", "0%");
      direct.href = mediaRoot + "listen/" + track.file;
      audio.src = direct.href;
      list.scrollTop += row.getBoundingClientRect().top - top;
      if (!reducedMotion.matches) {
        player.animate([{ opacity: 0, transform: "translateY(-7px)" }, { opacity: 1, transform: "translateY(0)" }],
          { duration: 260, easing: "cubic-bezier(.2,.75,.28,1)" });
      }
      playCurrent();
    }

    function projectImages(track) {
      const proof = element("div", "", "pool-proof");
      const covers = [
        { file: track.screenshot, en: "Cubase arrangement", zh: "Cubase 工程时间线", ...track.screenshotCaption },
        ...(track.extraScreenshots || []),
      ];
      let index = shownProjects.get(track) ?? 0;
      const figure = element("figure", "", "pool-proof-figure");
      const header = element("figcaption", "", "pool-proof-caption");
      const title = element("span");
      const zoom = element("button", "", "pool-proof-zoom");
      zoom.type = "button";
      const viewport = element("div", "", "pool-proof-viewport");
      const image = element("img");
      image.loading = "lazy";
      image.decoding = "async";
      const counter = element("span");
      counter.setAttribute("aria-live", "polite");
      const controls = element("div", "", "pool-proof-controls");
      const previous = element("button", "‹");
      const next = element("button", "›");
      previous.type = next.type = "button";
      previous.setAttribute("aria-label", label("Previous screenshot", "上一张工程截图"));
      next.setAttribute("aria-label", label("Next screenshot", "下一张工程截图"));
      controls.append(previous, counter, next);
      header.append(title, zoom);
      viewport.append(image);
      figure.append(header, viewport);
      if (covers.length > 1) proof.append(controls);
      proof.append(figure);

      function setZoom(actual) {
        viewport.classList.toggle("is-zoomed", actual);
        viewport.tabIndex = actual ? 0 : -1;
        zoom.setAttribute("aria-pressed", String(actual));
        zoom.textContent = actual ? label("Fit to width", "适合宽度") : label("Actual size", "原始尺寸");
        if (!actual) viewport.scrollTo(0, 0);
      }
      function showFrame() {
        const cover = covers[index];
        const caption = label(cover.en, cover.zh);
        title.textContent = caption;
        viewport.setAttribute("aria-label", caption);
        viewport.classList.toggle("is-detail", Boolean(cover.detail));
        image.alt = trackName(track) + " · " + caption;
        image.src = "assets/" + cover.file;
        if (cover.width && cover.height) {
          image.width = cover.width;
          image.height = cover.height;
        } else {
          image.removeAttribute("width");
          image.removeAttribute("height");
        }
        counter.textContent = `${index + 1} / ${covers.length}`;
        setZoom(false);
      }
      function step(direction) {
        index = (index + direction + covers.length) % covers.length;
        shownProjects.set(track, index);
        showFrame();
        if (!reducedMotion.matches) figure.animate(
          [{ opacity: .35, transform: `translateX(${direction * 5}px)` }, { opacity: 1, transform: "none" }],
          { duration: 190, easing: "ease-out" }
        );
      }
      zoom.addEventListener("click", () => setZoom(!viewport.classList.contains("is-zoomed")));
      previous.addEventListener("click", () => step(-1));
      next.addEventListener("click", () => step(1));
      showFrame();
      return proof;
    }
    function projectDisclosure(track) {
      const details = element("details", "", "pool-track-project");
      const count = 1 + (track.extraScreenshots?.length || 0);
      const title = element("summary", label("Cubase screenshots", "Cubase 工程截图") + " · " + count);
      const panel = element("div", "", "pool-proof-panel");
      details.append(title, panel);
      details.open = openedProjects.has(track.file);
      let animation;
      let expanded = details.open;

      function remember(open) {
        expanded = open;
        if (open) {
          openedProjects.add(track.file);
          if (!panel.firstChild) panel.append(projectImages(track));
        } else {
          openedProjects.delete(track.file);
        }
      }
      if (expanded) remember(true);
      details.addEventListener("toggle", () => {
        if (details.isConnected && !animation) remember(details.open);
      });
      title.addEventListener("click", (event) => {
        if (reducedMotion.matches && !animation) return;
        event.preventDefault();
        const opening = !expanded;
        const fromHeight = details.open ? panel.getBoundingClientRect().height : 0;
        const fromOpacity = animation ? getComputedStyle(panel).opacity : opening ? 0 : 1;
        animation?.cancel();
        remember(opening);
        details.open = true;
        panel.inert = !opening;
        const targetHeight = opening ? panel.getBoundingClientRect().height : 0;
        panel.classList.add("is-animating");
        const motion = panel.animate([
          { height: `${fromHeight}px`, opacity: fromOpacity },
          { height: `${targetHeight}px`, opacity: opening ? 1 : 0 },
        ], { duration: 320, easing: "cubic-bezier(.2,.7,.25,1)", fill: "both" });
        animation = motion;
        motion.onfinish = () => {
          if (animation !== motion) return;
          details.open = opening;
          panel.inert = false;
          panel.classList.remove("is-animating");
          motion.cancel();
          animation = null;
        };
      });
      return details;
    }
    function makeRow(track) {
      const row = element("article", "", "pool-track");
      const play = element("button", "", "pool-track-play");
      play.type = "button";
      play.addEventListener("click", () => activate(track));
      const name = element("button", "", "pool-track-name");
      name.type = "button";
      name.append(element("strong", trackName(track)), element("small", locationName(track)));
      name.addEventListener("click", () => activate(track));
      const duration = element("time", lengthLabel(track.seconds));
      duration.className = "pool-player-anchor";
      row.append(play, name, duration);
      if (track.screenshot) row.append(projectDisclosure(track));
      rows.set(track, { row, play });
      return row;
    }
    function filter() {
      const query = search.input.value.trim().toLowerCase();
      const visible = tracks.filter((track) => (
        (!stageSelect.value || pathParts(track)[0] === stageSelect.value) &&
        (!query || [track.path, ...trackNames(track), ...locationNames(track)].some((text) => text.toLowerCase().includes(query)))
      ));
      if (current && !visible.includes(current)) audio.pause();
      rows.clear();
      list.replaceChildren(...visible.map(makeRow));
      list.classList.toggle("is-short", visible.length <= 6);
      if (rows.has(current)) rows.get(current).row.querySelector(".pool-player-anchor").after(player);
      list.hidden = !visible.length;
      empty.hidden = Boolean(visible.length);
      empty.textContent = label("No matching sounds.", "没有符合条件的声音。");
      reflectCurrent();
    }

    ["play", "pause", "ended", "volumechange"].forEach((event) => audio.addEventListener(event, reflectCurrent));
    audio.addEventListener("timeupdate", displayProgress);
    audio.addEventListener("error", () => {
      playbackError = true;
      reflectCurrent();
    });
    unmute.addEventListener("click", () => {
      audio.muted = false;
      if (!audio.volume) audio.volume = 1;
      playCurrent();
    });
    new MutationObserver(() => { if (section.hidden) audio.pause(); })
      .observe(section, {attributeFilter: ["hidden"]});
    search.input.addEventListener("input", filter);
    stageSelect.addEventListener("change", filter);
    libraryUpdate = () => {
      const selected = stageSelect.value;
      search.text.textContent = label("Search sounds", "查找声音");
      stageTitle.textContent = label("Scene", "场景");
      stageSelect.replaceChildren(new Option(label("All sounds", "全部声音"), ""),
        ...stages.map(([key, en, zh]) => new Option(label(en, zh), key)));
      stageSelect.value = selected;
      filter();
    };
    libraryUpdate();
  }

  function openSection() {
    if (!section.hidden) openLibrary();
  }
  new MutationObserver(openSection).observe(section, {attributeFilter: ["hidden"]});
  new MutationObserver(() => libraryUpdate())
    .observe(document.documentElement, {attributeFilter: ["lang"]});
  openSection();
})();
