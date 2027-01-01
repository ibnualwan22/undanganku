#!/usr/bin/env bash
# Memasang GoMerch dan pendengar pembayaran di VPS Ubuntu atau Debian. Aman dijalankan ulang untuk memperbarui.
set -euo pipefail
GOMERCH=https://github.com/edorabmadhani/gomerch.git
# Versi yang sudah dibaca dan dicoba. Jangan ikut versi terbaru tanpa memeriksanya: program ini memegang login GoBiz.
VERSI=08ecc3cb51cb05b32a86463b1464ae12a71cf98b37140d752c73e86bee99a0e4
NODE=v24.24.0
SINI=$(cd "$(dirname "$0")" && pwd); PENGGUNA=aksara-gopay; APP=/opt/aksara-gopay; DATA=/var/lib/aksara-gopay

[ "$(id -u)" = 0 ] || { echo 'Jalankan dengan sudo.'; exit 1; }
command -v systemctl >/dev/null || { echo 'VPS ini tidak memakai systemd, jadi pemasang ini tidak cocok.'; exit 1; }
case "$(uname -m)" in
  x86_64) JENIS=x64; SIDIK=e18f625c59096773a08eabc889e41a9b44a265478ca3ad36441b66f8216dde17 ;;
  aarch64) JENIS=arm64; SIDIK=1d72b6c0f94bed300f455af7a57c373b1b899cf6768c51176b336a200db5de31 ;;
  *) echo "Prosesor $(uname -m) belum didukung."; exit 1 ;;
esac
if ! command -v git >/dev/null || ! command -v curl >/dev/null || ! command -v xz >/dev/null; then
  apt-get update -q && apt-get install -yq git curl ca-certificates xz-utils
fi

id "$PENGGUNA" >/dev/null 2>&1 || useradd --system --home-dir "$DATA" --shell /usr/sbin/nologin "$PENGGUNA"
install -d -m 755 "$APP" "$APP/gomerch"; install -d -m 700 -o "$PENGGUNA" -g "$PENGGUNA" "$DATA"
install -m 644 "$SINI/pendengar.mjs" "$SINI/atur.mjs" "$APP/"

# Node.js sendiri di dalam foldernya, supaya aplikasi lain di VPS ini tidak ikut berubah.
if [ "$("$APP/node/bin/node" -v 2>/dev/null)" != "$NODE" ]; then
  echo "Mengunduh Node.js $NODE..."
  UNDUHAN=$(mktemp); trap 'rm -f "$UNDUHAN"' EXIT
  curl -fsSL "https://nodejs.org/dist/$NODE/node-$NODE-linux-$JENIS.tar.xz" -o "$UNDUHAN"
  echo "$SIDIK  $UNDUHAN" | sha256sum -c --quiet || { echo 'Unduhan Node.js tidak utuh. Coba jalankan lagi.'; exit 1; }
  install -d -m 755 "$APP/node"; tar -xJf "$UNDUHAN" -C "$APP/node" --strip-components=1 --no-same-owner
fi
export PATH="$APP/node/bin:$PATH"

echo 'Memasang GoMerch...'
# Riwayat GoMerch disimpan dengan SHA-256, jadi folder penerimanya harus memakai format yang sama (git 2.29 ke atas).
cd "$APP/gomerch"; [ -d .git ] || git init -q --object-format=sha256 || { echo "$(git --version) terlalu lama. Perlu git 2.29 atau lebih baru."; exit 1; }
git fetch -q --depth 1 "$GOMERCH" "$VERSI"; git checkout -qf "$VERSI"
npm ci --omit=dev --ignore-scripts --no-audit --no-fund --loglevel=error

# Kunci antara pendengar dan GoMerch. Dibuat sekali di VPS ini dan tidak pernah keluar.
if [ ! -f "$APP/rahasia.env" ]; then
  acak() { node -p 'require("crypto").randomBytes(32).toString("hex")'; }
  (umask 077; printf 'ACCESS_KEY=%s\nAPP_SECRET=%s\n' "$(acak)" "$(acak)" > "$APP/rahasia.env")
fi

unit() { # nama, keterangan, setelah, perintah, folder
  cat > "/etc/systemd/system/$1.service" <<UNIT
[Unit]
Description=$2
After=network-online.target $3
Wants=network-online.target

[Service]
User=$PENGGUNA
WorkingDirectory=$5
EnvironmentFile=$APP/rahasia.env
Environment=NODE_ENV=production HOST=127.0.0.1 PORT=3015 DATA_DIR=$DATA/gomerch DATA_PENDENGAR=$DATA
ExecStart=$APP/node/bin/node $4
Restart=always
RestartSec=10
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true
ReadWritePaths=$DATA

[Install]
WantedBy=multi-user.target
UNIT
}
unit aksara-gomerch 'GoMerch untuk Aksara Invitation (hanya lokal)' '' "$APP/gomerch/app.js" "$APP/gomerch"
unit aksara-gopay 'Pendengar pembayaran GoPay untuk Aksara Invitation' aksara-gomerch.service "$APP/pendengar.mjs" "$APP"

cat > /usr/local/bin/aksara-gopay <<'PERINTAH'
#!/usr/bin/env bash
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo 'Jalankan dengan sudo.'; exit 1; }
set -a; . /opt/aksara-gopay/rahasia.env; set +a
jalankan() { cd /opt/aksara-gopay; runuser -u aksara-gopay -- env ACCESS_KEY="$ACCESS_KEY" DATA_PENDENGAR=/var/lib/aksara-gopay /opt/aksara-gopay/node/bin/node "$@"; }
case "${1:-}" in
  atur) jalankan atur.mjs situs; systemctl try-restart aksara-gopay ;;
  masuk) jalankan atur.mjs masuk; systemctl try-restart aksara-gopay ;;
  cek) jalankan pendengar.mjs cek ;;
  nyala) systemctl enable --now aksara-gopay; echo 'Pendengar menyala, dan menyala lagi sendiri kalau VPS dimulai ulang.' ;;
  mati) systemctl disable --now aksara-gopay; echo 'Pendengar dimatikan. Pembayaran di web perlu ditandai sendiri dari admin.' ;;
  log) journalctl -u aksara-gopay -n 40 --no-pager ;;
  *) echo 'Pakai: sudo aksara-gopay atur | masuk | cek | nyala | mati | log'; exit 1 ;;
esac
PERINTAH
chmod 755 /usr/local/bin/aksara-gopay
systemctl daemon-reload; systemctl enable -q aksara-gomerch; systemctl restart aksara-gomerch; systemctl try-restart aksara-gopay
echo; echo 'Terpasang. Lanjutkan dengan: sudo aksara-gopay atur'
