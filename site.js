const cases = [
  {
    id: "database",
    title: "AI-Driven Virtual Database",
    zhTitle: "AI 驱动的材料数据库",
    cover: "database-chair.webp",
    coverAlt: ["Chair prototype made with grown root samples", "用根系样本做的椅子原型"],
    details: [
      ["database-tools.webp", "The pattern on screen and the trays used to grow it", "屏幕里的纹样和用来培育根系的托盘"],
      ["database-seeds.webp", "The tray just after sowing", "刚铺好种子的托盘"],
      ["database-sprouts.webp", "The first shoots across the tray", "种子发芽后长出一整盘绿苗"],
      ["database-pattern.webp", "The roots hold a pattern when lifted out", "脱模后留在根系上的纹样"],
      ["database-close.webp", "Where the root patterns meet on the chair", "椅背和坐面上交接的两种纹样"],
      ["database-chair.webp", "The grown samples fitted to the chair", "根系样本装上椅架后的样子"],
    ],
    clips: [
      ["materials-training-raw", "Watching the model draw a root pattern · 3:01", "看模型生成一张根系图案 · 3 分 01 秒"],
      ["materials-seed-interpolation", "How the generated root form changes between seeds", "在不同随机种子之间观察生成根系的变化", ["This sequence interpolates between selected StyleGAN-ADA seeds. The changing silhouette helped me choose forms to test with real roots.", "这是多组 StyleGAN-ADA 随机种子之间的插值。轮廓在变化，我从中选出适合用真实根系试做的形状。"]],
    ],
    medium: ["AI · Material experiments", "AI · 材料实验"],
    summary: ["I wanted to see whether living roots could grow into a surface with a textile pattern. I used photographs of roots and cloth to make a digital library of patterns, then tried growing selected forms with seeds, trays and moulds.", "我想试试看，植物的根能不能长成一块带织物纹样的材料。我先用根系和织物的照片做出数字纹样，再用种子、育苗盘和模具试种，把屏幕里的图样做成可以拿起来看的样本。"],
    role: ["I trained an image generator called StyleGAN-ADA on 120 photographs. I compared the results at different stages and kept the random seed numbers so I could reproduce selected images. I then tested grids, diagonals, triangles and hexagons, photographing the roots as they grew and after lifting them out of the moulds.", "我用 120 张照片训练图像生成模型 StyleGAN-ADA，对照不同阶段的图样。选中的图会记下随机种子编号，之后可以生成同一张。我用方格、斜纹、三角形和六边形做了四组试种，拍下从育苗、根须交织到脱模的过程。"],
    outcome: ["I fitted selected samples to a chair prototype. The grid is visible on the seat, and some roots extend past its edges. The chair shows where the mould guided the growth and where the roots continued to grow irregularly.", "我把选出的根系样本装到椅子原型上。坐面还能看见方格，边上的根须有的从模具的界线伸了出去。椅子上能同时看到模具留下的纹样，以及根须自然生长的边缘。"],
    pages: [["Project overview", "项目概览"], ["Material references", "材料参考"], ["Dataset and generated samples", "数据集与生成样本"], ["Growth experiments", "培育实验"], ["Material prototypes", "材料原型"], ["Chair prototype", "椅子原型"]],
  },
  {
    id: "weather",
    title: "AI Weather-Sensing Installation",
    zhTitle: "AI 天气感知装置",
    cover: "weather-device.webp",
    coverAlt: ["Weather device and laptop", "天气装置和用于识别图像的电脑"],
    details: [
      ["weather-device.webp", "The finished installation with its camera, laptop and scent bottles", "完成的装置，包含摄像头、电脑和两只气味瓶"],
      ["weather-floral.webp", "Inside the floral scent bottle", "晴天用的花香瓶内部"],
      ["weather-earthy.webp", "The earthy scent bottle for storm conditions", "用来表现雷雨的泥土气味瓶"],
      ["weather-wiring.webp", "How the tubes and wires run down the frame", "沿着支架往下看软管和线路"],
      ["weather-outside.webp", "Pointing the camera at a real sky", "把装置搬到户外，让镜头对准天空"],
      ["weather-mist.webp", "Mist leaving the nozzle during an indoor test", "室内试机时，从瓶口散开的雾"],
    ],
    clips: [
      ["weather-assembly", "Fitting the camera, scent bottles and frame", "把摄像头、气味瓶和支架装到一起"],
      ["weather-test", "The device releases mist during an indoor test", "室内试机，装置读到天气后喷出雾"],
    ],
    medium: ["Arduino · Weather", "Arduino · 天气装置"],
    summary: ["This installation reads the sky with an upward-facing camera and responds through scent. A floral mist represents clear weather and an earthy one represents thunderstorms. The scents are released through separate outlets.", "这是一个用气味回应天气的装置。摄像头朝上拍摄天空，电脑判断画面里的天气。装置有两路喷口，晴天用花香，雷雨用泥土的气味。"],
    role: ["I trained a weather image classifier in PyTorch using ResNet-50, then set up an Arduino board to receive the classification and activate the corresponding mist outlet. I mounted the camera, bottles and tubes on one tripod so I could take the whole device outside.", "我用 PyTorch 训练天气图像分类模型，底层采用 ResNet-50。电脑给出识别结果后，Arduino 控制板开启对应的雾化喷口。我把摄像头、两只气味瓶和软管固定在同一个三脚架上，整套装置可以搬到户外。"],
    outcome: ["I checked indoors how the mist left the bottle and how the tubing fitted. I then tested the assembled camera on a court and a rooftop. The four sky clips show what the camera recorded when it was pointed up.", "我先在室内检查软管接口和瓶口喷雾，再把装置搬到球场和屋顶测试。下方四段天气录像来自装置上的摄像头，能看到它朝上拍摄时收到的画面。"],
    pages: [["Project overview", "项目概览"], ["Image collection", "图像收集"], ["Classification and control", "分类与控制"], ["Fabrication", "装置制作"], ["Prototype", "原型"], ["Final display", "成果展示"]],
  },
  {
    id: "alzheimers",
    title: "The Abyss of Alzheimer’s Disease",
    zhTitle: "阿尔茨海默症的深渊",
    cover: "unity-room.webp",
    coverAlt: ["Living room in the Unity game", "Unity 游戏里的客厅"],
    details: [
      ["unity-choices.webp", "The first reply to a morning greeting", "家人打了声招呼，玩家选第一句回答"],
      ["unity-record.webp", "The medical record on the bedside table", "床头柜上可以翻看的病历"],
      ["unity-kitchen.webp", "Choosing how to answer the family in the kitchen", "在厨房里选择怎么回答家人"],
      ["unity-tv.webp", "The research footage playing on the living-room TV", "客厅电视里的调研影像"],
    ],
    clips: [
      ["unity-playtest", "A player finds their way around the house", "现场试玩：玩家自己在屋里找路"],
      ["unity-wake-up", "Opening shot · Waking up in the bedroom", "游戏开场：在卧室里睁开眼"],
      ["unity-living-room-study", "Scene test · The living room through narrowed vision", "场景试做：视野收窄后的客厅"],
      ["unity-bathroom-study", "Scene test · Looking down in the bathroom", "场景试做：在浴室低头的一瞬"],
      ["unity-playtest-1", "Playtest · Finding the next room", "现场试玩：摸索着进下一间房"],
      ["unity-playtest-2", "Playtest · Learning the keyboard and mouse controls", "现场试玩：熟悉键盘和鼠标操作"],
      ["unity-playtest-3", "Playtest · The player reaches the ending", "现场试玩：玩家读到结尾"],
      ["unity-playtest-5", "Playtest · Leaving the room and looking down the hall", "现场试玩：走出房间，沿走廊继续探索"],
      ["unity-game-ending", "Game ending · The daughter’s monologue", "游戏结尾 · 女儿的独白", ["The daughter describes how her father sometimes fails to recognise the family. She remembers when he still called her by her childhood nickname.", "女儿说，父亲有时已经认不出家人。她想起小时候，父亲还会叫她的小名。"]],
    ],
    medium: ["Unity · Game prototype", "Unity · 游戏原型"],
    summary: ["This first-person game prototype follows a father with Alzheimer’s in his own home. The player can read the medical record by the bed, turn on the television and choose how to answer family members. The house comes back in different chapters. The daughter appears at different ages, and the father sometimes struggles to recognise her.", "这是一款第一人称叙事游戏原型。玩家从一位患阿尔茨海默病的父亲的视角在家里醒来，可以翻看床边的病历、打开客厅电视，也要替他回答家人的问话。不同章节会回到同一所房子，女儿的年龄在变，父亲有时已经认不出她。"],
    role: ["I drew storyboards for four chapters and designed six characters. In Unity I built the rooms, dialogue choices and interactive objects, including a television that plays excerpts from my research. I used the same rooms across chapters, changing the light, who was there and what players could find.", "我画了四个章节的手绘分镜，设计了六个角色，然后在 Unity 里搭建房间、对话选项和可以操作的物件。游戏里的电视也能播放调研影像。几个章节用同一套房间，我用灯光、人物站位和可查看物件的变化，让玩家每次回来都能发现不同的线索。"],
    outcome: ["Five people played the prototype. I watched them find their way around the house, read the dialogue and choose replies. The playtest gave me feedback about walking speed and whether players could tell which family member was speaking.", "我请了五个人试玩，观察他们怎样在屋里找路、读对话和选回答。试玩之后，我收集了对移动速度和人物辨认的反馈，尤其是读到一句对白时，玩家能不能知道是谁在说话。"],
    pages: [["Project overview", "项目概览"], ["Research and references", "调研与参考"], ["Story development", "故事发展"], ["Spatial references", "空间参考"], ["Characters and implementation", "角色与实现"], ["Stages 1 and 2", "第一、二阶段"], ["Stage 3", "第三阶段"], ["Stage 4", "第四阶段"], ["Playtesting", "试玩测试"]],
  },
];

