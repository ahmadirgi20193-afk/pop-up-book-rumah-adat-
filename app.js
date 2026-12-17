const JUDUL = ["Rumah Adat Aceh","Rumoh Aceh","Tiang dan Tangga","Atap dan Dinding","Ukiran dan Motif","Bagian Dalam Rumah","Kuis Mini: Yuk, Uji Pengetahuanmu!"];
const $ = id => document.getElementById(id);
const video = $("video"), narasi = $("narasi"), gambar = $("gambar");
let hal = 0, tujuan = null, senyap = false;

function putarNarasi() {
  narasi.src = `audio/audio${hal + 1}.mp3`;
  narasi.muted = senyap;
  narasi.play().catch(() => {}); // peramban menahan suara sebelum ada ketukan
}
function tampilkan() {
  gambar.src = `img/gambar${hal + 1}.jpg`;
  gambar.alt = $("judul").textContent = JUDUL[hal];
  $("bg").style.backgroundImage = `url(img/gambar${hal + 1}.jpg)`;
  $("nomor").textContent = `${hal + 1}/7`;
  [...$("batu").children].forEach((b, i) => b.classList.toggle("aktif", i === hal));
  $("kiri").disabled = hal === 0;
  $("kanan").disabled = false;
  $("kanan").textContent = hal === 6 ? "↻" : "▶";
  $("kanan").setAttribute("aria-label", hal === 6 ? "Ulangi dari sampul" : "Halaman berikutnya");
  $("ketuk").hidden = hal !== 0;
  $("kelopak").innerHTML = hal === 6 ? Array.from({length: 24}, () =>
    `<span style="left:${Math.random()*100}%;animation-duration:${6+Math.random()*6}s;animation-delay:${Math.random()*6}s"></span>`).join("") : "";
}
function selesai() {
  if (tujuan === null) return;
  hal = tujuan; tujuan = null;
  video.pause();
  tampilkan();
  $("lewati").hidden = true;
  // tunggu gambar diam siap agar tidak berkedip
  gambar.decode().catch(() => {}).then(() => { if (tujuan === null) video.classList.remove("tampil"); });
  putarNarasi();
}
function maju() {
  if (tujuan !== null) return;
  if (hal === 6) { hal = 0; tampilkan(); putarNarasi(); return; }
  tujuan = hal + 1;
  $("kanan").disabled = $("kiri").disabled = true;
  $("ketuk").hidden = true;
  $("lewati").hidden = false;
  // membuka izin audio saat ketukan (penting untuk iPhone)
  narasi.src = `audio/audio${tujuan + 1}.mp3`;
  narasi.muted = true;
  narasi.play().then(() => { if (tujuan !== null) narasi.pause(); }).catch(() => {});
  video.src = `video/video${tujuan}.mp4`;
  video.muted = senyap;
  video.play().catch(e => { if (e.name !== "AbortError") selesai(); });
}
function mundur() {
  if (tujuan !== null || hal === 0) return;
  hal--; tampilkan(); putarNarasi();
}
video.addEventListener("playing", () => { if (tujuan !== null) video.classList.add("tampil"); });
video.addEventListener("ended", selesai);
video.addEventListener("error", selesai);
$("kanan").onclick = $("ketuk").onclick = maju;
gambar.onclick = () => { if (hal === 0) maju(); };
$("kiri").onclick = mundur;
$("lewati").onclick = selesai;
$("suara").onclick = () => {
  senyap = !senyap;
  video.muted = narasi.muted = senyap;
  $("suara").textContent = senyap ? "🔇" : "🔊";
  if (!senyap && tujuan === null && (narasi.paused || narasi.ended)) putarNarasi();
};
$("penuh").onclick = () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen();
};
if (!document.documentElement.requestFullscreen) $("penuh").hidden = true;
addEventListener("keydown", e => {
  if (e.target.tagName === "BUTTON" && (e.key === " " || e.key === "Enter")) return;
  if (["ArrowRight", " ", "Enter"].includes(e.key)) { e.preventDefault(); maju(); }
  if (e.key === "ArrowLeft") mundur();
});
let x0 = 0, y0 = 0;
addEventListener("touchstart", e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, {passive: true});
addEventListener("touchend", e => {
  const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
  if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return;
  if (dx < 0) { if (hal < 6) maju(); } else mundur();
});
tampilkan();
putarNarasi();
