import { onlineImage, workerAddress } from "./online.mjs";
import { zipSync } from "./vendor/fflate.mjs";
const $ = (id) => document.getElementById(id);
const strings = {
  ur: {
    testTitle: "فون پر تصویر بنانے کی آزمائش",
    details:
      "SD-Turbo · 512 × 512 پکسل۔ پہلی بار ماڈل کے لیے تقریباً 1.74 GB ڈاؤنلوڈ اور اضافی خالی میموری درکار ہے۔ پرامپٹ آپ کے فون پر رہتا ہے۔",
    check: "فون چیک کریں",
    promptLabel: "ہر سین کا پرامپٹ الگ سطر میں لکھیں",
    add: "سین شامل کریں",
    run: "زیرِ انتظار سین بنائیں",
    failed: "ناکام سین دوبارہ بنائیں",
    pause: "موجودہ سین کے بعد روکیں",
    zip: "مکمل تصاویر کی ZIP",
    one: "تصویر بنائیں",
    again: "دوبارہ بنائیں",
    save: "PNG محفوظ کریں",
    choose: "نئی تصویر رکھیں",
    discard: "پہلی تصویر رکھیں",
    pending: "زیرِ انتظار",
    done: "مکمل",
    error: "ناکام",
    working: "جاری ہے",
    download: "ماڈل ڈاؤنلوڈ",
    infer: "ماڈل چل رہا ہے",
    ready: "WebGPU دستیاب ہے۔ مکمل مطابقت پہلی تصویر بننے پر معلوم ہوگی۔",
    WEBGPU:
      "اس براؤزر میں WebGPU دستیاب نہیں۔ HTTPS پر تازہ Chrome میں کھولیں۔",
    STORAGE: "مقامی اسٹوریج دستیاب نہیں۔",
    ok: "پہلی بار تقریباً 1.74 GB ماڈل ڈاؤنلوڈ ہوگا۔ کیا جنریشن شروع کریں؟",
    empty: "پہلے پرامپٹ درج کریں۔",
    sec: "سیکنڈ",
    first: "بلک جنریشن سے پہلے ایک سین پر «تصویر بنائیں» دبائیں۔",
    err: "عمل مکمل نہیں ہوا",
    candidate: "نیا نتیجہ",
    old: "محفوظ نتیجہ",
    none: "اس قطار کے لیے کوئی سین موجود نہیں۔",
    storage: "پروجیکٹ محفوظ نہیں ہوا۔ دستیاب اسٹوریج چیک کریں۔",
    partial: "کچھ سین ابھی نامکمل ہیں۔ دستیاب تصاویر کی ZIP بنائیں؟",
  },
  en: {
    testTitle: "On-device image test",
    details:
      "SD-Turbo · 512 × 512 pixels. The first model download is about 1.74 GB and requires additional working memory. Prompts stay on your device.",
    check: "Check device",
    promptLabel: "Enter one scene prompt per line",
    add: "Add scenes",
    run: "Generate pending",
    failed: "Retry failed",
    pause: "Stop after this scene",
    zip: "Export completed ZIP",
    one: "Generate image",
    again: "Regenerate",
    save: "Save PNG",
    choose: "Keep new image",
    discard: "Keep original",
    pending: "Pending",
    done: "Complete",
    error: "Failed",
    working: "Running",
    download: "Downloading model",
    infer: "Running model",
    ready:
      "WebGPU is available. Generate one image to test full compatibility.",
    WEBGPU:
      "WebGPU is unavailable. Open the HTTPS site in an updated Chrome browser.",
    STORAGE: "Local storage is unavailable.",
    ok: "First use downloads about 1.74 GB of model files. Start generation?",
    empty: "Enter a prompt first.",
    sec: "seconds",
    first: "Generate one scene individually before starting a batch.",
    err: "Operation failed",
    candidate: "New result",
    old: "Saved result",
    none: "No matching scenes.",
    storage: "Project could not be saved. Check available storage.",
    partial: "Some scenes are incomplete. Export available images?",
  },
};
Object.assign(strings.ur, {
  modeLabel: "جنریشن کا طریقہ",
  onlineOption: "آن لائن",
  localOption: "فون پر",
  cloudNote:
    "آن لائن موڈ میں پرامپٹ Cloudflare کو بھیجا جاتا ہے۔ فون پر ماڈل ڈاؤنلوڈ نہیں ہوتا۔",
  addressLabel: "اپنے Cloudflare Worker کا لنک",
  passLabel: "ایپ کا ذاتی پاس ورڈ",
  sending: "سرور تصویر بنا رہا ہے",
  ENDPOINT: "اپنے Worker کا HTTPS workers.dev لنک درج کریں۔",
  PASSWORD: "Worker کے لیے مقرر کردہ ایپ پاس ورڈ درج کریں۔",
  PROMPT: "پرامپٹ 1 سے 2048 حروف تک رکھیں۔",
  SETUP: "Worker میں AI binding اور APP_PASSWORD سیٹ کریں۔",
  LIMIT: "سرور کی حد یا گنجائش پوری ہوگئی۔ بعد میں دوبارہ کوشش کریں۔",
  SERVICE: "آن لائن سروس نے تصویر فراہم نہیں کی۔ Worker کے لاگز چیک کریں۔",
  NETWORK:
    "Worker سے رابطہ نہیں ہوا۔ لنک، انٹرنیٹ اور اجازت یافتہ ویب سائٹ چیک کریں۔",
});
Object.assign(strings.en, {
  modeLabel: "Generation mode",
  onlineOption: "Online",
  localOption: "On device",
  cloudNote:
    "Online mode sends your prompt to Cloudflare. No model download on your phone.",
  addressLabel: "Your Cloudflare Worker URL",
  passLabel: "Private app password",
  sending: "Generating on the server",
  ENDPOINT: "Enter your HTTPS workers.dev URL.",
  PASSWORD: "Enter the app password configured on the Worker.",
  PROMPT: "Use a prompt between 1 and 2048 characters.",
  SETUP: "Configure AI binding and APP_PASSWORD on your Worker.",
  LIMIT: "Server quota or capacity reached. Retry later.",
  SERVICE: "The online service did not return an image. Check Worker logs.",
  NETWORK:
    "Cannot reach the Worker. Check the URL, connection and allowed site.",
});
Object.assign(strings.ur, {
  ratioLabel: "تصویر کا تناسب",
  qualityLabel: "ریزولوشن",
  standard: "معیاری",
  high: "زیادہ تفصیل",
  noTextLabel: "تصویر میں تحریر اور نقشے کے لیبل سے گریز",
  UPDATE_WORKER: "Cloudflare میں v0.3 کا worker.mjs لگائیں۔",
  WRONG_RATIO: "سرور سے مختلف تناسب کی تصویر ملی۔ دوبارہ کوشش کریں۔",
});
Object.assign(strings.en, {
  ratioLabel: "Aspect ratio",
  qualityLabel: "Resolution",
  standard: "Standard",
  high: "Higher detail",
  noTextLabel: "Ask for no lettering or map labels",
  UPDATE_WORKER: "Deploy the v0.3 worker.mjs to Cloudflare.",
  WRONG_RATIO: "The server returned a different aspect ratio. Retry.",
});
Object.assign(strings.ur, {
  deleteScene: "سین حذف کریں",
  confirmDelete: "اس سین کا پرامپٹ اور اس کی تمام تصاویر حذف کریں؟",
  atlasLabel: "قدیم نقشے کا انداز",
  atlasHint:
    "صرف منظر لکھیں۔ نام تصویر بننے کے بعد خود لگائیں۔ جغرافیہ ضرور جانچیں۔",
  clarityLabel: "باریک لکیریں واضح کریں",
  labelTitle: "نام لکھیں",
  placeHint:
    "نام لکھ کر تصویر پر جگہ چھوئیں۔ موجودہ نام کو چھو کر بدلیں یا نئی جگہ منتخب کریں۔",
  labels: "تصویر پر نام لگائیں",
  apply: "محفوظ کریں",
  cancel: "منسوخ",
  newLabel: "اگلا نام",
  removeLabel: "منتخب نام ہٹائیں",
  placeFirst: "پہلے تصویر پر جگہ منتخب کریں۔",
  promptLong: "نقشے کی ہدایت کے لیے پرامپٹ مختصر کریں۔",
  saved: "محفوظ ہوگیا",
});
Object.assign(strings.en, {
  deleteScene: "Delete scene",
  confirmDelete: "Delete this prompt and all images in this scene?",
  atlasLabel: "Antique atlas style",
  atlasHint:
    "Describe the scene only. Add labels after generation. Verify the geography.",
  clarityLabel: "Sharpen fine lines",
  labelTitle: "Label text",
  placeHint:
    "Enter text and tap the image to place it. Tap an existing label to edit or reposition it.",
  labels: "Edit labels",
  apply: "Save",
  cancel: "Cancel",
  newLabel: "Next label",
  removeLabel: "Remove selected label",
  placeFirst: "Tap the image to place the label first.",
  promptLong: "Shorten the prompt to leave room for atlas instructions.",
  saved: "Saved",
});
for (const key of ["atlas", "clarity"]) {
  $(key).checked =
    (localStorage.getItem("bis-" + key) ?? String(key === "clarity")) ===
    "true";
  $(key).onchange = () => {
    localStorage.setItem("bis-" + key, String($(key).checked));
    syncAtlas();
  };
}
function syncAtlas() {
  $("atlasHint").hidden = !$("atlas").checked;
  $("noText").disabled = busy || $("atlas").checked;
  $("noText").checked =
    $("atlas").checked || localStorage.getItem("bis-noText") === "true";
}
for (const [key, fallback] of [
  ["ratio", "16:9"],
  ["quality", "high"],
]) {
  const select = $(key);
  select.value = localStorage.getItem("bis-" + key) || fallback;
  if (!select.value) select.value = fallback;
  select.onchange = () => localStorage.setItem("bis-" + key, select.value);
}
$("noText").checked = localStorage.getItem("bis-noText") === "true";
$("noText").onchange = () =>
  localStorage.setItem("bis-noText", String($("noText").checked));
