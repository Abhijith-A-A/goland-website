/**
 * GO.Land — Walk-In Scroll Engine
 * Follows Motionsites-AI walk-in-skill (references/scrub.md + barbershop-walk-in.md):
 *  - One normalized scroll value p in [0, 1] drives the entire walk forward & backward.
 *  - Mode A (Real Film): when GOLAND_CONFIG.settings.walkVideoUrl is set, decodes MP4
 *    frame-by-frame in a Blob worker via mp4box.js + VideoDecoder with a 36-bitmap LRU
 *    and blends floor(f) / floor(f)+1.
 *  - Mode B (Placeholder Walkthrough, default): renders a warm, atmospheric Golan lodge
 *    architectural walkthrough directly onto the canvas from the exact same p value,
 *    so zero video/image generation is required while the full walk-in feel works today.
 */

window.GOLandWalkEngine = (function () {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  let rafId = 0;
  let running = false;
  let onProgress = null;
  let canvas = null;
  let ctx = null;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let targetP = 0;
  let currentP = 0;
  let reducedMotion = false;
  let lastDrawP = -1;
  let heroTrack = null;
  let lang = "en";
  let realMode = false;
  let worker = null;
  let frames = [];
  let bitmaps = new Map();
  let lruOrder = [];
  let frameCount = 0;
  let lastFrameKey = "";

  const STOPS = {
    en: [
      { step: "01 / 04 · Outside", title: "Golan Heights, Golden Hour", sub: "Delek Mall, Katzrin — warm light spilling from the lodge doors" },
      { step: "02 / 04 · The Doors", title: "Come Over, Bring Everyone", sub: "Timber beams, basalt stone, and the sound of pins falling" },
      { step: "03 / 04 · The Main Hall", title: "Ten Lanes, VR & Laser Tag", sub: "All inside the same warm building, with the same great food" },
      { step: "04 / 04 · Inside", title: "Pull Up a Chair", sub: "Glatt kosher kitchen, bar, parties, and nights with neighbors" },
    ],
    he: [
      { step: "01 / 04 · בחוץ", title: "רמת הגולן, שעת זהב", sub: "מתחם דלק, קצרין — אור חם נשפך מדלתות הלודג׳" },
      { step: "02 / 04 · הכניסה", title: "בואו, תביאו את כולם", sub: "קורות עץ, אבן בזלת וקולות הפינים הנופלים" },
      { step: "03 / 04 · האולם המרכזי", title: "עשרה מסלולים, VR ולייזר טאג", sub: "הכל באותו מבנה חם, עם אותו אוכל מצוין" },
      { step: "04 / 04 · בפנים", title: "שבו איתנו", sub: "מטבח גלאט כשר, בר, מסיבות וערבים עם שכנים" },
    ],
  };

  function getWalkDistance() {
    if (!heroTrack) return window.innerHeight * 1.25;
    return Math.max(420, heroTrack.offsetHeight - window.innerHeight * 1.3);
  }

  function resize() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    lastDrawP = -1;
    lastFrameKey = "";
  }

  function drawPlaceholderScene(p) {
    if (!ctx || !width || !height) return;
    const W = width;
    const H = height;
    const cx = W * 0.5;
    const cy = H * 0.5;

    ctx.save();
    ctx.scale(dpr, dpr);

    // Phase progress values
    const doorOpen = easeIO(clamp((p - 0.16) / 0.28));
    const zoom = 1 + easeIO(clamp(p / 0.65)) * 1.45;
    const hallAlpha = easeIO(clamp((p - 0.28) / 0.28));
    const insideGlow = easeIO(clamp((p - 0.7) / 0.3));
    const portalAlpha = easeIO(clamp((p - 0.42) / 0.22)) * (1 - clamp((p - 0.88) / 0.12) * 0.45);
    const dir = document.documentElement.dir === "rtl" ? -1 : 1;

    // 1. Exterior Golan Sunset Sky
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#1c202c");
    sky.addColorStop(0.32, "#3a2e38");
    sky.addColorStop(0.56, "#8c5230");
    sky.addColorStop(0.72, "#d89242");
    sky.addColorStop(1, "#2a1b12");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Warm golden sun halo on the Golan horizon
    const sunGrad = ctx.createRadialGradient(cx, H * 0.62, 8, cx, H * 0.62, Math.max(W, H) * 0.48);
    sunGrad.addColorStop(0, "rgba(255, 224, 152, 0.72)");
    sunGrad.addColorStop(0.35, "rgba(232, 148, 66, 0.3)");
    sunGrad.addColorStop(1, "rgba(232, 148, 66, 0)");
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, W, H);

    // Rolling Golan Hills (parallax slightly outward as we walk in)
    const hillSpread = p * 85;
    ctx.fillStyle = "#2b2320";
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H * 0.64);
    ctx.quadraticCurveTo(W * 0.22 - hillSpread, H * 0.52, W * 0.48, H * 0.63);
    ctx.quadraticCurveTo(W * 0.78 + hillSpread, H * 0.49, W, H * 0.61);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Closer basalt ridge & olive/oak silhouettes
    ctx.fillStyle = "#1d1713";
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H * 0.72);
    ctx.quadraticCurveTo(W * 0.28 - hillSpread * 1.4, H * 0.65, W * 0.5, H * 0.73);
    ctx.quadraticCurveTo(W * 0.76 + hillSpread * 1.4, H * 0.62, W, H * 0.7);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Subtle stars in upper twilight sky
    ctx.fillStyle = "rgba(255, 241, 212, 0.55)";
    for (let i = 0; i < 24; i++) {
      const sx = ((i * 197.3) % 1) * W;
      const sy = ((i * 83.7) % 1) * (H * 0.34);
      const r = (i % 3 === 0 ? 1.6 : 1) * (1 - hallAlpha * 0.9);
      if (r > 0.1) {
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Interior Main Lodge Hall (revealed behind parting doors & zooming forward!)
    ctx.save();
    ctx.globalAlpha = Math.max(0.28, hallAlpha);
    const hallScale = 0.78 + easeIO(clamp((p - 0.18) / 0.82)) * 0.62;
    ctx.translate(cx, cy);
    ctx.scale(hallScale, hallScale);
    ctx.translate(-cx, -cy);

    // Warm dark timber ceiling & basalt wall backdrop
    const hallBg = ctx.createRadialGradient(cx, cy * 0.94, 16, cx, cy, Math.max(W, H) * 0.75);
    hallBg.addColorStop(0, `rgba(244, 191, 102, ${0.42 + insideGlow * 0.25})`);
    hallBg.addColorStop(0.32, "#56361f");
    hallBg.addColorStop(0.68, "#291b12");
    hallBg.addColorStop(1, "#16110d");
    ctx.fillStyle = hallBg;
    ctx.fillRect(-W * 0.2, -H * 0.2, W * 1.4, H * 1.4);

    // Vanishing point for bowling lanes & timber beams
    const vx = cx;
    const vy = cy - H * 0.02 + easeIO(p) * H * 0.03;

    // Perspective wooden ceiling rafters
    ctx.strokeStyle = "rgba(26, 17, 11, 0.72)";
    ctx.lineWidth = Math.max(6, W * 0.008);
    for (let i = -4; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(vx + i * W * 0.015, vy - H * 0.05);
      ctx.lineTo(vx + i * W * 0.18, -H * 0.08);
      ctx.stroke();
    }

    // Horizontal cross-beams receding with scroll depth
    const beamPhase = (p * 3.5) % 1;
    for (let i = 0; i < 6; i++) {
      const t = (i + beamPhase) / 6;
      const d = Math.pow(t, 1.85);
      const y = lerp(vy - H * 0.06, -H * 0.04, d);
      const span = lerp(W * 0.12, W * 0.95, d);
      ctx.strokeStyle = `rgba(42, 27, 16, ${0.28 + d * 0.55})`;
      ctx.lineWidth = Math.max(2, d * 18);
      ctx.beginPath();
      ctx.moveTo(vx - span, y);
      ctx.lineTo(vx + span, y);
      ctx.stroke();

      // Golden Edison pendant lights hanging from cross-beams
      const lampY = y + d * H * 0.11;
      const lampGlow = ctx.createRadialGradient(vx, lampY, 1, vx, lampY, 12 + d * 88);
      lampGlow.addColorStop(0, `rgba(255, 232, 176, ${0.35 + d * 0.55})`);
      lampGlow.addColorStop(0.45, `rgba(229, 162, 68, ${0.14 + d * 0.25})`);
      lampGlow.addColorStop(1, "rgba(229, 162, 68, 0)");
      ctx.fillStyle = lampGlow;
      ctx.beginPath();
      ctx.arc(vx, lampY, 12 + d * 88, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(20, 14, 10, ${0.3 + d * 0.5})`;
      ctx.lineWidth = Math.max(1, d * 2);
      ctx.beginPath();
      ctx.moveTo(vx, y);
      ctx.lineTo(vx, lampY);
      ctx.stroke();

      ctx.fillStyle = `rgba(255, 236, 189, ${0.5 + d * 0.5})`;
      ctx.beginPath();
      ctx.arc(vx, lampY, 2 + d * 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Perspective bowling lane floor (warm maple sheen!)
    const floorGrad = ctx.createLinearGradient(0, vy, 0, H);
    floorGrad.addColorStop(0, "#4e331f");
    floorGrad.addColorStop(0.28, "#8c5b31");
    floorGrad.addColorStop(0.68, "#6a4224");
    floorGrad.addColorStop(1, "#2a1b11");
    ctx.fillStyle = floorGrad;
    ctx.beginPath();
    ctx.moveTo(vx - W * 0.14, vy + H * 0.04);
    ctx.lineTo(vx + W * 0.14, vy + H * 0.04);
    ctx.lineTo(W * 1.15, H);
    ctx.lineTo(-W * 0.15, H);
    ctx.closePath();
    ctx.fill();

    // 10 subtle lane dividers receding cleanly to the glowing pin deck
    for (let i = -5; i <= 5; i++) {
      ctx.strokeStyle = i % 2 === 0 ? "rgba(255, 218, 150, 0.25)" : "rgba(27, 17, 10, 0.42)";
      ctx.lineWidth = i === 0 ? 1.5 : 2;
      ctx.beginPath();
      ctx.moveTo(vx + i * (W * 0.024), vy + H * 0.04);
      ctx.lineTo(vx + i * (W * 0.135), H);
      ctx.stroke();
    }

    // Distant warm pin silhouettes
    const pinY = vy + H * 0.055;
    ctx.fillStyle = "rgba(255, 245, 224, 0.72)";
    for (let k = -3; k <= 3; k++) {
      const px = vx + k * Math.max(8, W * 0.018);
      ctx.beginPath();
      ctx.ellipse(px, pinY, 2.8, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Framed Circular VR (blue) & Laser Tag (purple) accent portals inside the lodge walls
    if (portalAlpha > 0.01) {
      const portalR = Math.min(W, H) * (0.075 + clamp((p - 0.4) / 0.5) * 0.055);
      const offsetX = Math.min(W * 0.34, 300) * (1.06 - clamp((p - 0.45) / 0.5) * 0.14);
      const portalY = cy + H * 0.02;

      const drawPortal = (px, glowColor, ringColor, label) => {
        ctx.save();
        ctx.globalAlpha = portalAlpha;
        const g = ctx.createRadialGradient(px, portalY, portalR * 0.2, px, portalY, portalR * 1.9);
        g.addColorStop(0, glowColor);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, portalY, portalR * 1.9, 0, Math.PI * 2);
        ctx.fill();

        // Warm lodge wood ring framing the neon accent
        ctx.fillStyle = "#18161a";
        ctx.beginPath();
        ctx.arc(px, portalY, portalR, 0, Math.PI * 2);
        ctx.fill();

        ctx.lineWidth = Math.max(3, portalR * 0.12);
        ctx.strokeStyle = "#d9c7ab";
        ctx.stroke();

        ctx.lineWidth = 2.5;
        ctx.strokeStyle = ringColor;
        ctx.beginPath();
        ctx.arc(px, portalY, portalR * 0.84, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#f7f2e8";
        ctx.font = `700 ${Math.max(10, Math.round(portalR * 0.24))}px Rubik, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, px, portalY);
        ctx.restore();
      };

      drawPortal(cx - offsetX * dir, "rgba(56, 189, 248, 0.42)", "#38bdf8", "VR ARENA");
      drawPortal(cx + offsetX * dir, "rgba(192, 132, 252, 0.42)", "#c084fc", "LASER TAG");
    }

    // Gentle floating golden dust motes inside lodge
    for (let i = 0; i < 18; i++) {
      const mx = cx + Math.sin(i * 4.3 + p * 6) * (W * 0.36);
      const my = cy + Math.cos(i * 2.9 + p * 4) * (H * 0.28);
      ctx.fillStyle = `rgba(255, 224, 152, ${(0.18 + (i % 4) * 0.08) * hallAlpha})`;
      ctx.beginPath();
      ctx.arc(mx, my, 1.5 + (i % 3) * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // 3. Exterior Lodge Timber Facade & Parting Double Doors (fades past as we step inside)
    const facadeAlpha = 1 - easeIO(clamp((p - 0.36) / 0.24));
    if (facadeAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = facadeAlpha;
      ctx.translate(cx, cy + H * 0.06);
      ctx.scale(zoom, zoom);
      ctx.translate(-cx, -(cy + H * 0.06));

      const fw = Math.min(W * 0.82, 740);
      const fh = Math.min(H * 0.54, 420);
      const fx = cx - fw / 2;
      const fy = H * 0.78 - fh;

      // Basalt wall left & right of doorway
      const doorW = fw * 0.28;
      const doorH = fh * 0.66;
      const dx = cx - doorW / 2;
      const dy = fy + fh - doorH;

      // Pitched mountain-lodge roof gable
      ctx.fillStyle = "#1d140e";
      ctx.beginPath();
      ctx.moveTo(fx - 34, fy + 8);
      ctx.lineTo(cx, fy - fh * 0.28);
      ctx.lineTo(fx + fw + 34, fy + 8);
      ctx.closePath();
      ctx.fill();

      // Timber fascia trim glowing warm underneath
      ctx.strokeStyle = "#8c5930";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(fx - 30, fy + 8);
      ctx.lineTo(cx, fy - fh * 0.26);
      ctx.lineTo(fx + fw + 30, fy + 8);
      ctx.stroke();

      // Wall panels around doorway
      ctx.fillStyle = "#2b1f18";
      ctx.fillRect(fx, fy, dx - fx, fh);
      ctx.fillRect(dx + doorW, fy, fx + fw - (dx + doorW), fh);
      ctx.fillRect(dx, fy, doorW, dy - fy);

      // Subtle glowing lodge windows on each side
      const drawWindow = (wx, wy, ww, wh) => {
        const wg = ctx.createLinearGradient(wx, wy, wx, wy + wh);
        wg.addColorStop(0, "rgba(255, 224, 152, 0.85)");
        wg.addColorStop(1, "rgba(212, 134, 48, 0.58)");
        ctx.fillStyle = wg;
        ctx.fillRect(wx, wy, ww, wh);
        ctx.strokeStyle = "#1e140e";
        ctx.lineWidth = 4;
        ctx.strokeRect(wx, wy, ww, wh);
        ctx.beginPath();
        ctx.moveTo(wx + ww / 2, wy);
        ctx.lineTo(wx + ww / 2, wy + wh);
        ctx.stroke();
      };
      drawWindow(fx + fw * 0.08, dy + doorH * 0.16, fw * 0.18, doorH * 0.42);
      drawWindow(fx + fw * 0.74, dy + doorH * 0.16, fw * 0.18, doorH * 0.42);

      // Wooden lintel sign above doors: GO.Land
      ctx.fillStyle = "#3a2415";
      ctx.fillRect(cx - doorW * 0.85, dy - 56, doorW * 1.7, 44);
      ctx.strokeStyle = "#d4963c";
      ctx.lineWidth = 2;
      ctx.strokeRect(cx - doorW * 0.85, dy - 56, doorW * 1.7, 44);

      ctx.fillStyle = "#f9eed9";
      ctx.font = `900 ${Math.max(18, Math.round(doorW * 0.16))}px Rubik, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("GO.Land", cx, dy - 33);

      // Parting double timber doors
      const slide = doorOpen * (doorW * 0.48);
      ctx.fillStyle = "#4d2f1a";
      ctx.fillRect(dx - slide, dy, doorW / 2 - 2, doorH);
      ctx.fillRect(cx + 2 + slide, dy, doorW / 2 - 2, doorH);

      // Door glass panes letting warm amber light spill out
      ctx.fillStyle = "rgba(255, 224, 154, 0.55)";
      ctx.fillRect(dx - slide + doorW * 0.08, dy + doorH * 0.12, doorW * 0.3, doorH * 0.45);
      ctx.fillRect(cx + slide + doorW * 0.12, dy + doorH * 0.12, doorW * 0.3, doorH * 0.45);

      // Brass door handles
      ctx.fillStyle = "#ebb55e";
      ctx.beginPath();
      ctx.arc(cx - 10 - slide, dy + doorH * 0.56, 3.2, 0, Math.PI * 2);
      ctx.arc(cx + 10 + slide, dy + doorH * 0.56, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    // Subtle dark timber ground vignette at bottom
    const bottomFade = ctx.createLinearGradient(0, H * 0.72, 0, H);
    bottomFade.addColorStop(0, "rgba(18, 13, 10, 0)");
    bottomFade.addColorStop(1, "rgba(18, 13, 10, 0.85)");
    ctx.fillStyle = bottomFade;
    ctx.fillRect(0, H * 0.72, W, H * 0.28);

    ctx.restore();
  }

  // Real Video Worker Mode (used automatically when client supplies assets/walk.mp4)
  function startRealVideoWorker(videoUrl) {
    if (!("VideoDecoder" in window) || !("OffscreenCanvas" in window)) return false;
    try {
      const absUrl = new URL(videoUrl, location.href).href;
      const workerCode = `
        importScripts('https://cdn.jsdelivr.net/npm/mp4box@0.5.2/dist/mp4box.all.min.js');
        self.onmessage = async (ev) => {
          const url = ev.data.url;
          const res = await fetch(url);
          const buf = await res.arrayBuffer();
          buf.fileStart = 0;
          const mp4 = MP4Box.createFile();
          let track = null, decoder = null, idx = 0, total = 0;
          mp4.onReady = (info) => {
            track = info.videoTracks[0];
            total = track.nb_samples;
            const fps = track.nb_samples / (track.duration / track.timescale);
            self.postMessage({ meta: true, n: total, fps });
            const trak = mp4.getTrackById(track.id);
            const entry = trak.mdia.minf.stbl.stsd.entries[0];
            const box = entry.avcC || entry.hvcC;
            const stream = new DataStream(undefined, 0, DataStream.BIG_ENDIAN);
            box.write(stream);
            const desc = new Uint8Array(stream.buffer, 8);
            const oc = new OffscreenCanvas(1280, 720);
            const ocx = oc.getContext('2d');
            decoder = new VideoDecoder({
              output: async (vf) => {
                ocx.drawImage(vf, 0, 0, 1280, 720);
                vf.close();
                const i = idx++;
                const blob = await oc.convertToBlob({ type: 'image/jpeg', quality: 0.86 });
                self.postMessage({ i, blob });
              },
              error: (err) => self.postMessage({ err: String(err) }),
            });
            decoder.configure({ codec: track.codec, description: desc });
            mp4.setExtractionOptions(track.id, null, { nbSamples: 1e6 });
            mp4.start();
          };
          mp4.onSamples = (_id, _u, samples) => {
            for (const s of samples) {
              decoder.decode(new EncodedVideoChunk({
                type: s.is_sync ? 'key' : 'delta',
                timestamp: (1e6 * s.cts) / s.timescale,
                duration: (1e6 * s.duration) / s.timescale,
                data: s.data,
              }));
            }
          };
          mp4.appendBuffer(buf);
          mp4.flush();
        };
      `;
      worker = new Worker(URL.createObjectURL(new Blob([workerCode], { type: "text/javascript" })));
      worker.onmessage = (ev) => {
        const d = ev.data;
        if (d.meta) {
          frameCount = d.n;
          frames = new Array(d.n);
        } else if (typeof d.i === "number" && d.blob) {
          frames[d.i] = d.blob;
          if (d.i === 0) drawRealFrame(currentP);
        }
      };
      worker.postMessage({ url: absUrl });
      return true;
    } catch (_e) {
      return false;
    }
  }

  function requestBitmap(i) {
    if (i < 0 || i >= frameCount || !frames[i]) return null;
    if (bitmaps.has(i)) return bitmaps.get(i);
    if (!requestBitmap.pending) requestBitmap.pending = new Set();
    if (requestBitmap.pending.has(i)) return null;
    requestBitmap.pending.add(i);
    createImageBitmap(frames[i]).then((bmp) => {
      requestBitmap.pending.delete(i);
      bitmaps.set(i, bmp);
      lruOrder.push(i);
      while (lruOrder.length > 36) {
        const evict = lruOrder.shift();
        const b = bitmaps.get(evict);
        if (b && b.close) b.close();
        bitmaps.delete(evict);
      }
      lastFrameKey = "";
    }).catch(() => requestBitmap.pending.delete(i));
    return null;
  }

  function drawRealFrame(p) {
    if (!ctx || frameCount < 2) {
      drawPlaceholderScene(p);
      return;
    }
    const x = clamp(p) * (frameCount - 1);
    const i0 = Math.floor(x);
    const i1 = Math.min(frameCount - 1, i0 + 1);
    const alpha = x - i0;
    const key = `${i0}:${alpha.toFixed(2)}`;
    if (key === lastFrameKey) return;
    const b0 = requestBitmap(i0);
    const b1 = requestBitmap(i1);
    for (let k = i0 - 2; k <= i0 + 6; k++) requestBitmap(k);
    if (!b0) return;

    lastFrameKey = key;
    ctx.save();
    ctx.scale(dpr, dpr);
    const drawCover = (img) => {
      const ratio = Math.max(width / img.width, height / img.height);
      const dw = img.width * ratio;
      const dh = img.height * ratio;
      ctx.drawImage(img, (width - dw) / 2, (height - dh) / 2, dw, dh);
    };
    ctx.globalAlpha = 1;
    drawCover(b0);
    if (b1 && alpha > 0.01) {
      ctx.globalAlpha = alpha;
      drawCover(b1);
    }
    ctx.restore();
  }

  function updateTargetFromScroll() {
    if (!heroTrack) return;
    const rect = heroTrack.getBoundingClientRect();
    const walkDist = getWalkDistance();
    targetP = clamp(-rect.top / walkDist);
  }

  function tick() {
    if (!running) return;
    if (reducedMotion) {
      currentP = targetP;
    } else {
      currentP += (targetP - currentP) * 0.14;
      if (Math.abs(targetP - currentP) < 0.0005) currentP = targetP;
    }

    if (realMode) {
      drawRealFrame(currentP);
    } else if (Math.abs(currentP - lastDrawP) > 0.0003) {
      lastDrawP = currentP;
      drawPlaceholderScene(currentP);
    }

    if (typeof onProgress === "function") {
      onProgress(currentP, STOPS[lang] || STOPS.en);
    }

    rafId = requestAnimationFrame(tick);
  }

  function mount(opts) {
    unmount();
    canvas = opts.canvas;
    heroTrack = opts.heroTrack;
    onProgress = opts.onProgress;
    lang = opts.lang || "en";
    reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    ctx = canvas.getContext("2d");
    resize();

    realMode = false;
    const videoUrl = window.GOLAND_CONFIG && window.GOLAND_CONFIG.settings.walkVideoUrl;
    if (videoUrl) {
      realMode = startRealVideoWorker(videoUrl);
    }

    updateTargetFromScroll();
    currentP = targetP;
    lastDrawP = -1;
    running = true;

    window.addEventListener("scroll", updateTargetFromScroll, { passive: true });
    window.addEventListener("resize", onResize);
    tick();
  }

  function onResize() {
    resize();
    updateTargetFromScroll();
  }

  function setLang(nextLang) {
    lang = nextLang;
    lastDrawP = -1;
  }

  function unmount() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener("scroll", updateTargetFromScroll);
    window.removeEventListener("resize", onResize);
    if (worker) {
      worker.terminate();
      worker = null;
    }
    bitmaps.forEach((b) => b && b.close && b.close());
    bitmaps.clear();
    lruOrder = [];
    frames = [];
    frameCount = 0;
    canvas = null;
    ctx = null;
    heroTrack = null;
    onProgress = null;
  }

  return { mount, unmount, setLang };
})();
