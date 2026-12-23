



const OPT = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' };
self.onmessage = async (ev) => {
  const { id, parts, strip } = ev.data;
  try {
    const out = [], tr = [];
    for (const p of parts) {
      const im = await createImageBitmap(new Blob([p.buf], { type: p.type || 'image/webp' }), OPT);
      const w = p.w || im.width, h = p.h || im.height, ps = [];
      if (h <= strip) ps.push(im);
      else {
        const q = []; for (let y = 0; y < h; y += strip) q.push(createImageBitmap(im, 0, y, w, Math.min(strip, h - y), OPT));
        ps.push(...await Promise.all(q)); if (im.close) im.close();
      }
      out.push(ps); for (const b of ps) tr.push(b);
    }
    self.postMessage({ id, out }, tr);
  } catch (e) { self.postMessage({ id, err: String((e && e.message) || e) }); }
};