$("mode").value =
  localStorage.getItem("bis-mode") === "local" ? "local" : "online";
$("endpoint").value = localStorage.getItem("bis-endpoint") || "";
$("endpoint").onchange = () =>
  localStorage.setItem("bis-endpoint", $("endpoint").value.trim());
const online = () => $("mode").value === "online";
let lang = localStorage.getItem("bis-lang") || "ur",
  scenes = [],
  busy = false,
  stop = false,
  consent = false,
  urls = [],
  progress = "",
  detail = "";
const t = (k) => (strings[lang] || strings.ur)[k] || k;
const filename = (s) => "Scene_" + String(s.id).padStart(3, "0");
const open = indexedDB.open("bulk-image-studio-v1", 1);
open.onupgradeneeded = () =>
  open.result.createObjectStore("scenes", { keyPath: "id" });
const db = await new Promise((ok, no) => {
  open.onsuccess = () => ok(open.result);
  open.onerror = () => no(open.error);
});
const all = db.transaction("scenes").objectStore("scenes").getAll();
scenes = await new Promise((ok, no) => {
  all.onsuccess = () => ok(all.result);
  all.onerror = () => no(all.error);
});
const save = (s) =>
  new Promise((ok, no) => {
    const tx = db.transaction("scenes", "readwrite");
    tx.objectStore("scenes").put(s);
    tx.oncomplete = ok;
    tx.onabort = () => no(tx.error);
  });