const extraPhotos = {
  database: [
    [3, "Chair seat and backrest", "椅子的坐面和靠背"],
    [5, "Seeds in a green tray", "绿色托盘里的种子"],
    [7, "Seeds in a white tray", "白色托盘里的种子"],
    [8, "Early growth across the tray", "种子开始发芽"],
    [9, "A mat of roots lifted from its tray", "从托盘中取出的根系"],
    [10, "The underside of the grown roots", "长成后的根系底面"],
    [11, "Close-up of the shoots", "幼苗近景"],
    [12, "Shoots from the side", "从侧面看幼苗"],
    [14, "Close-up of the stems", "茎叶特写"],
    [15, "Sample with a grid pattern", "方格纹样样本"],
    [16, "Detail of the grid sample", "方格纹样细节"],
    [17, "Close-up of a striped root sample", "斜纹根系样本特写"],
    [18, "Striped root sample in the tray", "托盘里的斜纹根系样本"],
    [19, "Detail of the triangular pattern", "三角纹样细节"],
    [21, "Sample with a hexagonal pattern", "六边形纹样样本"],
    [22, "Detail of the hexagonal pattern", "六边形纹样细节"],
  ],
  weather: [
    [3, "Full view of the device", "装置全景"],
    [6, "Camera and dome outdoors", "户外测试时的摄像头与透明罩"],
    [7, "Checking the device indoors", "在室内检查装置"],
    [10, "Tubing and scent bottle", "软管和气味瓶"],
    [12, "The second bottle connection", "另一个气味瓶的接口"],
    [15, "The device on the court", "球场上的装置"],
    [16, "Outdoor view of the frame", "装置支架的户外照片"],
    [18, "Floral container outdoors", "户外测试时的花香容器"],
    [20, "Close view of the second container", "另一个气味容器的近照"],
    [32, "Opening the floral container", "花香容器的内部"],
    [38, "Electronics mounted on the frame", "固定在支架上的电路板"],
    [43, "Full setup on the roof", "屋顶测试时的完整装置"],
    [44, "Tube routing on the frame", "支架侧面的软管走向"],
    [47, "Wiring below the scent containers", "气味容器下方的接线"],
  ],
  alzheimers: [
    [3, "Two figures wait at opposite ends of the living room", "客厅深处和门边，各站着一个人"],
    [4, "The daughter asks about the concert", "女儿问起那场音乐会"],
    [5, "The closed double doors beside the laundry basket", "洗衣篮旁的门，走到这里还看不到另一边"],
    [6, "The daughter speaks as two figures pass in the doorway", "两个人在门边错身，女儿的话接着说下去"],
    [7, "The daughter explains who she is", "女儿站在玻璃门前，向父亲解释自己是谁"],
    [8, "A line of dialogue follows the player across the room", "转身走向另一边，还能看到女儿的话"],
    [9, "The kitchen island divides the room and sets the player’s route", "厨房里的中岛，玩家要绕过去"],
    [10, "An older daughter speaks to her father", "长大以后的女儿和父亲说话"],
    [11, "A younger daughter in the purple bedroom", "紫色卧室里，女儿还是个孩子"],
    [13, "The father tries to place the people in the kitchen", "厨房里，父亲试着认出眼前的人"],
    [14, "Two ways the father can answer his daughter", "同一句问话，父亲有两种回答"],
    [15, "The conversation continues beside the TV’s test pattern", "电视停在测试画面，旁边的人还在说话"],
    [16, "The television’s glow from the other side of the room", "从房间另一侧看亮着的电视"],
    [17, "Walking up to the television brings up a prompt", "走近电视，屏幕上出现开机提示"],
    [20, "Following the father’s thoughts through the storage room", "跟着父亲的独白，在储藏室里找东西"],
    [21, "A letter on top of the boxes", "纸箱上有一封可以拿起来看的信"],
    [22, "The letter the father wrote to his daughter", "打开信，读到父亲想对女儿说的话"],
  ],
};

const extraWeatherClips = [
  [2, "Working on the frame", "安装支架"], [3, "Fitting the camera cover", "安装摄像头外罩"],
  [4, "Adjusting the cover", "调整摄像头罩"], [6, "Checking the mist", "观察雾气"],
  [7, "Laptop and scent containers", "电脑与气味容器"], [9, "Parts laid out on a table", "桌上摆开的零件"],
  [11, "Electronics inside the device", "装置内部的电路板"], [12, "Weather classification on screen", "电脑上的天气识别画面"],
  [13, "Testing on the lawn", "在草地上测试"], [15, "Adjusting the camera outdoors", "在户外调整摄像头"],
  [16, "Checking the dome outdoors", "在户外检查透明罩"], [17, "Setting up on the court", "在球场架设装置"],
  [18, "Fitting the dome on the court", "在球场安装罩子"],
  [19, "Checking the assembled device on the court", "在球场近看装好的装置"], [20, "Adjusting the device from the other side", "从侧后方调节装置"],
  [21, "Checking the assembled prototype", "检查组装完成的原型"],
  [22, "Floral container in use", "花香容器运行画面"], [23, "Outdoor view of the assembled device", "户外的装置全景"],
  [24, "Scent bottles and tubing on the court", "球场上的气味瓶和软管近景"],
  [26, "Scent bottle on the roof", "屋顶测试中的气味瓶"], [27, "Another view of the roof test", "屋顶测试的另一角度"],
];

for (const project of cases) {
  const prefix = project.id === "alzheimers" ? "unity" : project.id;
  project.details.push(...extraPhotos[project.id].map(([n, en, zh]) =>
    [`${prefix}-detail-${String(n).padStart(2, "0")}.webp`, en, zh]));
  if (project.id === "weather") {
    project.clips.push(...extraWeatherClips.map(([n, en, zh]) => [`weather-clip-${String(n).padStart(2, "0")}`, en, zh]));
  }
  if (project.id === "alzheimers") {
    project.details.push(
      ["unity-tv-choice.webp", "The on-screen controls for switching the living-room TV on or off", "客厅电视上显示的开关操作提示"],
      ["unity-ending-text.webp", "English closing text from the game interface", "游戏界面的英文片尾文字截图"],
    );
  }
}

const text = ([en, zh]) => `data-en="${en.replaceAll('"', '&quot;')}" data-zh="${zh.replaceAll('"', '&quot;')}"`;
const local = ([en, zh]) => language === "zh" ? zh : en;
const pageNumber = (index) => String(index + 1).padStart(2, "0");
const work = document.querySelector("#cases");
let language = "en";
try { if (localStorage.getItem("portfolio-language") === "zh") language = "zh"; } catch {}

const clipCards = (clips) => clips.map(([file, en, zh, note]) => `
  <figure>
    <video controls playsinline preload="none" data-poster="assets/${file}-still.webp" aria-labelledby="clip-${file}">
      <source data-src="assets/${file}.mp4" type="video/mp4">
    </video>
    <figcaption id="clip-${file}"><strong ${text([en, zh])}>${en}</strong>
      ${note ? `<span class="clip-note" ${text(note)}>${note[0]}</span>` : ""}
    </figcaption>
  </figure>`).join("");

