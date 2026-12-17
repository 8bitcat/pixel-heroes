# Varianten för bygget i WSL (kopierat från mobilfabriken/ios-linux, 2026-12-13). Pixel Heroes har bara en variant.
#   . ios-linux/variant.sh [pixelheroes]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-pixelheroes}
case "$VARIANT" in
  pixelheroes) APPNAMN=PixelHeroes; BUNDLE=io.eightbitcat.pixelheroes; APPID=6848614609; NAMN="Pixel Heroes"; SCHEMA=pixelheroes ;;
  *) echo "okänd variant «$VARIANT» (pixelheroes)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