for (const s of scenes)
  if (s.state === "working") {
    s.state = "error";
    await save(s);
  }
function notify(k = "", d = "") {
  progress = k;
  detail = d;
  $("notice").textContent = [t(k), d].filter(Boolean).join(" · ");
}
function link(blob, name) {
  const a = document.createElement("a");
  const url = URL.createObjectURL(blob);
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function element(tag, text) {
  const e = document.createElement(tag);
  e.textContent = text;
  return e;
}
function draw() {
  for (const id of [
    "modeLabel",
    "onlineOption",
    "localOption",
    "cloudNote",
    "addressLabel",
    "passLabel",
    "ratioLabel",
    "qualityLabel",
    "standard",
    "high",
    "noTextLabel",
    "atlasLabel",
    "atlasHint",
    "clarityLabel",
    "labelTitle",
    "placeHint",
    "apply",
    "cancel",
    "newLabel",
    "removeLabel",
  ])
    $(id).textContent = t(id);
  $("onlineSettings").hidden = !online();
  $("localSettings").hidden = online();
  for (const id of [
    "mode",
    "endpoint",
    "password",
    "ratio",
    "quality",
    "noText",
    "atlas",
    "clarity",
  ])
    $(id).disabled = busy;
  syncAtlas();
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ur" ? "rtl" : "ltr";
  $("lang").value = lang;
  for (const id of [
    "testTitle",
    "details",
    "check",
    "promptLabel",
    "add",
    "run",
    "failed",
    "pause",
    "zip",
  ])
    $(id).textContent = t(id);
  $("add").disabled =
    $("run").disabled =
    $("failed").disabled =
    $("zip").disabled =
      busy;
  $("pause").disabled = !busy || stop;
  $("device").textContent = t($("device").dataset.key || "");
  notify(progress, detail);
  urls.forEach(URL.revokeObjectURL);
  urls = [];
  $("list").replaceChildren();
  for (const s of scenes) {
    const card = element("article", "");
    card.append(element("h2", filename(s) + " · " + t(s.state)));
    const edit = document.createElement("textarea");
    edit.dir = "auto";
    edit.value = s.prompt;
    edit.disabled = busy;
    edit.setAttribute("aria-label", filename(s));
    edit.oninput = () => {
      s.prompt = edit.value;
      save(s).catch(() => notify("storage"));
    };
    card.append(edit);
    function button(k, fn) {
      const b = element("button", t(k));
      b.disabled = busy;
      b.onclick = fn;
      card.append(b);
    }
    function preview(blob, label) {
      const img = document.createElement("img");
      img.alt = t(label);
      img.src = URL.createObjectURL(blob);
      urls.push(img.src);
      card.append(img);
    }
    if (s.image) {
      preview(s.image, "old");
      button("save", () => link(s.image, filename(s) + ".png"));
    }
    if (s.candidate) {
      preview(s.candidate, "candidate");
      for (const k of ["choose", "discard"])
        button(k, async () => {
          if (k === "choose") {
            s.image = s.candidate;
            delete s.unlabeled;
            delete s.labels;
          }
          s.candidate = null;
          await save(s);
          draw();
        });
    } else
      button(s.image || s.state === "error" ? "again" : "one", () =>
        start([s]),
      );
    if (s.image && !s.candidate) button("labels", () => editLabels(s));
    button("deleteScene", () => deleteScene(s));
    card.lastElementChild.className = "danger";
    if (s.seconds != null)
      card.append(element("small", s.seconds + " " + t("sec")));
    if (s.reason) card.append(element("small", t(s.reason)));
    $("list").append(card);
  }
}
async function deleteScene(scene) {
  if (busy || !confirm(filename(scene) + " — " + t("confirmDelete"))) return;
  busy = true;
  draw();
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction("scenes", "readwrite");
      tx.oncomplete = resolve;
      tx.onabort = () => reject(tx.error);
      tx.objectStore("scenes").delete(scene.id);
    });
    scenes = scenes.filter((item) => item.id !== scene.id);
    notify();
  } catch {
    notify("storage");
  } finally {
    busy = false;
    draw();
  }
}