const gameResearch = [
  ["unity-research-01", "A conversation at the activity table · 9:45", "活动桌边的聊天 · 9 分 45 秒", ["While sorting coloured pieces, a man talks about family and work. The conversation continues as he moves the pieces around.", "一边摆彩色积木，一边聊起家人和工作。他说话时，手里还在挪动桌上的积木。"]],
  ["unity-research-02", "Mother, I Miss You · 4:45", "《Mother, I Miss You》· 4 分 45 秒", ["A conversation turns back to childhood and a mother. The pauses and repeated questions were a reference when I wrote the game’s family dialogue.", "聊天几次回到小时候和母亲身上。说话里的停顿和追问，是我写游戏里家人对话时参考的细节。"]],
  ["unity-research-03", "Meeting Grandma He · 1:11", "和何奶奶聊一会儿 · 1 分 11 秒", ["She introduces herself, talks about her children and stops by a wall of pictures. The camera follows her across the room.", "她说起自己的姓和孩子，也在一面贴着画的墙前停下来。镜头跟着她走到了墙边。"]],
  ["unity-research-04", "Through the Mist · 3:40", "《Through the Mist》· 3 分 40 秒", ["A family talks about shopping, visits and time spent together. The camera follows the family from the sofa to the bedroom.", "一家人聊买菜和探望，也聊平常怎么待在一起。镜头从客厅沙发拍到卧室。"]],
  ["unity-research-05", "The Fragile Promise of Home · 4:06", "《The Fragile Promise of Home》· 4 分 06 秒", ["An interview about caring for a spouse at home. I referred to this interview when writing the family’s dialogue.", "一位老人讲起在家照顾伴侣的经历。我写游戏里家人之间的对白时参考了这段访谈。"]],
  ["unity-research-06", "Alongside a daily routine · 5:07", "跟着一天里的几个小动作 · 5 分 07 秒", ["The clip follows a man around his room as he looks in a cupboard, stands by the window and talks with a member of staff.", "镜头跟着一位老人在房间里走动。他翻看柜子，在窗边停留，也和工作人员说几句话。"]],
];

const galleryCards = (photos) => photos.map(([file, en, zh]) => `
  <button type="button" data-gallery-image="${file}">
    <img src="assets/${file}" loading="lazy" decoding="async" alt="">
    <span ${text([en, zh])}>${en}</span>
  </button>`).join("");

const gameProcessMarkup = `
  <section class="case-media project-archive" id="game-process">
    <h3 data-en="Storyboards and production" data-zh="游戏草图与制作记录">Storyboards and production</h3>
    <p data-en="The four sets of drawings follow the game from the first morning in the bedroom to the final scene. There are also screenshots of the rooms and characters in Unity and references I used to design the house." data-zh="四组手绘分镜从父亲在卧室醒来画到最后一幕。下面还放了 Unity 里的房间、人物和操作画面，以及我设计这所房子时看的参考图。">The four sets of drawings follow the game from the first morning in the bedroom to the final scene. There are also screenshots of the rooms and characters in Unity and references I used to design the house.</p>
    ${gamePhotoGalleries.groups.map(([label, description, photos], index) => {
      const title = [`${label[0]} (${photos.length})`, `${label[1]}（${photos.length} 张）`];
      return `<details class="photo-archive game-photo-group" data-image-gallery ${index === 0 ? "open" : ""}>
        <summary><span ${text(title)}>${title[0]}</span></summary>
        <p ${text(description)}>${description[0]}</p>
        <div class="case-stills">${galleryCards(photos)}</div>
      </details>`;
    }).join("")}
  </section>`;

const archiveGroup = (key, label, caption) => {
  const entries = mediaArchive[key].map((entry, index) => {
    const [file, value] = Array.isArray(entry) ? entry : [entry, index + 1];
    return [`archive/${file}`, ...caption(value)];
  });
  const title = [`${label[0]} (${entries.length})`, `${label[1]}（${entries.length} 张）`];
  return `<details class="photo-archive" data-image-gallery><summary><span ${text(title)}>${title[0]}</span></summary>
    <div class="case-stills">${galleryCards(entries)}</div></details>`;
};

const archiveSeries = (en, zh) => (index) => [`${en} · ${index}`, `${zh} · ${index}`];
const weatherPhotoSeries = [
  ["Assembly, parts and garden photos", "组装、零件和花园里的装置", [
    [4, "Attaching parts to the frame", "把部件固定到支架上"],
    [7, "The parts laid out next to the laptop", "电脑旁摆开的装置部件"],
    [8, "The two scent bottles beside the folded frame", "折叠支架旁的两只气味瓶"],
    [9, "The laptop displaying a weather image", "电脑屏幕上的天气图像"],
    [10, "The contents of the two bottles", "两只瓶子里的气味材料"],
    [11, "The frame before it was set upright", "展开之前的支架"],
    [12, "The clear camera dome", "拆下来的透明摄像头罩"],
    [13, "The camera on the work surface", "工作台上的摄像头"],
    [15, "All parts laid out together", "电脑和装置零件的合照"],
    [21, "The tripod set up on the garden path", "架在花园小路上的装置"],
    [24, "The dome and bottles from above", "从上方看摄像头罩和气味瓶"],
  ]],
  ["Camera dome, frame and bottle details", "摄像头罩、支架和气味瓶", [
    [1, "The device from the front", "装置正面"],
    [2, "The two bottles on the frame", "固定在支架上的两只瓶子"],
    [4, "The laptop connected to the device", "与装置相连的电脑"],
    [5, "The tubes next to the bottles", "气味瓶旁的软管"],
    [9, "Electronics and wiring on the frame", "支架上的电路和接线"],
    [12, "The camera under its clear dome", "透明罩下的摄像头"],
    [17, "The device from different angles", "从不同角度看装置和三脚架"],
    [19, "The scent bottles from the side", "从侧面看气味瓶"],
    [21, "The device beside a weather image on screen", "装置和电脑屏幕上的天气画面"],
    [24, "Connections between the electronics and bottles", "电路与气味瓶之间的线路"],
    [25, "The nozzle on a scent bottle", "气味瓶瓶口的喷嘴"],
  ]],
  ["Device views and close-ups", "装置全景与细节", [
    [2, "Full view of the device", "装置全景"],
    [6, "The device beside the laptop on a stool", "装置与放在高凳上的电脑"],
    [12, "The device beside the laptop on the floor", "装置与放在地上的电脑"],
    [13, "The dome above the two bottles", "两只气味瓶上方的透明罩"],
    [18, "The bottles, nozzles and tubes", "气味瓶、喷嘴和软管"],
    [24, "Mist visible against the dark background", "深色背景前看得见的雾气"],
    [25, "The bottles and fittings on the frame", "支架上的气味瓶和固定件"],
  ]],
  ["The court and the wall", "球场和墙边的装置", [
    [4, "Full view of the device on the court", "球场上的装置全景"],
    [6, "The camera dome above the frame", "支架上方的摄像头罩"],
    [8, "Bottle and tube details on the court", "球场上拍的气味瓶和软管"],
    [12, "The device framed against the sky", "以天空为背景的装置"],
    [13, "The bottles and electronics in one view", "气味瓶和电路板的合照"],
    [15, "Close-up of the stacked electronics", "分层安装的电路板近照"],
    [16, "The scent bottle with pale brown material", "装着浅褐色材料的气味瓶"],
    [17, "The dome from below", "从下方看摄像头罩"],
    [22, "The device set up beside a wall", "架在墙边的装置"],
    [26, "The housing and wiring by the wall", "墙边拍的透明罩和接线"],
    [27, "The camera head and bottles on the court", "球场上的摄像头和气味瓶"],
    [28, "Tube and wire connections", "软管接口和接线近照"],
  ]],
  ["Device and laptop from four angles", "装置与电脑的四个角度", [
    [4, "The laptop at the foot of the stand", "三脚架下方的电脑"],
  ]],
  ["Scent bottles, electronics and mist", "气味瓶、电路与雾气", [
    [1, "Mist leaving the mouth of the bottle", "瓶口喷出的雾"],
    [2, "The device beside the laptop", "电脑旁的装置"],
    [5, "The bottles and their connections", "两只气味瓶和接口"],
    [7, "The dome and laptop together", "摄像头罩与电脑"],
    [9, "Wiring between the clear mounting plates", "透明固定板之间的接线"],
    [11, "Visible mist in front of the laptop", "电脑屏幕前的雾气"],
    [13, "The camera dome and weather image", "摄像头罩与屏幕上的天气图像"],
  ]],
  ["Taking the device outdoors", "把装置带到户外", [
    [1, "Wiring and bottles on the outdoor frame", "户外支架上的电路和瓶子"],
    [2, "The floral scent bottle outdoors", "户外拍的花香瓶"],
    [3, "The circuit board beside the tubing", "软管旁的电路板"],
    [4, "The earthy scent bottle outdoors", "户外拍的泥土气味瓶"],
    [14, "The camera dome looking up at the sky", "朝向天空的摄像头罩"],
    [18, "The tripod on the court markings", "架在球场标线旁的装置"],
    [20, "Checking the fittings on the court", "在球场上检查支架接口"],
    [22, "Adjusting the camera and dome", "现场调整摄像头和透明罩"],
    [25, "Holding the device upright on the court", "在球场上扶起装置"],
    [27, "The outdoor setup linked to the laptop", "装置与电脑的户外布置"],
    [28, "The tubes leading into the bottle", "接到气味瓶上的软管"],
  ]],
];
const weatherSkyClips = [
  ["weather-sky-28", "Camera recording 28 · 0:11", "摄像头实拍 28 · 11 秒"],
  ["weather-sky-29", "Camera recording 29 · 1:02", "摄像头实拍 29 · 1 分 02 秒"],
  ["weather-sky-30", "Camera recording 30 · 0:09", "摄像头实拍 30 · 9 秒"],
  ["weather-sky-31", "Camera recording 31 · 3:08", "摄像头实拍 31 · 3 分 08 秒"],
];
const weatherTypes = [["haze", "Haze", "霾"], ["rainy", "Rain", "雨"], ["snow", "Snow", "雪"], ["thunder", "Thunderstorms", "雷雨"]];

