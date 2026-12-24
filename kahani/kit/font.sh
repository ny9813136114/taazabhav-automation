#!/usr/bin/env bash
# bash kahani/kit/font.sh <fontsource name, e.g. khand> <CSS name> <film dir> <weight> [weight]
# Free (OFL) Hindi + Latin font files and stage.html for a new film.
set -eu
name="$1"; css="$2"; film="$3"; shift 3
mkdir -p "$film"; t="$(mktemp -d)"
(cd "$t" && npm pack --silent "@fontsource/$name" >/dev/null && tar -xzf ./*.tgz)
{
  echo '<!DOCTYPE html><meta charset="utf-8"><style>'
  for w in "$@"; do for s in latin devanagari; do
    f="$name-$s-$w-normal.woff2"; cp "$t/package/files/$f" "$film/"
    r='U+0000-08FF,U+2000-20B8,U+20BA-22FF'; [ "$s" = devanagari ] && r='U+0900-097F,U+200C-200D,U+20B9,U+25CC'
    echo "@font-face{font-family:'$css';font-weight:$w;src:url($f);unicode-range:$r}"
  done; done
  echo "body{margin:0}svg{display:block;font-family:'$css'}</style><svg id=\"s\" width=\"1080\" height=\"1920\" viewBox=\"0 0 1080 1920\"></svg><script src=\"voice.js\"></script><script src=\"scene.js\"></script><script>window.seek=t=>{s.innerHTML=frame(t)};seek(0)</script>"
} > "$film/stage.html"
rm -rf "$t"; ls "$film"