function asPng(canvas) {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(Error("PNG"))),
      "image/png",
    ),
  );
}

async function generateOnline(prompt) {
  if ($("atlas").checked) {
    prompt =
      "Unlettered historical atlas plate, overhead regional view. " +
      prompt +
      " Draw a coherent, uncluttered composition in fine dark sepia pen on warm ivory rag paper, naturally weathered edges, engraved mountain hachures, stippled shorelines, parallel wave marks and transparent pale ochre washes. Keep generous open space. Omit all typography, panels, lettering, people, portraits and extra routes.";
    if (prompt.length > 2048) throw Error("promptLong");
  }
  const file = await onlineImage(
    $("endpoint").value,
    $("password").value,
    prompt,
    {
      ratio: $("ratio").value,
      quality: $("quality").value,
      noText: $("noText").checked,
    },
  );
  if (!$("clarity").checked) return file;
  const source = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = source.width;
  canvas.height = source.height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(source, 0, 0);
  source.close();
  const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = frame.data;
  const original = data.slice();
  const stride = canvas.width * 4;
  // Limit edge contrast to avoid halos on ink strokes and noise on paper.
  for (let y = 1; y < canvas.height - 1; y++) {
    for (let x = 1; x < canvas.width - 1; x++) {
      const pixel = y * stride + x * 4;
      for (let i = pixel; i < pixel + 3; i++) {
        const average =
          (original[i - stride] +
            original[i + stride] +
            original[i - 4] +
            original[i + 4]) /
          4;
        const edge = original[i] - average;
        if (Math.abs(edge) > 3)
          data[i] += Math.max(-12, Math.min(12, edge * 0.45));
      }
    }
  }
  ctx.putImageData(frame, 0, 0);
  return asPng(canvas);
}