const materialArchive = `
  <section class="case-media project-archive" id="database-training">
    <h3 data-en="From training images to root patterns" data-zh="从训练原图到生成纹样">From training images to root patterns</h3>
    <p data-en="I trained on photographs of roots and fabric. The 15 grids show the images the model made at different stages. I kept the seed numbers of the patterns I wanted to try growing." data-zh="我用根系和织物的照片做训练。15 张拼图记录了训练到不同阶段时生成的纹样。我把想试着种出来的几张放在最后，图下的编号可以用来重新生成同一张图。">I trained on photographs of roots and fabric. The 15 grids show the images the model made at different stages. I kept the seed numbers of the patterns I wanted to try growing.</p>
    ${archiveGroup("materialInputs", ["Training input images", "训练原图"], archiveSeries("Training image", "训练原图"))}
    ${archiveGroup("materialSteps", ["Outputs during training", "训练阶段输出"], (step) => [`Training output · ${step} kimg`, `训练输出 · ${step} kimg`])}
    ${archiveGroup("materialSeeds", ["Selected generated patterns", "挑出的生成纹样"], (seed) => [`Generated pattern · ${seed}`, `生成纹样 · ${seed}`])}
  </section>`;

const weatherArchive = `
  <section class="case-media project-archive" id="weather-photos">
    <h3 data-en="Camera photo archive" data-zh="相机拍摄记录">Camera photo archive</h3>
    <p data-en="The photos show the camera and bottles on the stand, mist from an indoor test, and the installation set up on a court and a rooftop." data-zh="这组照片拍了支架上的摄像头和气味瓶、室内试机时喷出的雾，以及装置架在球场和屋顶上的样子。">The photos show the camera and bottles on the stand, mist from an indoor test, and the installation set up on a court and a rooftop.</p>
    ${weatherPhotoSeries.map(([en, zh, captions], index) =>
      archiveGroup(`weather-roll-${index + 1}`, [en, zh], (number) => {
        const [, captionEn, captionZh] = captions.find(([last]) => number <= last);
        return archiveSeries(captionEn, captionZh)(number);
      })
    ).join("")}
  </section>
  <section class="case-media project-archive" id="weather-sky">
    <h3 data-en="Sky recorded by the camera" data-zh="摄像头实拍天气">Sky recorded by the camera</h3>
    <p data-en="The camera was pointed up at the sky. These four silent clips keep the original file numbers." data-zh="用朝上的摄像头拍了四段天空，按原文件编号排列。四段均为无声。">The camera was pointed up at the sky. These four silent clips keep the original file numbers.</p>
    <div class="case-clips">${clipCards(weatherSkyClips)}</div>
  </section>
  <section class="case-media project-archive" id="weather-training">
    <h3 data-en="Weather training images" data-zh="天气识别的训练原图">Weather training images</h3>
    <p data-en="The training set has 20,212 images across four categories: haze, rain, snow and thunderstorms. There are 32 examples from each below." data-zh="训练资料有 20,212 张图，分为霾、雨、雪和雷雨。这里从每类选了 32 张，能看到不同天气里的街道、天空和光线。">The training set has 20,212 images across four categories: haze, rain, snow and thunderstorms. There are 32 examples from each below.</p>
    ${weatherTypes.map(([key, en, zh]) => archiveGroup(key, [en, zh], archiveSeries(en, zh))).join("")}
  </section>`;

const gameResearchMarkup = `
  <section class="case-media project-archive" id="game-research">
    <h3 data-en="Research footage" data-zh="前期调研视频">Research footage</h3>
    <p data-en="I watched these six films while writing the family dialogue and designing the house. They show conversations around a table, visits with relatives and everyday activities. Some clips also play on the television inside the game." data-zh="写家人的对白、布置游戏里的房间时，我看了这六段影像。里面有桌边的聊天、家人来探望，也有做饭和手工活动。部分片段放进了游戏客厅的电视。">I watched these six films while writing the family dialogue and designing the house. They show conversations around a table, visits with relatives and everyday activities. Some clips also play on the television inside the game.</p>
    <div class="case-clips">${clipCards(gameResearch)}</div>
  </section>`;

const caseMarkup = (project) => {
  const featuredCount = 2;
  const moreClips = project.clips.slice(featuredCount);
  return `
  <article class="case" id="${project.id}">
    <div class="case-top">
      <img class="case-cover" src="assets/${project.cover}" alt="${project.coverAlt[0]}" data-alt-en="${project.coverAlt[0]}" data-alt-zh="${project.coverAlt[1]}" loading="lazy">
      <div class="case-text">
        <p class="label" ${text(project.medium)}>${project.medium[0]}</p>
        <h2 ${text([project.title, project.zhTitle])}>${project.title}</h2>
        <p class="case-summary" ${text(project.summary)}>${project.summary[0]}</p>
        <dl>
          <div><dt data-en="What I did" data-zh="我做了什么">What I did</dt><dd ${text(project.role)}>${project.role[0]}</dd></div>
          <div><dt data-en="Result" data-zh="做出来之后">Result</dt><dd ${text(project.outcome)}>${project.outcome[0]}</dd></div>
        </dl>
      </div>
    </div>
    <section class="case-media" aria-labelledby="${project.id}-media">
      <h3 id="${project.id}-media" ${text(project.id === "alzheimers" ? ["Gameplay and how it was made", "游戏画面与制作过程"] : ["Photos and video", "照片与视频"])}>${project.id === "alzheimers" ? "Gameplay and how it was made" : "Photos and video"}</h3>
      <div class="case-clips">${clipCards(project.clips.slice(0, featuredCount))}</div>
      <div class="case-stills">${project.details.map(([file, en, zh], i) => `
        <button type="button" data-project="${project.id}" data-detail="${i}">
          <img src="assets/${file}" loading="lazy" alt="">
          <span ${text([en, zh])}>${en}</span>
        </button>`).join("")}</div>
      ${moreClips.length ? `
        <details class="extra-clips">
          <summary><span ${text([`More videos (${moreClips.length})`, `更多视频（${moreClips.length} 段）`])}>More videos (${moreClips.length})</span></summary>
          <div class="case-clips">${clipCards(moreClips)}</div>
        </details>` : ""}
    </section>
    ${project.id === "alzheimers" ? `
      ${gameProcessMarkup}
      <section class="case-media project-archive" id="game-playtest" data-image-gallery>
        <h3 data-en="On-site playtesting" data-zh="现场试玩">On-site playtesting</h3>
        <div class="case-stills">${galleryCards(gamePhotoGalleries.playtest)}</div>
        <p class="build-note" data-en="The original game runs on Windows. You can email me about trying it." data-zh="游戏原版在 Windows 上运行。如想试玩，可以发邮件联系我。">The original game runs on Windows. You can email me about trying it.</p>
        <a class="download" href="#contact" data-en="Contact me about the game" data-zh="联系我获取试玩版">Contact me about the game</a>
      </section>
      ${gameResearchMarkup}` : project.id === "database" ? materialArchive : weatherArchive}
    <details>
      <summary><span ${text([`Browse all ${project.pages.length} pages`, `浏览全部 ${project.pages.length} 页`])}>Browse all ${project.pages.length} pages</span></summary>
      <div class="pages">${project.pages.map((page, i) => `
        <button type="button" data-project="${project.id}" data-page="${i}">
          <img src="assets/thumb-${project.id}-${pageNumber(i)}.webp" loading="lazy" alt="">
          <span ${text(page)}>${page[0]}</span>
        </button>`).join("")}</div>
    </details>
    <a class="download" href="assets/${project.id}.pdf" download data-en="Download case study (PDF)" data-zh="下载案例（PDF）">Download case study (PDF)</a>
  </article>`;
};

