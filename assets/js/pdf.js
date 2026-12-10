/*
 * Mini generatore di PDF, senza librerie esterne (usato per piano e diploma).
 * Usa i font standard Helvetica / Helvetica-Bold con codifica WinAnsi:
 * lettere accentate ed € funzionano, le emoji vengono tolte.
 *
 * const doc = MiniPDF(842, 595);   // A4 orizzontale, in punti
 * doc.rect(x, y, w, h, { fill: '#6c4dff', stroke: '#000', width: 2 });
 * doc.text('Ciao', x, y, { size: 20, bold: true, color: '#222', align: 'center' });
 * doc.download('file.pdf');
 * (origine in alto a sinistra, y verso il basso)
 */
(function () {
  const W_REG = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
  const W_BOLD = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
  const SPECIAL = { '€': 0x80, '‚': 0x82, '„': 0x84, '…': 0x85, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97 };
  const BASE = 'AAAAAAACEEEEIIIIDNOOOOOxOUUUUYTsaaaaaaaceeeeiiiidnooooo/ouuuuyty';

  // testo → byte WinAnsi (stringa "binaria"), senza emoji
  function encode(str) {
    let out = '';
    for (const ch of String(str)) {
      const c = ch.codePointAt(0);
      if (SPECIAL[ch]) out += String.fromCharCode(SPECIAL[ch]);
      else if (c >= 32 && c < 127) out += ch;
      else if (c >= 160 && c < 256) out += ch;
    }
    return out.replace(/\s+/g, ' ').trim();
  }
  function charWidth(code, bold) {
    const t = bold ? W_BOLD : W_REG;
    if (code >= 32 && code < 127) return t[code - 32];
    if (code >= 192 && code < 256) { const b = BASE[code - 192].charCodeAt(0); return t[b - 32]; }
    return 556;
  }
  function width(enc, size, bold) {
    let w = 0;
    for (let i = 0; i < enc.length; i++) w += charWidth(enc.charCodeAt(i), bold);
    return w * size / 1000;
  }
  const esc = s => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  function rgb(hex) {
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map(x => x + x).join('') : h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => (v / 255).toFixed(3)).join(' ');
  }
  const f = n => (Math.round(n * 100) / 100).toString();

  window.MiniPDF = function (pageW, pageH) {
    const ops = [];
    const Y = y => pageH - y;
    const doc = {
      width: pageW, height: pageH,
      rect(x, y, w, h, o = {}) {
        ops.push('q');
        if (o.fill) ops.push(`${rgb(o.fill)} rg`);
        if (o.stroke) ops.push(`${rgb(o.stroke)} RG ${f(o.width || 1)} w`);
        ops.push(`${f(x)} ${f(Y(y + h))} ${f(w)} ${f(h)} re ${o.fill && o.stroke ? 'B' : o.fill ? 'f' : 'S'}`);
        ops.push('Q');
        return doc;
      },
      line(x1, y1, x2, y2, o = {}) {
        ops.push(`q ${rgb(o.color || '#000')} RG ${f(o.width || 1)} w ${f(x1)} ${f(Y(y1))} m ${f(x2)} ${f(Y(y2))} l S Q`);
        return doc;
      },
      circle(cx, cy, r, o = {}) {
        const k = 0.5523 * r, y = Y(cy);
        ops.push('q');
        if (o.fill) ops.push(`${rgb(o.fill)} rg`);
        if (o.stroke) ops.push(`${rgb(o.stroke)} RG ${f(o.width || 1)} w`);
        ops.push(`${f(cx + r)} ${f(y)} m ${f(cx + r)} ${f(y + k)} ${f(cx + k)} ${f(y + r)} ${f(cx)} ${f(y + r)} c`
          + ` ${f(cx - k)} ${f(y + r)} ${f(cx - r)} ${f(y + k)} ${f(cx - r)} ${f(y)} c`
          + ` ${f(cx - r)} ${f(y - k)} ${f(cx - k)} ${f(y - r)} ${f(cx)} ${f(y - r)} c`
          + ` ${f(cx + k)} ${f(y - r)} ${f(cx + r)} ${f(y - k)} ${f(cx + r)} ${f(y)} c ${o.fill && o.stroke ? 'B' : o.fill ? 'f' : 'S'}`);
        ops.push('Q');
        return doc;
      },
      textWidth(str, size, bold) { return width(encode(str), size, bold); },
      text(str, x, y, o = {}) {
        const size = o.size || 12, enc = encode(str);
        const w = width(enc, size, o.bold);
        const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
        ops.push(`BT /${o.bold ? 'F2' : 'F1'} ${f(size)} Tf ${rgb(o.color || '#1d1a3a')} rg ${f(x0)} ${f(Y(y))} Td (${esc(enc)}) Tj ET`);
        return doc;
      },
      // testo a capo automatico; ritorna la y dopo l'ultima riga
      paragraph(str, x, y, maxW, o = {}) {
        const size = o.size || 12, lh = o.lineHeight || size * 1.35;
        const words = encode(str).split(' ');
        let lineTxt = '';
        const lines = [];
        words.forEach(wd => {
          const t = lineTxt ? lineTxt + ' ' + wd : wd;
          if (width(t, size, o.bold) > maxW && lineTxt) { lines.push(lineTxt); lineTxt = wd; } else lineTxt = t;
        });
        if (lineTxt) lines.push(lineTxt);
        lines.forEach((ln, i) => {
          const w = width(ln, size, o.bold);
          const x0 = o.align === 'center' ? x + (maxW - w) / 2 : x;
          ops.push(`BT /${o.bold ? 'F2' : 'F1'} ${f(size)} Tf ${rgb(o.color || '#1d1a3a')} rg ${f(x0)} ${f(Y(y + i * lh))} Td (${esc(ln)}) Tj ET`);
        });
        return y + lines.length * lh;
      },
      bytes() {
        const content = ops.join('\n');
        const objs = [
          '<< /Type /Catalog /Pages 2 0 R >>',
          '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
          `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 4 0 R >>`,
          `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
          '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
          '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
        ];
        let out = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n';
        const offs = [];
        objs.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
        const xref = out.length;
        out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
        out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
        const bytes = new Uint8Array(out.length);
        for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 255;
        return bytes;
      },
      download(name) {
        const url = URL.createObjectURL(new Blob([doc.bytes()], { type: 'application/pdf' }));
        const a = document.createElement('a');
        a.href = url; a.download = name;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
      },
    };
    return doc;
  };
})();