async function editLabels(scene) {
  const dialog = $("editor"),
    canvas = $("map"),
    field = $("caption");
  const base = scene.unlabeled || scene.image;
  const labels = structuredClone(scene.labels || []);
  let selected = -1,
    bounds = [],
    saving = false;
  const image = new Image();
  image.src = URL.createObjectURL(base);
  try {
    await image.decode();
  } catch {
    notify("err");
    return;
  } finally {
    URL.revokeObjectURL(image.src);
  }
  if (busy || !scenes.includes(scene) || dialog.open) return;
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const ctx = canvas.getContext("2d");
  const fontSize = Math.round(Math.min(canvas.width, canvas.height) * 0.039);
  function paint() {
    ctx.drawImage(image, 0, 0);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold " + fontSize + "px Georgia, serif";
    bounds = labels.map(({ text, x, y }) => {
      const w = Math.min(
        canvas.width * 0.94,
        ctx.measureText(text).width + fontSize,
      );
      const h = fontSize * 1.55;
      const cx = Math.min(canvas.width - w / 2 - 3, Math.max(w / 2 + 3, x));
      const cy = Math.min(canvas.height - h / 2 - 3, Math.max(h / 2 + 3, y));
      ctx.fillStyle = "#fff3d9";
      ctx.strokeStyle = "#473123";
      ctx.lineWidth = Math.max(1, fontSize * 0.055);
      ctx.fillRect(cx - w / 2, cy - h / 2, w, h);
      ctx.strokeRect(cx - w / 2, cy - h / 2, w, h);
      ctx.fillStyle = "#382416";
      ctx.fillText(text, cx, cy + fontSize * 0.06, w - fontSize * 0.55);
      return { cx, cy, w, h };
    });
    $("removeLabel").disabled = selected < 0 || saving;
  }
  function reset() {
    selected = -1;
    field.value = "";
    paint();
  }
  field.oninput = () => {
    if (selected >= 0) {
      labels[selected].text = field.value;
      paint();
    }
  };
  canvas.onclick = (event) => {
    if (saving) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) * canvas.width) / rect.width;
    const y = ((event.clientY - rect.top) * canvas.height) / rect.height;
    const hit = bounds.findIndex(
      (b) => Math.abs(b.cx - x) <= b.w / 2 && Math.abs(b.cy - y) <= b.h / 2,
    );
    if (hit >= 0) {
      selected = hit;
      field.value = labels[hit].text;
    } else if (field.value.trim()) {
      if (selected < 0) selected = labels.length;
      labels[selected] = { text: field.value.trim(), x, y };
    } else field.focus();
    paint();
  };
  $("newLabel").onclick = () => {
    if (selected < 0 && field.value.trim()) return alert(t("placeFirst"));
    reset();
    field.focus();
  };
  $("removeLabel").onclick = () => {
    if (selected >= 0) labels.splice(selected, 1);
    reset();
  };
  $("cancel").onclick = () => dialog.close();
  dialog.oncancel = (e) => {
    if (saving) e.preventDefault();
  };
  $("apply").onclick = async () => {
    if (selected < 0 && field.value.trim()) return alert(t("placeFirst"));
    if (labels.some((l) => !l.text.trim())) return field.focus();
    saving = true;
    const controls = dialog.querySelectorAll("button,input");
    controls.forEach((control) => (control.disabled = true));
    try {
      const update = {
        ...scene,
        labels,
        unlabeled: labels.length ? base : null,
        image: labels.length ? await asPng(canvas) : base,
      };
      await save(update);
      Object.assign(scene, update);
      dialog.close();
      notify("saved");
      draw();
    } catch {
      alert(t("storage"));
    } finally {
      saving = false;
      controls.forEach((control) => (control.disabled = false));
    }
  };
  dialog.onclose = () => {
    canvas.width = canvas.height = 1;
    image.src = "";
  };
  reset();
  dialog.showModal();
}