work.innerHTML = `
  <section id="installation" aria-labelledby="installation-title" data-view="installation" hidden>
    <header class="category-heading route-heading">
      <h2 id="installation-title" data-en="Installations" data-zh="装置作品">Installations</h2>
      <div class="case-jump">
        <a href="#database" data-en="Root materials" data-zh="根系材料">Root materials</a>
        <a href="#weather" data-en="Weather device" data-zh="天气装置">Weather device</a>
        <a href="#weather-photos" data-en="Device photo archive" data-zh="装置相册">Device photo archive</a>
        <a href="#weather-sky" data-en="Camera recordings" data-zh="摄像头实拍">Camera recordings</a>
        <a href="#weather-training" data-en="Weather training images" data-zh="天气训练原图">Weather training images</a>
      </div>
    </header>
    ${cases.slice(0, 2).map(caseMarkup).join("")}
  </section>
  <section class="games" id="games" aria-labelledby="games-title" data-view="games" hidden>
    <header class="category-heading route-heading">
      <h2 id="games-title" data-en="Games" data-zh="游戏作品">Games</h2>
      <div class="case-jump">
        <a href="#game-process" data-en="Storyboards and production" data-zh="草图与制作">Storyboards and production</a>
        <a href="#game-playtest" data-en="Playtesting" data-zh="现场试玩">Playtesting</a>
        <a href="#game-research" data-en="Research footage" data-zh="前期调研视频">Research footage</a>
      </div>
    </header>
    ${caseMarkup(cases[2])}
  </section>`;

const viewer = document.querySelector("#viewer");
const display = document.querySelector("#viewer-image");
const viewerLabel = document.querySelector("#viewer-label");
const count = document.querySelector("#viewer-count");
const prev = document.querySelector("#previous");
const next = document.querySelector("#next");
const close = document.querySelector("#close-viewer");
const referenceZoom = document.querySelector("#reference-zoom");
const viewerStatus = document.querySelector("#viewer-status");
const imagePane = display.parentElement;
const routeMotion = matchMedia("(prefers-reduced-motion: reduce)");
let images = [];
let selected = 0;
let displayedPage = 0;
let opener;
let imageRevision = 0;
let imageMotion;

function showPage() {
  displayedPage = selected;
  const item = images[selected];
  viewerStatus.textContent = "";
  display.hidden = false;
  display.src = "assets/" + item.file;
  display.alt = item.label ? local(item.label) : "";
  viewerLabel.textContent = item.label ? display.alt : local(["Photographs", "照片"]);
  viewerLabel.hidden = !item.label;
  viewer.classList.toggle("portrait-view", !item.label);
  viewer.classList.toggle("reference-view", Boolean(item.reference));
  viewer.classList.remove("actual-size");
  referenceZoom.hidden = !item.reference;
  referenceZoom.textContent = local(["Actual size", "原始尺寸"]);
  if (item.reference) imagePane.tabIndex = 0;
  else imagePane.removeAttribute("tabindex");
  imagePane.scrollTo(0, 0);
  count.textContent = `${selected + 1} / ${images.length}`;
  const focused = document.activeElement;
  prev.disabled = selected === 0;
  next.disabled = selected >= images.length - 1;
  if (focused === prev && prev.disabled) next.focus({ preventScroll: true });
  if (focused === next && next.disabled) prev.focus({ preventScroll: true });
  viewer.classList.toggle("one-image", images.length === 1);
}

function openViewer(items, index, button) {
  imageRevision += 1;
  imageMotion?.cancel();
  images = items;
  selected = index;
  opener = button;
  showPage();
  viewer.showModal();
  close.focus();
}

async function turnPage(offset) {
  const candidate = selected + offset;
  if (candidate < 0 || candidate >= images.length) return;
  selected = candidate;
  const revision = ++imageRevision;
  const pending = new Image();
  pending.src = "assets/" + images[selected].file;
  const loadingNotice = setTimeout(() => {
    if (viewer.open && revision === imageRevision) viewerStatus.textContent = local(["Loading photo…", "正在加载图片…"]);
  }, 180);
  try {
    await pending.decode();
    if (!viewer.open || revision !== imageRevision) return;
    imageMotion?.cancel();
    showPage();
    if (!routeMotion.matches) {
      imageMotion = display.animate([
        { opacity: .38, transform: `translateX(${offset * 14}px)` },
        { opacity: 1, transform: "none" },
      ], { duration: 265, easing: "cubic-bezier(.2,.65,.28,1)" });
    }
  } catch {
    if (!viewer.open || revision !== imageRevision) return;
    selected = displayedPage;
    viewerStatus.textContent = local([
      "This photo could not load. Turn the page again to retry.",
      "这张图片暂时无法加载，再翻一次即可重试。",
    ]);
  } finally {
    clearTimeout(loadingNotice);
  }
}

work.addEventListener("click", (event) => {
  const button = event.target.closest("[data-page], [data-detail]");
  if (!button) return;
  const project = cases.find(({ id }) => id === button.dataset.project);
  if (button.hasAttribute("data-detail")) {
    const items = project.details.map(([file, en, zh]) => ({ file, label: [en, zh] }));
    openViewer(items, Number(button.dataset.detail), button);
    return;
  }
  const items = project.pages.map((label, i) => ({ label, file: `${project.id}-${pageNumber(i)}.webp` }));
  openViewer(items, Number(button.dataset.page), button);
});

