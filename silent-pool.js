(() => {
  const section = document.querySelector("#silent-pool");
  const library = section.querySelector("#pool-library");
  const index = section.querySelector("#pool-file-index");
  const releaseBase = "https://github.com/zzz000821/ziyang-zhang-portfolio/releases/download/silent-pool-2026/";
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
  const archiveLink = (file, name) => {
    const link = element("a", name);
    link.href = releaseBase + encodeURIComponent(file);
    return link;
  };
  const fetchIndex = async (name) => {
    const response = await fetch(mediaRoot + name);
    if (!response.ok) throw new Error(name);
    return response.json();
  };
  const pathParts = (track) => track.path.split("/");
  const plainName = (track) => pathParts(track).at(-1).slice(0, -4);
  const trackName = (track) => {
    const base = plainName(track);
    const en = base.replaceAll("_", " ").replace(/^./, (s) => s.toUpperCase());
    return label(en, chinese[base.toLowerCase()] ?? en);
  };
  function locationName(track) {
    const [stage, subgroup, ...rest] = pathParts(track);
    const [, en, zh] = stages.find(([key]) => key === stage);
    if (!rest.length || !subgroups[subgroup]) return label(en, zh);
    const sub = sceneNames[subgroup] ?? subgroup.replace(/^./, (s) => s.toUpperCase());
    return label(sub, subgroups[subgroup]);
  }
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
    try {
      tracks = await fetchIndex("sounds.json");
      buildLibrary();
    } catch {
      library.textContent = label("Sound library unavailable. Reload this page to try again.", "暂时无法加载声音目录，请刷新页面重试。");
    }
  }
  function buildLibrary() {
    const tools = element("div", "", "pool-library-tools");
    const search = makeSearch("Search sounds", "查找声音");
    const stageSelect = element("select");
    const stageLabel = element("label");
    const stageTitle = element("span");
    stageLabel.append(stageTitle, stageSelect);
    tools.append(search.wrap, stageLabel);
    const now = element("div", "", "pool-now");
    const nowCopy = element("div");
    const nowTitle = element("h4");
    const nowInfo = element("p");
    const audio = element("audio");
    audio.controls = true;
    audio.preload = "none";
    const wave = element("div", "", "pool-wave");
    wave.setAttribute("aria-hidden", "true");
    nowCopy.append(nowTitle, nowInfo);
    now.append(nowCopy, audio, wave);
    now.hidden = true;
    const list = element("div", "", "pool-list");
    const empty = element("p");
    library.replaceChildren(tools, now, list, empty);
    const buttons = new Map();
    function reflectCurrent() {
      buttons.forEach((button, track) => {
        const active = track === current;
        const playing = active && !audio.paused;
        button.closest(".pool-track").dataset.current = String(active);
        if (active) button.setAttribute("aria-current", "true");
        else button.removeAttribute("aria-current");
        button.textContent = playing ? "Ⅱ" : "▶";
        button.setAttribute("aria-label", `${playing ? label("Pause", "暂停") : label("Play", "播放")} ${trackName(track)}`);
      });
      if (current) {
        nowTitle.textContent = trackName(current);
        nowInfo.textContent = `${locationName(current)} · ${lengthLabel(current.seconds)}`;
        audio.setAttribute("aria-label", trackName(current));
      }
    }
    function activate(track) {
      if (current === track) {
        if (audio.paused) audio.play().catch(() => {});
        else audio.pause();
        return;
      }
      current = track;
      now.hidden = false;
      wave.replaceChildren(...track.levels.map((level) => {
        const bar = element("span");
        bar.style.height = `${level}%`;
        return bar;
      }));
      audio.src = mediaRoot + "listen/" + track.file;
      audio.play().catch(() => {});
      reflectCurrent();
    }
    function makeRow(track) {
      const row = element("article", "", "pool-track");
      const button = element("button");
      button.type = "button";
      button.addEventListener("click", () => activate(track));
      buttons.set(track, button);
      const name = element("div", "", "pool-track-name");
      name.append(element("strong", trackName(track)), element("small", locationName(track)));
      row.append(button, name, element("time", lengthLabel(track.seconds)));
      if (track.project) {
        const details = element("details");
        details.append(element("summary", label("Cubase project", "对应的 Cubase 工程")),
          element("p", track.project.path),
          archiveLink(track.project.archive, label("Download project volume", "下载该工程所在分卷")));
        const hasTimeline = /\/(?:station background mix|old air|workshop)\.cpr$/i.test(track.project.path);
        if (hasTimeline) {
          const timeline = element("a", label("View the Cubase timeline", "查看 Cubase 时间线"));
          timeline.href = "#pool-cubase";
          details.append(document.createTextNode(" · "), timeline);
        }
        row.append(details);
      }
      return row;
    }
    function filter() {
      const query = search.input.value.trim().toLowerCase();
      const visible = tracks.filter((t) => (
        (!stageSelect.value || pathParts(t)[0] === stageSelect.value) &&
        (!query || [t.path, trackName(t), locationName(t), t.project?.path].some(s => s?.toLowerCase().includes(query)))
      ));
      buttons.clear();
      list.replaceChildren(...visible.map(makeRow));
      list.hidden = !visible.length;
      empty.hidden = Boolean(visible.length);
      empty.textContent = label("No matching sounds.", "没有符合条件的声音。");
      reflectCurrent();
    }
    audio.addEventListener("play", reflectCurrent);
    audio.addEventListener("pause", reflectCurrent);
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

  let archivePromise;
  let drawLinks = () => {};
  let drawFiles = () => {};
  function loadArchives() {
    archivePromise ??= fetchIndex("file-index.json");
    return archivePromise;
  }
  function displaySize(bytes) {
    return bytes >= 1e6 ? `${Math.round(bytes / 1e6)} MB` : `${Math.max(1, Math.round(bytes / 1e3))} KB`;
  }
  function buildDownloads(archives) {
    const target = section.querySelector("#pool-release-links");
    const groups = [
      ["Game build", "离线游戏", [{file: "Silent-Pool-Portable.zip", bytes: 630374574}]],
      ["Original WAV exports", "原始 WAV 成品", archives.filter(a => a.file.includes("sound-exports"))],
      ["Score sessions", "配乐工程", archives.filter(a => a.file.includes("cubase-score"))],
      ["Station mix sessions", "车站背景混音工程", archives.filter(a => a.file.includes("cubase-station"))],
      ["Foley and interactive sound sessions", "拟音与交互音效工程", archives.filter(a => a.file.includes("cubase-foley"))],
    ];
    drawLinks = () => {
      target.replaceChildren(...groups.map(([en, zh, files]) => {
        const card = element("article");
        card.append(element("h4", label(en, zh)));
        files.forEach(({file, bytes}, i) => {
          const text = files.length === 1 ? label("Download ZIP", "下载 ZIP") : label(`ZIP volume ${i + 1}`, `下载分卷 ${i + 1}`);
          card.append(archiveLink(file, `${text} · ${displaySize(bytes)}`));
        });
        return card;
      }));
    };
    drawLinks();
  }
  function buildFileIndex(archives) {
    const target = section.querySelector("#pool-source-files");
    const search = makeSearch("Search file paths", "搜索文件路径");
    search.wrap.classList.add("pool-file-tools");
    const list = element("ul", "", "pool-file-list");
    const navigation = element("div", "", "pool-file-pages");
    const previous = element("button");
    const next = element("button");
    const count = element("span");
    previous.type = next.type = "button";
    navigation.append(previous, next, count);
    target.replaceChildren(search.wrap, list, navigation);
    const files = archives.flatMap(a => a.entries.map(e => ({...e, file: a.file})));
    const pageSize = 35;
    let page = 0;
    drawFiles = () => {
      const query = search.input.value.trim().toLowerCase();
      const found = query ? files.filter(f => f.path.toLowerCase().includes(query)) : files;
      const pageCount = Math.max(1, Math.ceil(found.length / pageSize));
      page = Math.min(page, pageCount - 1);
      search.text.textContent = label("Search file paths", "搜索文件路径");
      previous.textContent = label("Previous", "上一页");
      next.textContent = label("Next", "下一页");
      previous.disabled = page === 0;
      next.disabled = page + 1 >= pageCount;
      count.textContent = label(`${found.length} files · ${page + 1}/${pageCount}`, `${found.length} 个文件 · ${page + 1}/${pageCount} 页`);
      list.replaceChildren(...found.slice(page * pageSize, (page + 1) * pageSize).map(entry => {
        const row = element("li");
        row.append(element("span", entry.path), archiveLink(entry.file, label("Get ZIP", "下载所在分卷")));
        return row;
      }));
    };
    search.input.addEventListener("input", () => { page = 0; drawFiles(); });
    previous.addEventListener("click", () => { page--; drawFiles(); });
    next.addEventListener("click", () => { page++; drawFiles(); });
    drawFiles();
  }
  let indexBuilt = false;
  index.addEventListener("toggle", async () => {
    if (!index.open || indexBuilt) return;
    indexBuilt = true;
    try {
      buildFileIndex(await loadArchives());
    } catch {
      section.querySelector("#pool-source-files").textContent = label("File list unavailable.", "暂时无法加载文件目录。");
    }
  });
  let releaseLoaded = false;
  function openSection() {
    if (section.hidden) return;
    openLibrary();
    if (releaseLoaded) return;
    releaseLoaded = true;
    loadArchives().then(buildDownloads).catch(() => {
      section.querySelector("#pool-release-links").textContent = label("Downloads unavailable.", "暂时无法加载下载目录。");
    });
  }
  new MutationObserver(openSection).observe(section, {attributeFilter: ["hidden"]});
  new MutationObserver(() => { libraryUpdate(); drawLinks(); drawFiles(); })
    .observe(document.documentElement, {attributeFilter: ["lang"]});
  openSection();
})();