async function probe() {
  try {
    await (await import("./engine.mjs")).deviceCheck();
    $("device").dataset.key = "ready";
  } catch (e) {
    $("device").dataset.key = e.message;
  }
  draw();
}
async function start(items) {
  if (busy) return;
  if (!items.length) return notify("none");
  if (items.some((s) => !s.prompt.trim())) return notify("empty");
  if (!online() && items.length > 1 && !scenes.some((s) => s.image))
    return notify("first");
  busy = true;
  stop = false;
  draw();
  try {
    if (online()) {
      workerAddress($("endpoint").value);
      if (!$("password").value) throw Error("PASSWORD");
    } else {
      await (await import("./engine.mjs")).deviceCheck();
      if (!consent && !confirm(t("ok"))) return;
      consent = true;
    }
    for (const s of items) {
      if (stop) break;
      s.state = "working";
      s.reason = "";
      await save(s);
      draw();
      const begin = performance.now();
      try {
        if (online()) notify("sending", filename(s));
        const result = online()
          ? await generateOnline(s.prompt.trim())
          : await (
              await import("./engine.mjs")
            ).generate(s.prompt.trim(), notify);
        if (s.image) s.candidate = result;
        else s.image = result;
        s.state = "done";
        s.seconds = Math.round((performance.now() - begin) / 1000);
        notify("done", filename(s));
      } catch (e) {
        s.state = "error";
        s.reason = e.message;
        notify("err", t(e.message));
        stop = true;
      }
      await save(s);
      draw();
    }
  } catch (e) {
    notify("err", t(e.message));
  } finally {
    busy = false;
    draw();
  }
}
$("lang").onchange = (e) => {
  lang = e.target.value;
  localStorage.setItem("bis-lang", lang);
  draw();
};
$("add").onclick = async () => {
  const lines = $("entry")
    .value.split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean);
  if (!lines.length) return notify("empty");
  busy = true;
  draw();
  try {
    for (const prompt of lines) {
      const s = { id: (scenes.at(-1)?.id || 0) + 1, prompt, state: "pending" };
      await save(s);
      scenes.push(s);
    }
    $("entry").value = "";
    notify();
  } catch {
    notify("storage");
  } finally {
    busy = false;
    draw();
  }
};
$("check").onclick = probe;
$("run").onclick = () => start(scenes.filter((s) => s.state === "pending"));
$("failed").onclick = () => start(scenes.filter((s) => s.state === "error"));
$("pause").onclick = () => {
  stop = true;
  draw();
};
$("zip").onclick = async () => {
  const done = scenes.filter((s) => s.image);
  if (!done.length) return notify("none");
  if (done.length < scenes.length && !confirm(t("partial"))) return;
  const files = {};
  for (const s of done)
    files[filename(s) + ".png"] = new Uint8Array(await s.image.arrayBuffer());
  link(
    new Blob([zipSync(files, { level: 0 })], { type: "application/zip" }),
    "Scenes.zip",
  );
};
$("mode").onchange = () => {
  localStorage.setItem("bis-mode", $("mode").value);
  notify();
  draw();
  if (!online()) probe();
};
draw();
if (!online()) probe();