const portfolioStills = {
  "fc-cubase-stills": [
    ["fc-cubase.webp", "Separate tracks for rain and room sounds", "把雨声和室内环境声放在不同声轨"],
    ["fc-cubase-daily.webp", "Footsteps and message alerts on the timeline", "时间轴上的脚步声和消息提示音"],
    ["fc-cubase-hospital.webp", "Ambient sound and heartbeat tracks for the hospital scene", "医院场景的环境声和心跳声轨"],
    ["fc-detail-04.webp", "Mix groups and effects channels", "混音分组和效果通道"],
  ],
  "fc-td-stills": [
    ["fc-td-water.webp", "Connecting water and cooking sounds to the picture", "水声和做饭声对应的画面"],
    ["fc-touchdesigner.webp", "Compositing the two rooms in one frame", "把两个房间合到一张画面里"],
    ["fc-td-details.webp", "Working on the smaller images within the room", "电脑上单独处理的几处画面细节"],
    ["fc-detail-06.webp", "Footsteps, keys and the ambulance in the sound setup", "工程截图里的脚步声、钥匙声和救护车声"],
    ["fc-detail-07.webp", "Driving the monitor image with its beeps", "用提示音控制监护仪画面"],
    ["fc-detail-08.webp", "Controls for repeated calls and message alerts", "画面在重复来电和消息提示响起时的设置"],
    ["fc-detail-09.webp", "The window image and the night sounds", "窗边的画面和夜间环境声"],
    ["fc-detail-12.webp", "The phone image and incoming-call controls", "手机画面和对应的来电声音"],
    ["fc-mapping.webp", "Which sounds change which pictures", "声音和画面的对应关系"],
  ],
  "fc-film-stills": [
    ["fc-image-1.webp", "London at 01:00, China at 09:00", "伦敦凌晨一点，中国早上九点"],
    ["fc-image-2.webp", "An unanswered call on the split-screen timeline", "时间轴上的未接来电，两边各有一部手机"],
    ["are-you-awake-frame-1.webp", "An alert appears beside the room in China at 09:00", "中国早上九点，右侧房间旁出现消息提示"],
    ["are-you-awake-frame-2.webp", "The unanswered call marked on the shared timeline", "同一条时间轴上标出的未接来电"],
    ["fc-detail-13.webp", "The incoming call on the timeline", "时间轴上的来电画面"],
    ["fc-detail-14.webp", "The ambulance lights", "闪过的救护车灯光"],
    ["fc-detail-15.webp", "The monitor graphic and the figure in the hospital sequence", "医院段落里的监护仪图形和人影"],
    ["fc-detail-16.webp", "The monitor graphic after the figure disappears", "人影淡出之后的监护仪画面"],
    ["fc-detail-18.webp", "Ripples across the water", "水面荡开的涟漪"],
    ["fc-detail-20.webp", "The window and phones near the end", "片尾的窗户和手机"],
    ["fc-image-3.webp", "My workstation with the TouchDesigner project open", "制作工作台，电脑上打开的是 TouchDesigner 工程"],
  ],
  "sound-awake-stills": [
    ["fc-cubase.webp", "The rain and room ambience tracks in the Cubase session", "Cubase 工程里的雨声与室内环境声轨"],
    ["fc-image-1.webp", "The two rooms shown together in Are You Awake?", "《Are You Awake?》把两个房间放进同一个画面"],
  ],
  "sound-instrument-stills": [
    ["td-instrument-waveform.webp", "Waveform of the original instrument track", "这段乐器音轨的原始波形"],
  ],
  "sound-wake-stills": [
    ["body-wake-audio.webp", "The soundtrack selected in the original Body Wake project", "《身体的余波》原工程里的音轨设置"],
  ],
  "sound-afloat-stills": [
    ["fc-sound-study-waveform.webp", "Waveform of the finished canal sound study", "船居声音作品成稿的波形"],
  ],
  "study-instancing-stills": [
    ["td-instancing-frame-1.webp", "Rows of cubes viewed nearly head-on", "接近正面时，方块排成几列"],
    ["td-instancing-frame-2.webp", "An angled view reveals the depth of the grid", "转到斜侧面，能看见方阵的纵深"],
  ],
  "study-light-stills": [
    ["td-top-frame-1.webp", "Yellow and pink light around the dark centre", "黄光和粉光围住中央的黑色区域"],
    ["td-top-frame-2.webp", "Two points of light sit above a pink curve", "粉色弧线上方，正好亮着两个小点"],
  ],
  "study-metal-stills": [
    ["td-sop-pop-frame-1.webp", "Blue-white light catches the top of the gold fold", "蓝白色反光落在金色褶皱的上沿"],
    ["td-sop-pop-frame-2.webp", "The curled surface seen from the side", "从侧面看向里卷起的曲面"],
  ],
  "study-bass-stills": [
    ["td1-audiovisual-frame-1.webp", "The silver form held in a tall frame", "竖幅画面里的银色形体"],
    ["td1-audiovisual-frame-2.webp", "A closer view of the reflections between folds", "近距离看褶皱之间的反光"],
  ],
};
for (const [group, photos] of Object.entries(portfolioStills)) {
  document.getElementById(group).innerHTML = galleryCards(photos);
}

const homeIntro = document.querySelector("#home-about .hero-intro");
document.querySelectorAll("#profile .profile-copy > p").forEach((paragraph) => {
  const copy = paragraph.cloneNode(true);
  copy.classList.add("hero-bio");
  homeIntro.append(copy);
});
const portraits = document.querySelector("#home-about .hero-portraits");
const profilePortraits = portraits.cloneNode(true);
document.querySelector("#profile .profile-layout").append(profilePortraits);

function animatePortrait(image, from, zIndex) {
  const to = image.getBoundingClientRect();
  if (!from.width || !to.width) return;
  const x = from.left + from.width / 2 - to.left - to.width / 2;
  const y = from.top + from.height / 2 - to.top - to.height / 2;
  const scale = from.width / to.width;
  const distance = Math.hypot(x, y);
  const bend = Math.min(22, distance * .065) / Math.max(1, distance);
  image.animate([
    { transform: `translate(${x}px, ${y}px) scale(${scale})`, zIndex },
    { transform: `translate(${x / 2 - y * bend}px, ${y / 2 + x * bend}px) scale(${Math.sqrt(scale)})`, zIndex },
    { transform: "none", zIndex },
  ], { duration: 560, easing: "cubic-bezier(.3,.02,.2,1)" });
}

function mountPortraits(gallery) {
  const lead = gallery.querySelector(".hero-portrait-lead");
  const thumbnails = [...gallery.querySelectorAll(".hero-portrait-strip button")];
  const controls = gallery.querySelector(".hero-portrait-controls");
  const counter = gallery.querySelector(".hero-portrait-count");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const images = [lead, ...thumbnails].map((slot, index) => {
    const image = slot.querySelector("img");
    image.dataset.large = "assets/" + (slot.dataset.portraitLarge || slot.dataset.galleryImage);
    image.dataset.number = index + 1;
    return image;
  });
  let active = 0;
  let swipeStart;

  function describeFeatured(image) {
    const number = image.dataset.number;
    image.dataset.altEn = `Portrait of Ziyang Zhang, ${number} of ${images.length}`;
    image.dataset.altZh = `张子阳的个人照片，第 ${number} 张，共 ${images.length} 张`;
    image.alt = local([image.dataset.altEn, image.dataset.altZh]);
    counter.textContent = `${number} / ${images.length}`;
  }

  function describeThumbnail(button, image) {
    const label = button.querySelector(".portrait-label");
    label.dataset.en = `Enlarge photo ${image.dataset.number}`;
    label.dataset.zh = `放大第 ${image.dataset.number} 张照片`;
    label.textContent = local([label.dataset.en, label.dataset.zh]);
  }

  function swapPortrait(button, reveal) {
    const incoming = button.querySelector("img");
    const outgoing = images[active];
    const incomingRect = incoming.getBoundingClientRect();
    const outgoingRect = outgoing.getBoundingClientRect();
    incoming.getAnimations().forEach((animation) => animation.cancel());
    outgoing.getAnimations().forEach((animation) => animation.cancel());
    incoming.before(outgoing);
    lead.append(incoming);
    if (incoming.getAttribute("src") !== incoming.dataset.large) incoming.src = incoming.dataset.large;
    delete outgoing.dataset.altEn;
    delete outgoing.dataset.altZh;
    outgoing.alt = "";
    active = Number(incoming.dataset.number) - 1;
    describeFeatured(incoming);
    describeThumbnail(button, outgoing);

    if (!motion.matches) {
      animatePortrait(outgoing, outgoingRect, 1);
      animatePortrait(incoming, incomingRect, 2);
    }
    if (reveal && (outgoingRect.top < 100 || outgoingRect.bottom > window.innerHeight)) {
      lead.scrollIntoView({ block: "center", behavior: motion.matches ? "instant" : "smooth" });
    }
  }

  function step(offset, reveal) {
    const index = (active + offset + images.length) % images.length;
    swapPortrait(images[index].parentElement, reveal);
  }

  thumbnails.forEach((button) => {
    describeThumbnail(button, button.querySelector("img"));
    button.addEventListener("click", () => swapPortrait(button, true));
  });
  controls.querySelectorAll("[data-portrait-step]").forEach((button) => {
    button.addEventListener("click", () => step(Number(button.dataset.portraitStep), true));
  });
  lead.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch" && event.isPrimary) swipeStart = [event.clientX, event.clientY];
  });
  lead.addEventListener("pointercancel", () => { swipeStart = undefined; });
  lead.addEventListener("pointerup", (event) => {
    if (!swipeStart || event.pointerType !== "touch" || !event.isPrimary) return;
    const x = event.clientX - swipeStart[0];
    const y = event.clientY - swipeStart[1];
    swipeStart = undefined;
    if (Math.abs(x) >= 44 && Math.abs(x) > Math.abs(y) * 1.5) step(x < 0 ? 1 : -1, false);
  });
  describeFeatured(images[0]);
  controls.hidden = false;
}

[portraits, profilePortraits].forEach(mountPortraits);

