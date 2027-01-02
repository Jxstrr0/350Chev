/* Prairie Engine Works: the shrink step of the build (since 1.76.145.0; squeezed since 1.76.240.0, Kelbo's yes of 2 January 2027).

   The browser needs neither the comments nor the long names. build.js still builds the page byte for byte from src/ and runs every
   check on that plain build; then, as the last step, this file squeezes the four files a browser fetches (index.html, scenes.js,
   app-late.js, sim-late.js) before they are written. The readable code is src/, and stays there.

   What it changes, and nothing else:
   - JavaScript (the page's inline <script> blocks and the three background files): comments and spare spaces go, and names that only
     exist inside one function get short ones. Names at the top level of a file, and the names of the ENGINE_SIM and ENGINE_VIS
     closures, are left alone: the background files and the other script blocks use them (the closures are safe because each holds
     an eval, which tells terser to keep its names). No code is rewritten or dropped (compress is off: it saved 0.4% more).
     Kept: the first comment of each <script> block (its title, which tools look for: "Prairie Engine Works v2 — physics core"),
     the build's tag lines ("/*pew-scenes 1.76...*\/") and "//# sourceURL=".
   - CSS (the page's <style> blocks): comments go; strings stay.
   - HTML: left as it is.

   The work is done by terser 5.51.4 (BSD licence), one file kept in tools/vendor/ so that there is still nothing to install.
   A line in a shipped file is no longer the same line in src/. To find the src/ line behind an error on the live site:
     node build.js --where index.html:1234:56      (file:line:column, as the browser's error says it)

   Used by build.js and check-savecode.js. */
"use strict";

/* terser asks for a source map library when it loads. This small stand-in just notes where each piece came from, for --where. */
let notes = null;
class Notes { addMapping(m) { if (notes && m.original) notes.push([m.generated.line, m.generated.column, m.original.line]); } setSourceContent() {} toJSON() { return {}; } toDecodedMap() { return {}; } destroy() {} }
const terser = (() => {
  const Module = require("module"), load = Module._load;
  Module._load = function (name) { return name === "@jridgewell/source-map" ? { SourceMapGenerator: Notes, SourceMapConsumer: Notes } : load.apply(this, arguments); };
  try { return require("./vendor/terser-5.51.4.js"); } finally { Module._load = load; }
})();

/* One piece of JavaScript, squeezed. It starts new lines instead of writing semicolons: the same size, and an error's line number
   still says something. map: also return [line, column, src line] for every piece. */
function squeeze(src, map) {
  const title = (/^\s*(\/\*[\s\S]*?\*\/)/.exec(src) || [])[1], url = (/^\/\/# sourceURL=.*$/m.exec(src) || [])[0];
  notes = map ? [] : null;
  let r;
  try { r = terser.minify_sync(src, { compress: false, mangle: true, toplevel: false, sourceMap: !!map, format: { comments: false, semicolons: false } }); }
  catch (e) { throw new Error("shrink: " + e.message + " (line " + e.line + ": " + (src.split("\n")[e.line - 1] || "").slice(0, 80) + ")"); }
  const code = (title ? title + "\n" : "") + r.code.replace(/\n$/, "") + "\n" + (url ? url + "\n" : "");
  const down = title ? title.split("\n").length : 0, at = notes; notes = null;
  return map ? { code, at: at.map(a => [a[0] + down, a[1], a[2]]) } : code;
}
const shrinkJs = src => squeeze(src, false);

/* drop the spaces and tabs at the end of what has been written so far (the gap before a comment that is being removed) */
function trimTail(out) {
  while (out.length) {
    const last = out[out.length - 1], t = last.replace(/[ \t]+$/, "");
    if (t.length) { out[out.length - 1] = t; return; }
    out.pop();
  }
}

/* CSS without its comments (strings kept) */
function shrinkCss(src) {
  const out = []; let i = 0, start = 0; const n = src.length;
  while (i < n) {
    const c = src[i];
    if (c === "'" || c === '"') { let j = i + 1; while (j < n && src[j] !== c) { if (src[j] === "\\") j++; j++; } i = j + 1; continue; }
    if (c === "/" && src[i + 1] === "*") {
      const j = src.indexOf("*/", i + 2); if (j < 0) throw new Error("shrink: a CSS /* comment never closes");
      if (i > start) out.push(src.slice(start, i));
      trimTail(out);
      out.push(src.slice(i, j + 2).replace(/[^\n]/g, ""));
      start = i = j + 2; continue;
    }
    i++;
  }
  if (n > start) out.push(src.slice(start));
  return out.join("");
}

/* the page: squeeze each inline <script> block and take the comments out of each <style> block; HTML stays as it is */
const SCRIPT = /(<script(?![^>]*\ssrc=)[^>]*>)([\s\S]*?)(<\/script>)/g;
function shrinkPage(html) {
  return html.replace(SCRIPT, (m, a, body, z) => a + shrinkJs(body) + z)
    .replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/g, (m, a, body, z) => a + shrinkCss(body) + z);
}

/* a whole file, by name; Buffers in and out */
function shrinkFile(name, buf) {
  const s = buf.toString("utf8");
  return Buffer.from(name === "index.html" ? shrinkPage(s) : shrinkJs(s), "utf8");
}

/* The line of the plain build behind line:column of a shipped file. Outside a script nothing moves but the scripts before it. */
const breaks = s => s.split("\n").length - 1;
function plainLine(name, buf, line, col) {
  const s = buf.toString("utf8");
  const find = (body, ln) => { let hit = 1; for (const a of squeeze(body, true).at) { if (a[0] > ln || (a[0] === ln && a[1] > col - 1)) break; hit = a[2]; } return hit; };
  if (name !== "index.html") return find(s, line);
  let m, plain = 0, ship = 0, last = 0; SCRIPT.lastIndex = 0;   /* line breaks so far, in each */
  while ((m = SCRIPT.exec(s))) {
    const gap = breaks(s.slice(last, m.index)); plain += gap; ship += gap; last = m.index + m[0].length;
    if (line <= ship) break;
    const n = breaks(shrinkJs(m[2]));
    if (line <= ship + 1 + n) return plain + find(m[2], line - ship);
    plain += breaks(m[2]); ship += n;
  }
  return line - ship + plain;
}

module.exports = { shrinkJs, shrinkCss, shrinkPage, shrinkFile, plainLine };
