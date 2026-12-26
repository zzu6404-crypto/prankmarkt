#!/usr/bin/env bash
# Laedt die 20 echten Produktfotos (freie Lizenzen, siehe README "Bildnachweise")
# und schneidet sie auf 600x600 Pixel zu. Ergebnis: app/assets/img/p01.jpg ... p20.jpg
# Voraussetzung: curl und ffmpeg. Laeuft lokal und im Release-Workflow.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
IMG="$ROOT/app/assets/img"
TMP="${TMPDIR:-/tmp}/laden-photos"
UA_BROWSER="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
UA_WIKI="LadenApp/1.2 (https://github.com/zzu6404-crypto/prankmarkt)"

mkdir -p "$IMG" "$TMP"
rm -f "$IMG"/p[0-9][0-9].svg

# Nummer | Quelle | Art (pexels = CDN mit Browser-UA, wiki = Wikimedia Commons)
SOURCES=(
  "p01|https://images.pexels.com/photos/9227215/pexels-photo-9227215.jpeg?auto=compress&cs=tinysrgb&w=1400|pexels"
  "p02|https://upload.wikimedia.org/wikipedia/commons/5/5c/Bobbycar.jpg|wiki"
  "p03|https://upload.wikimedia.org/wikipedia/commons/3/32/Lego_Color_Bricks.jpg|wiki"
  "p04|https://images.pexels.com/photos/5956211/pexels-photo-5956211.jpeg?auto=compress&cs=tinysrgb&w=1400|pexels"
  "p05|https://images.pexels.com/photos/19206595/pexels-photo-19206595.jpeg?auto=compress&cs=tinysrgb&w=1400|pexels"
  "p06|https://images.pexels.com/photos/31627819/pexels-photo-31627819.jpeg?auto=compress&cs=tinysrgb&w=1400|pexels"
  "p07|https://images.pexels.com/photos/8459532/pexels-photo-8459532.jpeg?auto=compress&cs=tinysrgb&w=1400|pexels"
  "p08|https://images.pexels.com/photos/20144906/pexels-photo-20144906.jpeg?auto=compress&cs=tinysrgb&w=1400|pexels"
  "p09|https://upload.wikimedia.org/wikipedia/commons/3/37/Forbys_Gummibaerchen_XXL.jpg|wiki"
  "p10|https://upload.wikimedia.org/wikipedia/commons/4/43/Vintage_micro.jpg|wiki"
  "p11|https://images.pexels.com/photos/3921704/pexels-photo-3921704.jpeg?auto=compress&cs=tinysrgb&w=1400|pexels"
  "p12|https://upload.wikimedia.org/wikipedia/commons/d/df/Sony-WH-1000XM3-kabellose-Bluetooth-Noise-Cancelling-Kopfhoerer.3.jpg|wiki"
  "p13|https://images.pexels.com/photos/6993182/pexels-photo-6993182.jpeg?auto=compress&cs=tinysrgb&w=1400|pexels"
  "p14|https://images.pexels.com/photos/15009900/pexels-photo-15009900.jpeg?auto=compress&cs=tinysrgb&w=1400|pexels"
  "p15|https://upload.wikimedia.org/wikipedia/commons/c/cd/Green_and_Black%27s_dark_chocolate_bar_2.jpg|wiki"
  "p16|https://images.pexels.com/photos/3423817/pexels-photo-3423817.jpeg?auto=compress&cs=tinysrgb&w=1400|pexels"
  "p17|https://upload.wikimedia.org/wikipedia/commons/3/33/Apple_Watch_Ultra_2.jpg|wiki"
  "p18|https://upload.wikimedia.org/wikipedia/commons/thumb/e/ed/Nerf_Shockwave.jpg/1280px-Nerf_Shockwave.jpg|wiki"
  "p19|https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/Colt_1911_airsoft_02.jpg/1280px-Colt_1911_airsoft_02.jpg|wiki"
  "p20|https://images.pexels.com/photos/32967534/pexels-photo-32967534.jpeg?auto=compress&cs=tinysrgb&w=1400|pexels"
)

fetch() {  # url user-agent ziel
  local url="$1" ua="$2" out="$3" i code=""
  for i in 1 2 3 4 5 6; do
    code="$(curl -sS -L -m 120 -A "$ua" -o "$out" -w '%{http_code}' "$url" 2>/dev/null || true)"
    if [ "$code" = "200" ] && [ -s "$out" ] && file -b "$out" | grep -q '^JPEG'; then
      return 0
    fi
    sleep $((i * 4))
  done
  echo "Download fehlgeschlagen (HTTP $code): $url" >&2
  return 1
}

for entry in "${SOURCES[@]}"; do
  IFS='|' read -r pid url kind <<< "$entry"
  ua="$UA_WIKI"
  [ "$kind" = "pexels" ] && ua="$UA_BROWSER"
  src="$TMP/$pid.src"
  fetch "$url" "$ua" "$src"
  case "$pid" in
    p02|p19)
      # Hochformat-Motive: ganzes Produkt zeigen, oben/unten weich unscharf aufgefuellt.
      ffmpeg -v error -y -i "$src" -filter_complex \
        "[0:v]split=2[bg][fg];[bg]scale=600:600:force_original_aspect_ratio=increase,crop=600:600,gblur=sigma=22[bg2];[fg]scale=600:600:force_original_aspect_ratio=decrease:flags=lanczos[fg2];[bg2][fg2]overlay=(W-w)/2:(H-h)/2" \
        -q:v 3 -pix_fmt yuvj420p "$IMG/$pid.jpg"
      ;;
    *)
      ffmpeg -v error -y -i "$src" -vf \
        "scale=1200:1200:force_original_aspect_ratio=increase:flags=lanczos,crop=1200:1200,scale=600:600:flags=lanczos" \
        -q:v 3 -pix_fmt yuvj420p "$IMG/$pid.jpg"
      ;;
  esac
  rm -f "$src"
  echo "  $pid.jpg erstellt"
done

count="$(ls "$IMG"/p[0-9][0-9].jpg 2>/dev/null | wc -l)"
if [ "$count" -ne 20 ] || [ ! -f "$IMG/fallback.svg" ]; then
  echo "Es fehlen Bilddateien in $IMG ($count/20 p*.jpg, fallback.svg vorhanden: $([ -f "$IMG/fallback.svg" ] && echo ja || echo nein))." >&2
  exit 1
fi
echo "OK: $count echte Produktfotos in $IMG"