document.querySelectorAll("[data-image-gallery]").forEach((gallery) => {
  const buttons = [...gallery.querySelectorAll("[data-gallery-image]")]
    .filter((button) => button.closest("[data-image-gallery]") === gallery);
  const items = buttons.map((button) => {
    const caption = button.querySelector("span:not(.portrait-label)");
    if (!caption) return { file: button.dataset.galleryImage };
    const { en, zh } = caption.dataset;
    return { file: button.dataset.galleryImage, label: [en, zh], reference: button.hasAttribute("data-actual-size") };
  });
  buttons.forEach((button, index) => {
    button.addEventListener("click", () => openViewer(items, index, button));
  });
  const start = gallery.querySelector("[data-gallery-start]");
  if (start && items.length && start.closest("[data-image-gallery]") === gallery) {
    start.addEventListener("click", () => openViewer(items, 0, start));
  }
});

prev.addEventListener("click", () => turnPage(-1));
next.addEventListener("click", () => turnPage(1));
close.addEventListener("click", () => viewer.close());
display.addEventListener("error", () => {
  if (!viewer.open || !display.complete || display.naturalWidth) return;
  display.hidden = true;
  viewerStatus.textContent = local([
    "This photo could not load. Reopen it to try again.",
    "这张图片暂时无法加载，可以重新打开再试。",
  ]);
});
const referenceLinks = [...document.querySelectorAll("[data-reference-page]")];
const referenceItems = referenceLinks.map((link) => {
  const title = link.closest(".reference-card").querySelector("h6");
  const { en = title.textContent, zh = title.textContent } = title.dataset;
  const file = link.getAttribute("href").slice("assets/".length);
  return { file, label: [en, zh], reference: true };
});
referenceLinks.forEach((link, index) => {
  link.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openViewer(referenceItems, index, link);
  });
});
const researchNotes = document.getElementById("open-research-notes");
researchNotes.addEventListener("click", () => openViewer(referenceItems, 0, researchNotes));
referenceZoom.addEventListener("click", () => {
  const actual = viewer.classList.toggle("actual-size");
  referenceZoom.textContent = actual ? local(["Fit to width", "适合屏幕"]) : local(["Actual size", "原始尺寸"]);
});
viewer.addEventListener("close", () => {
  if (viewer.open) return;
  imageRevision += 1;
  imageMotion?.cancel();
  opener?.focus();
});
viewer.addEventListener("keydown", (event) => {
  if (viewer.classList.contains("actual-size")) return;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    turnPage(event.key === "ArrowLeft" ? -1 : 1);
  }
});

let viewerSwipe;
imagePane.addEventListener("pointerdown", (event) => {
  if (event.pointerType !== "touch" || !event.isPrimary || viewer.classList.contains("actual-size")) return;
  viewerSwipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
});
imagePane.addEventListener("pointerup", (event) => {
  if (viewerSwipe?.id !== event.pointerId) return;
  const x = event.clientX - viewerSwipe.x;
  const y = event.clientY - viewerSwipe.y;
  viewerSwipe = undefined;
  if (Math.abs(x) >= 46 && Math.abs(x) > Math.abs(y) * 1.5) turnPage(x < 0 ? 1 : -1);
});
imagePane.addEventListener("pointercancel", () => { viewerSwipe = undefined; });

const switcher = document.querySelector("#language");
const interactionFrame = document.querySelector("#td-interaction-frame");
const interactionOrigin = new URL(interactionFrame.dataset.source, document.baseURI).origin;
const workSections = [...document.querySelectorAll(".work-index a")];
const primaryNav = document.querySelector(".primary-nav");
const topLinks = primaryNav.querySelectorAll("a");
const chapters = document.getElementById("chapters");
const chapterList = chapters.querySelector("nav");
const chapterLinks = workSections.map((entry) => {
  const link = document.createElement("a");
  link.href = entry.hash;
  link.append(entry.querySelector("span").cloneNode(true));
  return link;
});
chapterList.append(...chapterLinks);
const footer = document.querySelector(".footer");
const footerChapters = footer.querySelector(".footer-chapters");
const footerChapterLinks = chapterLinks.map((link) => link.cloneNode(true));
footerChapters.append(...footerChapterLinks);
const footerNext = document.getElementById("footer-next");
const footerTitle = document.getElementById("footer-next-title");
const footerKicker = document.getElementById("footer-kicker");
const footerObserver = typeof IntersectionObserver === "function"
  ? new IntersectionObserver(([entry]) => footer.classList.toggle("in-view", entry.isIntersecting), { threshold: .2 })
  : null;

function updateFooter(active) {
  const current = workSections.findIndex((link) => link.hash === "#" + active);
  const nextWork = current < 0 ? undefined : workSections[current + 1];
  const label = nextWork?.querySelector("span");
  footerNext.href = nextWork?.hash ?? "#projects";
  footerTitle.textContent = label?.dataset[language] ?? local(["Browse work", "浏览作品"]);
  footerKicker.textContent = label ? local(["Explore next", "继续浏览"]) : local(["Portfolio", "作品集"]);
}

function setInteractionLanguage() {
  interactionFrame.title = language === "zh" ? "TouchDesigner 交互作品" : "TouchDesigner interactive works";
  if (interactionFrame.hasAttribute("src")) {
    interactionFrame.contentWindow?.postMessage({ type: "td-interaction-language", language }, interactionOrigin);
  }
}

interactionFrame.addEventListener("load", setInteractionLanguage);
window.addEventListener("message", ({ origin, source, data }) => {
  if (origin !== interactionOrigin || source !== interactionFrame.contentWindow ||
    data?.type !== "td-interaction-height" || !Number.isFinite(data.height)) return;
  interactionFrame.style.height = Math.min(16000, Math.max(450, data.height)) + "px";
});

function updateLanguage() {
  document.documentElement.lang = language === "zh" ? "zh-Hans" : "en";
  document.querySelectorAll("[data-en][data-zh]").forEach((item) => { item.textContent = item.dataset[language]; });
  document.querySelectorAll("[data-alt-en]").forEach((image) => {
    image.alt = language === "zh" ? image.dataset.altZh : image.dataset.altEn;
  });
  switcher.textContent = language === "zh" ? "EN" : "中文";
  switcher.setAttribute("aria-label", language === "zh" ? "Switch to English" : "切换到中文");
  primaryNav.setAttribute("aria-label", local(["Site navigation", "网站导航"]));
  chapterList.setAttribute("aria-label", local(["Work sections", "作品栏目"]));
  footerChapters.setAttribute("aria-label", local(["Work sections", "作品栏目"]));
  close.setAttribute("aria-label", language === "zh" ? "关闭" : "Close");
  setInteractionLanguage();
  updateFooter(document.documentElement.dataset.activeView);
}
switcher.addEventListener("click", () => {
  language = language === "en" ? "zh" : "en";
  try { localStorage.setItem("portfolio-language", language); } catch {}
  updateLanguage();
});
const views = [...document.querySelectorAll("[data-view]")];
const projectView = {
  awake: "touchdesigner", "awake-figma": "touchdesigner", sound: "sound",
  touchdesigner: "touchdesigner", "td-studies": "touchdesigner", "td-live": "td-interactions",
  "td-interactions": "td-interactions", "td-exhibition": "touchdesigner",
  installation: "installation", database: "installation", "database-training": "installation",
  weather: "installation", "weather-photos": "installation", "weather-sky": "installation", "weather-training": "installation",
  games: "games", alzheimers: "games", "game-process": "games", "game-playtest": "games", "game-research": "games",
  "silent-pool": "silent-pool", "pool-play": "silent-pool", "pool-game-gallery": "silent-pool", "pool-sounds": "silent-pool", "pool-cubase": "silent-pool", "pool-boards": "silent-pool", "pool-downloads": "silent-pool",
  collaborations: "collaborations", "across-website": "collaborations", "off-record-film": "collaborations", "across-workshop": "collaborations", "across-presentations": "collaborations", "across-references": "collaborations",
  profile: "profile", contact: "profile",
};

function contentHeading(section) {
  const headings = "h1, h2, h3, h4";
  return section?.matches(headings) ? section : section?.querySelector(headings);
}

function focusContent(section, scroll = false) {
  const heading = contentHeading(section);
  if (!heading) return;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  if (scroll) heading.scrollIntoView({ block: "start", behavior: "instant" });
  return heading;
}

document.querySelector(".skip").addEventListener("click", (event) => {
  event.preventDefault();
  const active = document.documentElement.dataset.activeView;
  const target = document.getElementById(location.hash.slice(1));
  const currentSection = target?.closest("[data-view]")?.dataset.view === active
    ? target
    : views.find((view) => view.dataset.view === active);
  focusContent(currentSection, true);
});

