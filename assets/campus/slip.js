/* Mohammad Fazil Maniya · fee card / transfer slip upload
   Shared by the home registration form and the portal page. Self-contained: loads slip.css.
   Every .drop box gets a live preview, type and size checks, and drag-and-drop.
   XA_SLIP.send(formData, onProgress) shrinks a photo to a clear ~200 KB JPEG (so Sir's free storage
   holds thousands), then sends it to the fee-slip function, which saves the query for the right
   campus assistant and keeps the slip in a private bucket. Rejects with a reason on failure. */
(function () {
  if (window.XA_SLIP) return;
  const ENDPOINT = "https://xgrqzlfmnkdosbaahkvn.supabase.co/functions/v1/fee-slip";
  const MAX = 15 * 1024 * 1024, OK = /^(image\/|application\/pdf)/;
  const sfx = () => (window.XA && XA.sfx) || { pop() {}, error() {} };
  const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "/assets/campus/slip.css"; document.head.appendChild(css);
  const kb = n => n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB";
  const fine = matchMedia("(pointer:fine)").matches;

  function enhance(drop) {
    if (drop._slip) return; drop._slip = true;
    const file = drop.querySelector("input[type=file]"), box = drop.closest(".field");
    const err = box && box.querySelector(".err"), base = err ? err.textContent : "";
    const thumb = drop.querySelector(".drop-thumb"), name = drop.querySelector(".drop-meta b"), size = drop.querySelector(".drop-meta small");
    const empty = drop.querySelector(".drop-file");
    if (fine) { const b = drop.querySelector(".drop-empty b"); if (b) b.textContent = "Click to choose a file, or drop it here"; }
    let url = null;
    function bad(msg) { if (err) err.textContent = msg; if (box) box.classList.add("invalid"); sfx().error(); }
    function clear() { file.value = ""; drop.classList.remove("has"); empty.hidden = true; }
    function pick() {
      const f = file.files && file.files[0];
      if (url) { URL.revokeObjectURL(url); url = null; }
      drop.classList.toggle("has", !!f); empty.hidden = !f;
      if (!f) return;
      if (!OK.test(f.type)) { clear(); return bad("That file type won't work. Use a photo (JPG, PNG) or a PDF."); }
      if (f.size > (f.type === "application/pdf" ? 6 * 1024 * 1024 : MAX)) { clear(); return bad(f.type === "application/pdf" ? "That PDF is over 6 MB. Send a photo or screenshot of the slip instead." : "That photo is over 15 MB. Try a screenshot instead."); }
      if (box) box.classList.remove("invalid"); if (err) err.textContent = base;
      name.textContent = f.name; size.textContent = kb(f.size) + " · ready to send";
      if (f.type.startsWith("image/")) { url = URL.createObjectURL(f); thumb.style.backgroundImage = `url("${url}")`; thumb.textContent = ""; }
      else { thumb.style.backgroundImage = ""; thumb.textContent = "PDF"; }
      drop.classList.remove("pop"); drop.offsetWidth; drop.classList.add("pop");
      sfx().pop();
    }
    file.addEventListener("change", pick);
    ["dragenter", "dragover"].forEach(t => drop.addEventListener(t, () => drop.classList.add("over")));
    ["dragleave", "drop"].forEach(t => drop.addEventListener(t, () => drop.classList.remove("over")));
    const form = drop.closest("form"); if (form) form.addEventListener("reset", () => setTimeout(pick, 0));
  }
  document.querySelectorAll(".drop").forEach(enhance);

  /* a phone photo is 3-8 MB; 1800px JPEG keeps every word readable at a fraction of the size */
  async function shrink(f) {
    if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(f.type) || !window.createImageBitmap) return f;
    try {
      const bmp = await createImageBitmap(f), k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height); bmp.close && bmp.close();
      const out = await new Promise(r => c.toBlob(r, "image/jpeg", 0.78));
      return out && out.size < f.size ? new File([out], (f.name || "slip").replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : f;
    } catch (e) { return f; }
  }
  async function send(data, onProgress) {
    const f = data.get("proof");
    if (f && f.size) data.set("proof", await shrink(f));
    onProgress && onProgress(4);
    return new Promise((res, rej) => {
      const x = new XMLHttpRequest();
      x.open("POST", ENDPOINT); x.timeout = 90000;
      x.upload.onprogress = e => { if (e.lengthComputable && onProgress) onProgress(Math.min(92, 4 + e.loaded / e.total * 88)); };
      x.onload = () => {
        let r = null; try { r = JSON.parse(x.responseText); } catch (e) {}
        if (x.status < 300 && r && r.ok) { onProgress && onProgress(100); setTimeout(() => res(r), 200); }
        else rej(new Error((r && r.reason) || "server"));
      };
      x.onerror = x.ontimeout = () => rej(new Error("network"));
      x.send(data);
    });
  }
  const WHY = {
    too_many: "You've sent a few already. Please wait an hour, or send the slip on WhatsApp.",
    busy: "Lots of people are sending right now. Please try again in a few minutes.",
    phone: "Check the WhatsApp number, then try again.", name: "Check the student's name, then try again.",
    file_type: "That file isn't a photo or PDF. Take a photo of the slip and try again.",
    too_big: "That file is too big. Try a screenshot or a smaller photo.",
    network: "The upload didn't go through. Check your internet and try again."
  };
  const message = e => WHY[e && e.message] || "Something went wrong sending the slip. Please try again, or send it on WhatsApp.";
  const hasFile = form => { const f = form.querySelector(".drop input[type=file]"); return !!(f && f.files && f.files[0]); };
  window.XA_SLIP = { send, hasFile, enhance, message, shrink };
})();
