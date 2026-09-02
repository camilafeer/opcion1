#!/usr/bin/env bash
# Comprime las grabaciones originales del Quest (HEVC 1080p60, ~12-15 Mbps)
# a H.264 720p30 apto para web + un póster JPG por video.
# Uso: bash comprimir.sh   (desde la carpeta videos/)
set -e
FFMPEG="${FFMPEG:-ffmpeg}"
mkdir -p web
for src in *.mp4; do
  base="${src%.mp4}"
  out="web/${base}.mp4"
  poster="web/${base}.jpg"
  echo ">>> $src"
  "$FFMPEG" -y -v error -stats -i "$src" \
    -vf "scale=960:-2,fps=30" \
    -c:v libx264 -crf 31 -preset slow -profile:v high -pix_fmt yuv420p \
    -c:a aac -b:a 96k -ac 2 \
    -movflags +faststart "$out"
  "$FFMPEG" -y -v error -ss 3 -i "$out" -frames:v 1 -q:v 4 "$poster"
done
echo "LISTO"
ls -la web/
