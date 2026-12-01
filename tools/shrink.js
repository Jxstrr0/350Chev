/* Prairie Engine Works: the shrink step of the build (since 1.76.145.0).

   The browser does not need the comments, and they were about a fifth of what a phone downloads on its first visit. build.js still
   builds the page byte for byte from src/ and runs every check on that plain build; then, as the last step, this file takes the
   comments out of the four files a browser fetches (index.html, scenes.js, app-late.js, sim-late.js) before they are written.

   What it changes, and nothing else:
   - JavaScript (the page's inline <script> blocks and the three background files): every comment goes, except the first comment of
     each <script> block (its title, which tools look for: "Prairie Engine Works v2 — physics core"), the build's tag lines
     ("/*pew-scenes 1.76...*\/") and "//# sourceURL=". Strings, template literals and regular expressions pass through untouched,
     so a "//" inside a link or a regex stays.
   - CSS (the page's <style> blocks): comments go; strings stay.
   - HTML: left as it is.
   Every newline is kept, so line N of the shipped file is line N of the plain build. A line number in a player's error report still
   leads to the same line in src/ (build.js --check says which file).

   Plain node, no packages. Used by build.js (writing and --check) and check-savecode.js. */
"use strict";

/* words after which a "/" starts a regular expression rather than a division */
const REGEX_AFTER_WORD = new Set(["return", "typeof", "instanceof", "in", "of", "new", "delete", "void", "throw", "case", "do", "else", "yield", "await"]);
const isWord = c => /[A-Za-z0-9_$\u0080-￿]/.test(c);

/* drop the spaces and tabs at the end of what has been written so far (the gap before a comment that is being removed) */
function trimTail(out) {
  while (out.length) {
    const last = out[out.length - 1], t = last.replace(/[ \t]+$/, "");
    if (t.length) { out[out.length - 1] = t; return; }
    out.pop();
  }
}

/* JavaScript without its comments. keepFirst: keep the first comment (a script block's title). */
function shrinkJs(src, keepFirst) {
  const out = [], n = src.length;
  let i = 0, start = 0, prev = "", prevWord = "", kept = !keepFirst;
  const fail = (msg, at) => { const line = src.slice(0, at).split("\n").length; throw new Error("shrink: " + msg + " (line " + line + ": " + src.slice(at, at + 60).split("\n")[0] + ")"); };
  const tmpl = [];          /* one entry per open template literal: the brace depth its current ${ ... } started at */
  let depth = 0;            /* { } depth, to find the } that closes a ${ ... } */
  const flush = to => { if (to > start) out.push(src.slice(start, to)); };
  /* the end of a template literal's text part (starting just after ` or }), at its closing ` or at a ${ */
  const tmplText = j => {
    while (j < n) {
      const c = src[j];
      if (c === "\\") { j += 2; continue; }
      if (c === "`") return { end: j + 1, open: false };
      if (c === "$" && src[j + 1] === "{") return { end: j + 2, open: true };
      j++;
    }
    throw new Error("shrink: a template literal never closes");
  };
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === "/" && d === "/") {                                   /* line comment */
      let j = src.indexOf("\n", i); if (j < 0) j = n;
      const text = src.slice(i, j);
      if (text.startsWith("//# sourceURL=") || !kept) { kept = true; i = j; continue; }
      flush(i); trimTail(out); start = i = j; continue;
    }
    if (c === "/" && d === "*") {                                   /* block comment */
      const j = src.indexOf("*/", i + 2); if (j < 0) fail("a /* comment never closes", i);
      const text = src.slice(i, j + 2);
      if (text.startsWith("/*pew-") || !kept) { kept = true; i = j + 2; continue; }
      flush(i);
      const nl = text.replace(/[^\n]/g, "");
      if (nl) { trimTail(out); out.push(nl); }
      else if (i > 0 && j + 2 < n && isWord(src[i - 1]) && isWord(src[j + 2])) out.push(" ");   /* a/**\/b must not become ab */
      start = i = j + 2; continue;
    }
    if (c === "'" || c === '"') {                                   /* string */
      let j = i + 1;
      while (j < n && src[j] !== c) { if (src[j] === "\\") j++; else if (src[j] === "\n") fail("a string runs past the end of its line", i); j++; }
      i = j + 1; prev = "str"; prevWord = ""; continue;
    }
    if (c === "`") {                                                /* template literal */
      const t = tmplText(i + 1);
      if (t.open) { tmpl.push(depth); depth++; }
      i = t.end; prev = t.open ? "{" : "str"; prevWord = ""; continue;
    }
    if (c === "/") {                                                /* regular expression or division */
      const regex = prev === "" || (prev === "word" ? REGEX_AFTER_WORD.has(prevWord) : prev !== "str" && prev !== ")" && prev !== "]" && prev !== "}");
      if (regex) {
        let j = i + 1, cls = false;
        while (j < n) {
          const r = src[j];
          if (r === "\\") { j += 2; continue; }
          if (r === "\n") fail("a regular expression runs past the end of its line", i);
          if (cls) { if (r === "]") cls = false; }
          else if (r === "[") cls = true;
          else if (r === "/") break;
          j++;
        }
        j++; while (j < n && isWord(src[j])) j++;                   /* flags */
        i = j; prev = "str"; prevWord = ""; continue;
      }
      i++; prev = "/"; prevWord = ""; continue;
    }
    if (c === "{") { depth++; i++; prev = "{"; prevWord = ""; continue; }
    if (c === "}") {
      if (tmpl.length && tmpl[tmpl.length - 1] === depth - 1) {    /* the } closing a ${ ... }: back into the template's text */
        tmpl.pop(); depth--;
        const t = tmplText(i + 1);
        if (t.open) { tmpl.push(depth); depth++; }
        i = t.end; prev = t.open ? "{" : "str"; prevWord = ""; continue;
      }
      depth--; i++; prev = "}"; prevWord = ""; continue;
    }
    if (isWord(c)) {
      let j = i + 1; while (j < n && isWord(src[j])) j++;
      /* a number's "." and exponent are part of it (1.5e-3), so "/" after it is always a division */
      /* after a "." it is a property name (x.of / 2 divides), never a keyword */
      prevWord = prev === "." ? "" : src.slice(i, j); prev = "word"; i = j; continue;
    }
    if (c === " " || c === "\t" || c === "\n" || c === "\r") { i++; continue; }
    prev = c; prevWord = ""; i++;                                   /* any other punctuator */
  }
  flush(n);
  return out.join("");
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

/* the page: shrink each inline <script> block (keeping its title comment) and each <style> block; HTML stays as it is */
function shrinkPage(html) {
  return html.replace(/(<script(?![^>]*\ssrc=)[^>]*>)([\s\S]*?)(<\/script>)/g, (m, a, body, z) => a + shrinkJs(body, true) + z)
    .replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/g, (m, a, body, z) => a + shrinkCss(body) + z);
}

/* a whole file, by name; Buffers in and out (latin1 keeps every byte as it is) */
function shrinkFile(name, buf) {
  const s = buf.toString("latin1");
  return Buffer.from(name === "index.html" ? shrinkPage(s) : shrinkJs(s, false), "latin1");
}

module.exports = { shrinkJs, shrinkCss, shrinkPage, shrinkFile };