let selectedMedia;
const playback = {
  select(media) {
    if (selectedMedia === media) return;
    selectedMedia?.pause();
    selectedMedia = media;
  },
  canStart(media) {
    return selectedMedia === media;
  },
};

document.querySelectorAll("video, audio").forEach((media) => {
  mountSeekablePlayer(media, (button, zh, en) => {
    button.dataset.zh = zh;
    button.dataset.en = en;
    button.textContent = local([en, zh]);
  }, playback);
});

const prepareMedia = (video) => {
  video.poster = video.dataset.poster;
  delete video.dataset.poster;
};
const mediaObserver = typeof IntersectionObserver === "function"
  ? new IntersectionObserver((entries, observer) => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting) continue;
        prepareMedia(target);
        observer.unobserve(target);
      }
    }, { rootMargin: "360px" })
  : null;
document.querySelectorAll("video[data-poster]").forEach((media) => {
  if (mediaObserver) mediaObserver.observe(media);
  else prepareMedia(media);
});

function routeFor(anchor) {
  return Object.hasOwn(projectView, anchor) ? projectView[anchor] : "home";
}

function pauseMedia(container) {
  if (selectedMedia && container.contains(selectedMedia)) selectedMedia = undefined;
  container.querySelectorAll("video, audio").forEach((media) => media.pause());
}

function showView(anchor, moveFocus, smooth = false, previousPosition) {
  const active = routeFor(anchor);
  const root = document.documentElement;
  const changedView = root.dataset.activeView !== active;
  root.dataset.activeView = active;
  if (viewer.open) viewer.close();
  for (const view of views) {
    const visible = view.dataset.view === active || (active !== "home" && view.dataset.view === "inner");
    if (!visible && !view.hidden) pauseMedia(view);
    view.hidden = !visible;
  }
  if (active === "td-interactions" && !interactionFrame.hasAttribute("src")) {
    const url = new URL(interactionFrame.dataset.source, document.baseURI);
    url.searchParams.set("lang", language);
    interactionFrame.src = url.href;
  } else if (active !== "td-interactions" && interactionFrame.hasAttribute("src")) {
    interactionFrame.removeAttribute("src");
    interactionFrame.style.removeProperty("height");
  }
  if (changedView) {
    footer.classList.remove("in-view");
    footerObserver?.unobserve(footer);
    footerObserver?.observe(footer);
  }
  chapters.hidden = active === "home";
  footerChapters.hidden = active === "home";
  for (const link of footerChapterLinks) {
    if (link.hash === "#" + active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  for (const link of chapterLinks) {
    if (link.hash === "#" + active) {
      link.setAttribute("aria-current", "page");
      const box = link.getBoundingClientRect();
      const listBox = chapterList.getBoundingClientRect();
      if (box.left < listBox.left || box.right > listBox.right) {
        chapterList.scrollLeft += box.left - listBox.left - (listBox.width - box.width) / 2;
      }
    } else {
      link.removeAttribute("aria-current");
    }
  }
  portfolioMotion.setRoute(active, changedView);
  updateFooter(active);
  const currentTop = active === "td-interactions" ? "#td-interactions"
    : active === "profile" ? (anchor === "contact" ? "#contact" : "#profile")
      : active !== "home" || anchor === "projects" ? "#projects" : "";
  for (const link of topLinks) {
    if (link.hash === currentTop) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
  const target = document.getElementById(anchor);
  const routeAnchor = anchor === "projects" || (target && Object.hasOwn(projectView, anchor) && anchor !== active);
  const behavior = smooth ? "smooth" : "instant";
  if (Number.isFinite(previousPosition)) window.scrollTo({ top: previousPosition, behavior: "instant" });
  else if (routeAnchor && target) (contentHeading(target) ?? target).scrollIntoView({ block: "start", behavior });
  else window.scrollTo({ top: 0, behavior });
  displayedEntry = history.state?.portfolioEntry;
  rememberScrollPosition();
  if (moveFocus && !Number.isFinite(previousPosition)) {
    const visibleView = views.find((view) => view.dataset.view === active);
    const heading = focusContent(routeAnchor && target ? target : visibleView);
    if (smooth) markArrival(heading);
  }
}

const routeRoot = document.documentElement;
const mainContent = document.getElementById("main");
mainContent.addEventListener("play", ({ target }) => {
  if (target instanceof HTMLMediaElement && !target.paused) playback.select(target);
}, true);
const scrollPositions = new Map();
let nextEntry = Date.now();
let displayedEntry;

function historyEntry() {
  const entry = history.state?.portfolioEntry;
  if (Number.isFinite(entry)) return entry;
  const newEntry = ++nextEntry;
  history.replaceState({ ...history.state, portfolioEntry: newEntry }, "");
  return newEntry;
}

function rememberScrollPosition() {
  if (displayedEntry !== undefined && displayedEntry === history.state?.portfolioEntry) {
    scrollPositions.set(displayedEntry, window.scrollY);
  }
}

history.scrollRestoration = "manual";
historyEntry();
window.addEventListener("scroll", rememberScrollPosition, { passive: true });

mainContent.addEventListener("toggle", (event) => {
  if (event.target instanceof HTMLDetailsElement && !event.target.open) pauseMedia(event.target);
}, true);
let routeRevision = 0;
let pageFades = [];
let arrivalObserver;
let arrivalMotion;

function markArrival(heading) {
  if (!heading || typeof heading.animate !== "function") return;
  const reveal = () => {
    arrivalMotion = heading.animate([
      { opacity: .63, transform: "translateY(6px)" },
      { opacity: 1, transform: "none" },
    ], { duration: 370, easing: "ease-out" });
  };
  if (typeof IntersectionObserver !== "function") return reveal();
  arrivalObserver = new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    if (arrivalObserver === observer && !routeMotion.matches) reveal();
  }, { rootMargin: "0px 0px -12% 0px", threshold: .65 });
  arrivalObserver.observe(heading);
}

function clearPageFades() {
  pageFades.forEach((animation) => animation.cancel());
  pageFades = [];
}

function fadePage(from, to, duration, easing) {
  const entering = from < to;
  pageFades = [mainContent, footer].map((part) => part.animate(
    [
      { opacity: from, transform: entering ? "translateY(18px)" : "none" },
      { opacity: to, transform: entering ? "none" : "translateY(-10px)" },
    ], { duration, easing, fill: "both" }
  ));
  return Promise.all(pageFades.map((animation) => animation.finished));
}

async function fadeToView(anchor, revision, previousPosition) {
  try {
    await fadePage(1, .14, 180, "ease-in");
    if (revision !== routeRevision) return;
    clearPageFades();
    showView(anchor, true, false, previousPosition);
    await fadePage(.14, 1, 350, "cubic-bezier(.22,.65,.3,1)");
  } catch {
    // A later navigation can cancel either phase.
    if (revision === routeRevision) showView(anchor, true, false, previousPosition);
  } finally {
    if (revision === routeRevision) clearPageFades();
  }
}

function changeRoute(previousPosition) {
  const anchor = location.hash.slice(1);
  const revision = ++routeRevision;
  clearPageFades();
  arrivalObserver?.disconnect();
  arrivalObserver = undefined;
  arrivalMotion?.cancel();
  const sameView = routeRoot.dataset.activeView === routeFor(anchor);
  if (sameView || routeMotion.matches) {
    showView(anchor, true, sameView && !routeMotion.matches, previousPosition);
    return;
  }

  routeRoot.toggleAttribute("data-soft-route", true);
  if (typeof mainContent.animate === "function") void fadeToView(anchor, revision, previousPosition);
  else showView(anchor, true, false, previousPosition);
}

updateLanguage();
showView(location.hash.slice(1), false);

document.addEventListener("click", (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  const link = event.target.closest('a[href^="#"]');
  if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
  const anchor = link.hash.slice(1);
  if (anchor !== "main" && anchor !== "projects" && !Object.hasOwn(projectView, anchor)) return;

  // Let the current view fade before scrolling to the new section.
  event.preventDefault();
  if (location.hash !== link.hash) {
    rememberScrollPosition();
    history.pushState({ ...history.state, portfolioEntry: ++nextEntry }, "", link.hash);
  }
  changeRoute();
});
window.addEventListener("hashchange", () => changeRoute(scrollPositions.get(historyEntry())));
routeMotion.addEventListener("change", () => {
  if (!routeMotion.matches) return;
  imageMotion?.cancel();
  arrivalObserver?.disconnect();
  arrivalMotion?.cancel();
  if (pageFades.length) changeRoute(scrollPositions.get(historyEntry()));
});
