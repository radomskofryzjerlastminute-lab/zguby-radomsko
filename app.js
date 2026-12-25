"use strict";
var $ = function (i) { return document.getElementById(i); }, C = window.ZGUBY || {}, L = null, F = "", FOTO = null, POKAZ = !C.url;
var R = { zaginal: ["Zaginął", "zw"], znaleziony: ["Znaleziono zwierzaka", "zw"], zgubione: ["Zgubiono", "rz"], znalezione: ["Znaleziono", "rz"] };
function e(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function dzis(n) { var d = new Date(Date.now() + (n || 0) * 864e5); return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Warsaw" }).format(d); }
function data(d) { return d === dzis() ? "dziś" : d === dzis(-1) ? "wczoraj" : String(d).slice(0, 10).split("-").reverse().join("."); }
function telT(t) { return /^(44|34)/.test(t) ? t.replace(/(..)(...)(..)(..)/, "$1 $2 $3 $4") : t.replace(/(...)(?=.)/g, "$1 "); }
function foto(f) { return /^data:image\/jpeg;base64,[A-Za-z0-9+\/]+=*$/.test(f || "") ? f : ""; }

/* Tryb pokazowy: przykłady, nic nie wychodzi z telefonu */
var P = [{ id: "1", rodzaj: "zaginal", rys: "rudy", tytul: "PRZYKŁAD: rudy kot z białą łapką", opis: "Tak będzie wyglądać ogłoszenie. Reaguje na szelest torebki z karmą.", gdzie: "Radomsko, okolice ul. Piastowskiej", kiedy: dzis(-1), telefon: "500000000", status: "ok" }, { id: "2", rodzaj: "znaleziony", rys: "czarny", tytul: "PRZYKŁAD: mały czarny pies w czerwonej obroży", opis: "Spokojny, bez adresówki.", gdzie: "Strzałków, przy szkole", kiedy: dzis(), telefon: "500000000", status: "ok" }, { id: "3", rodzaj: "znalezione", rys: "klucze", tytul: "PRZYKŁAD: pęk kluczy z niebieskim breloczkiem", opis: "", gdzie: "Radomsko, Plac 3 Maja", kiedy: dzis(-2), telefon: "500000000", status: "ok" }, { id: "4", rodzaj: "zgubione", rys: "plecak", tytul: "PRZYKŁAD: dziecięcy plecak w dinozaury", opis: "", gdzie: "Radomsko, Park Świętojański", kiedy: dzis(-3), telefon: "500000000", status: "final" }];
function pokazowe(f, a) {
  var z = P.filter(function (x) { return x.id === a.p_id; })[0];
  if (f === "zguby_lista") return P.filter(function (x) { return x.status !== "czeka"; }); if (f === "zguby_jedno") return z ? [z] : [];
  if (f === "zguby_dodaj") { P.unshift({ id: String(Date.now()), rodzaj: a.p_rodzaj, tytul: a.p_tytul, opis: a.p_opis, gdzie: a.p_gdzie, kiedy: a.p_kiedy, telefon: a.p_telefon, foto: a.p_foto, status: "czeka" }); return { id: P[0].id, klucz: "pokaz" }; }
  if (f === "zguby_mod_lista") return P; if (f === "zguby_mod") { if (a.p_co === "ok") z.status = "ok"; else P.splice(P.indexOf(z), 1); return "ok"; }
  if (f === "zguby_autor") { if (!z) return null; if (a.p_co === "usun") { P.splice(P.indexOf(z), 1); return { status: "usuniete" }; } if (a.p_co === "final") z.status = "final"; return { status: z.status, tytul: z.tytul, wygasa: dzis(30) }; }
}
function rpc(f, a) {
  if (POKAZ) return Promise.resolve(pokazowe(f, a || {}));
  return fetch(C.url + "/rest/v1/rpc/" + f, { method: "POST", headers: { apikey: C.key, "Content-Type": "application/json" }, body: JSON.stringify(a || {}) }).then(function (r) { return r.text().then(function (t) { var j = null; try { j = JSON.parse(t); } catch (x) { } if (!r.ok) throw new Error(j && j.message || "blad"); return j; }); });
}
var PAS = POKAZ ? '<p class="uw"><b>Tryb pokazowy.</b> Ogłoszenia są przykładowe i nic nie zostanie wysłane.</p>' : "";

var PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.500 7-11.500a7 7 0 0 0-14 0C5 14.500 12 21 12 21Z"/><circle cx="12" cy="9.500" r="2.500"/></svg>', KAL = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>', TELI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/></svg>';
function rys(x) { return RYS[POKAZ && x.rys || R[x.rodzaj][1]]; }
function znak(x) { return x.status === "final" ? '<span class="zn fin">Odnalezione!</span>' : '<span class="zn' + (/^znal/.test(x.rodzaj) ? " zna" : "") + '">' + R[x.rodzaj][0] + "</span>"; }
function kafel(x) { return '<li><button type="button" data-id="' + e(x.id) + '"><span class="zdj" data-f="' + (x.ma_foto || x.foto ? e(x.id) : "") + '">' + rys(x) + '</span><span class="tx">' + znak(x) + "<b>" + e(x.tytul) + '</b><span class="gd">' + PIN + "<span>" + e(x.gdzie) + '</span></span><span class="gd">' + KAL + "<span>" + data(x.kiedy) + "</span></span></span></button></li>"; }
var FOTKI = {}, OKO = "IntersectionObserver" in window ? new IntersectionObserver(function (l) { l.forEach(function (x) { if (x.isIntersecting) { OKO.unobserve(x.target); wstaw(x.target); } }); }, { rootMargin: "200px" }) : null;
function jedno(id) { return FOTKI[id] ? Promise.resolve(FOTKI[id]) : rpc("zguby_jedno", { p_id: id }).then(function (r) { return r && r[0] ? (FOTKI[id] = r[0]) : null; }); }
function wstaw(el) { jedno(el.dataset.f).then(function (x) { var f = x && foto(x.foto); if (f) { var i = new Image(); i.className = "zdj"; i.alt = ""; i.src = f; el.replaceWith(i); } }).catch(function () { }); }
function lista() {
  var f = [["", "Wszystkie"], ["zw", "Zwierzaki"], ["rz", "Rzeczy"]], l = (L || []).filter(function (x) { return !F || (F === "zw") === (x.rodzaj === "zaginal" || x.rodzaj === "znaleziony"); });
  $("lista").innerHTML = PAS + '<div class="dwoje"><button type="button" data-start="zg"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/></svg><span>Szukam<small>Zginął zwierzak lub rzecz</small></span></button><button type="button" data-start="zn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-8-4.800-8-10.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8 2.500C20 15.200 12 20 12 20Z"/></svg><span>Znalazłem<small>Chcę oddać właścicielowi</small></span></button></div><div class="filtr" role="group" aria-label="Pokaż">' + f.map(function (x) { return '<button type="button" class="ch" data-fl="' + x[0] + '" aria-pressed="' + (F === x[0]) + '">' + x[1] + "</button>"; }).join("") + "</div>" +
    (L === null ? '<p role="status">Wczytuję ogłoszenia…</p>' : l.length ? '<ul class="siatka">' + l.map(kafel).join("") + "</ul>" : '<p class="karta">Nie ma teraz takich ogłoszeń. To dobra wiadomość!</p>');
  document.querySelectorAll("#lista [data-f]").forEach(function (x) { if (x.dataset.f) { if (OKO) OKO.observe(x); else wstaw(x); } });
}
function wczytaj() { return rpc("zguby_lista").then(function (r) { L = r || []; lista(); }).catch(function () { $("lista").innerHTML = '<p class="uw">Nie udało się wczytać ogłoszeń. Sprawdź internet i spróbuj ponownie.</p><div class="bil"><button type="button" class="kup" data-odsw>Spróbuj ponownie</button><button type="button" class="kup dr" data-idz="corobic">Ważne telefony</button></div>'; }); }
function karta(id) {
  $("jedno").innerHTML = '<p role="status">Wczytuję…</p>';
  jedno(id).then(function (x) {
    if (!x) { $("jedno").innerHTML = '<p class="karta">Tego ogłoszenia już nie ma. Może zguba się znalazła!</p><div class="bil"><button type="button" class="kup" data-idz="lista">Wszystkie ogłoszenia</button></div>'; return; }
    var f = foto(x.foto), fin = x.status === "final";
    $("jedno").innerHTML = '<div class="bil"><button type="button" class="kup dr" data-idz="lista"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Wszystkie ogłoszenia</button></div><div class="ogl">' + (f ? '<img class="duze" alt="Zdjęcie do ogłoszenia" src="' + f + '">' : '<div class="zdj">' + rys(x) + "</div>") + '<div class="srod">' + znak(x) + "<h2>" + e(x.tytul) + '</h2><p class="gd">' + PIN + "<span>" + e(x.gdzie) + '</span></p><p class="gd">' + KAL + "<span>" + data(x.kiedy) + "</span></p>" + (x.opis ? '<p style="white-space:pre-line">' + e(x.opis) + "</p>" : "") +
      (fin || !x.telefon ? "" : '<a class="kup dzw" href="tel:+48' + e(x.telefon) + '">' + TELI + "Zadzwoń " + telT(e(x.telefon)) + '</a><button type="button" class="kup dr" style="width:100%" data-udost="' + e(x.id) + '">Udostępnij znajomym</button><p class="uw">' + (/^znal/.test(x.rodzaj) ? "Dzwonisz po swoją zgubę? Przygotuj szczegół, który zna tylko właściciel." : "Nigdy nie płać z góry i nie podawaj kodu BLIK.") + "</p>") + "</div></div>" +
      '<p class="cicho">Coś nie tak z ogłoszeniem? <a href="mailto:kontakt@radomskolastminute.pl?subject=' + encodeURIComponent("Zguby: ogłoszenie " + x.id) + '">Zgłoś je</a></p>';
  }).catch(function () { $("jedno").innerHTML = '<p class="uw">Nie udało się wczytać ogłoszenia. Sprawdź internet.</p>'; });
}
/* ---- dodawanie ---- */
$("kiedy").value = dzis(); $("kiedy").max = dzis(); $("admin").textContent = C.admin || "Radomsko Last Minute";
document.querySelector(".wyb").addEventListener("change", function (x) { $("rada").textContent = /^znal/.test(x.target.value) ? "Nie opisuj wszystkiego. Zostaw jeden szczegół, o który zapytasz właściciela." : "Napisz o znakach szczególnych: kolor, obroża, imię, blizna."; });
$("foto").addEventListener("change", function () {
  var f = this.files[0]; FOTO = null; $("podglad").innerHTML = ""; if (!f) return; var u = URL.createObjectURL(f), i = new Image();
  i.onload = function () { var m = 900, q = .75, t; do { var s = Math.min(1, m / Math.max(i.width, i.height)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(i.width * s)); c.height = Math.max(1, Math.round(i.height * s)); var k = c.getContext("2d"); k.fillStyle = "#fff"; k.fillRect(0, 0, c.width, c.height); k.drawImage(i, 0, 0, c.width, c.height); t = c.toDataURL("image/jpeg", q); m *= .8; q = Math.max(.5, q - .08); } while (t.length > 250000 && m > 250); URL.revokeObjectURL(u); FOTO = t; $("podglad").innerHTML = '<img class="duze" style="max-height:240px" alt="Podgląd zdjęcia" src="' + t + '">'; };
  i.onerror = function () { URL.revokeObjectURL(u); $("blad").textContent = "Tego zdjęcia nie da się otworzyć. Wybierz inne, najlepiej JPG."; $("foto").value = ""; }; i.src = u;
});
/* zdjęcie od asystenta: otwiera formularz z wybranym rodzajem ogłoszenia. Nic się nie wysyła bez przycisku „Wyślij”. */
window.MINUTEK_FOTO = { co: ["Zaginął zwierzak", "Znaleziono zwierzaka", "Zgubiona rzecz", "Znaleziona rzecz"], pytanie: "Co się stało?", daj: function (f, n) {
  document.querySelectorAll(".wyb label").forEach(function (l) { l.hidden = false; }); $("poslane").innerHTML = ""; $("form").hidden = false; location.hash = "z-dodaj"; scrollTo(0, 0);
  var r = document.querySelector("[value=" + ["zaginal", "znaleziony", "zgubione", "znalezione"][n] + "]"); r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true }));
  try { var t = new DataTransfer(); t.items.add(f); $("foto").files = t.files; $("foto").dispatchEvent(new Event("change")); } catch (x) { $("blad").textContent = "Dodaj zdjęcie w polu „Zdjęcie”."; }
} };
var BL = { zguby_limit: "Z tego internetu wysłano dziś już 5 ogłoszeń. Spróbuj jutro.", zguby_pelno: "Czeka teraz bardzo dużo ogłoszeń. Spróbuj później.", zguby_data: "Sprawdź datę." };
$("form").addEventListener("submit", function (x) {
  x.preventDefault(); var r = document.querySelector("[name=r]:checked"), t = $("tel").value.replace(/\D/g, "").replace(/^(0048|48)(?=\d{9}$)/, ""), b = "", id = "";
  function zle(k, i) { if (!b) { b = k; id = i; } }
  if (!r) zle("Wybierz, co się stało.", ""); if ($("tytul").value.trim().length < 3) zle("Napisz krótko, kto lub co.", "tytul"); if ($("gdzie").value.trim().length < 2) zle("Napisz, gdzie to było.", "gdzie"); if (!$("kiedy").value || $("kiedy").value > dzis()) zle("Sprawdź datę.", "kiedy"); if (!/^\d{9}$/.test(t)) zle("Podaj 9 cyfr telefonu.", "tel"); if (!$("zgoda").checked) zle("Zaznacz zgodę na publikację.", "zgoda");
  $("blad").textContent = b; if (b) { ($(id) || document.querySelector("[name=r]")).focus(); return; }
  var g = $("wyslij"); g.disabled = true; g.textContent = "Wysyłam…";
  rpc("zguby_dodaj", { p_rodzaj: r.value, p_tytul: $("tytul").value.trim(), p_opis: $("opis").value.trim(), p_gdzie: $("gdzie").value.trim(), p_kiedy: $("kiedy").value, p_telefon: t, p_foto: FOTO }).then(function (o) {
    var l = location.origin + location.pathname + "#moje=" + o.id + "." + o.klucz; try { var m = JSON.parse(localStorage.getItem("zguby_moje") || "[]"); m.unshift({ l: l, t: $("tytul").value.trim() }); localStorage.setItem("zguby_moje", JSON.stringify(m.slice(0, 10))); } catch (y) { }
    $("form").hidden = true; $("form").reset(); FOTO = null; $("podglad").innerHTML = ""; $("kiedy").value = dzis();
    $("poslane").innerHTML = PAS + '<div class="karta"><h3>Wysłane. Teraz to sprawdzimy</h3><p>Ogłoszenie pojawi się na liście po sprawdzeniu. Nie czekaj bezczynnie: zajrzyj do „Co robić?”.</p><p><b>Zachowaj swój link.</b> Oznaczysz nim „Odnalezione” albo usuniesz ogłoszenie.</p><div class="bil"><button type="button" class="kup" data-kop="' + e(l) + '">Kopiuj mój link</button><a class="kup dr" href="' + e(l) + '">Otwórz</a><button type="button" class="kup dr" data-idz="corobic">Co robić?</button></div></div><div class="bil"><button type="button" class="kup dr" id="nowe">Dodaj kolejne</button></div>'; scrollTo(0, 0);
  }).catch(function (y) { $("blad").textContent = BL[y.message] || "Nie udało się wysłać. Sprawdź internet i spróbuj ponownie. Wpisane dane zostały."; }).then(function () { g.disabled = false; g.textContent = "Wyślij do sprawdzenia"; });
});
/* ---- moje ogłoszenie i zatwierdzanie ---- */
var MOJ = null, MK = "", PYT = null;
function moje(co) {
  rpc("zguby_autor", { p_id: MOJ[0], p_klucz: MOJ[1], p_co: co }).then(function (o) {
    var s = !o ? "<p>Tego ogłoszenia już nie ma albo link jest niepełny.</p>" : o.status === "usuniete" ? "<p>Ogłoszenie i dane zostały usunięte.</p>" : "<h3>" + e(o.tytul) + "</h3><p>" + { czeka: "Czeka na sprawdzenie.", ok: "Widoczne do " + data(String(o.wygasa).slice(0, 10)) + ".", final: "Oznaczone jako odnalezione. Super!" }[o.status] + '</p><div class="bil">' + (o.status === "ok" ? '<button type="button" class="kup" data-moje="final">Odnalezione!</button><button type="button" class="kup dr" data-moje="dluzej">Przedłuż o 30 dni</button>' : "") + '<button type="button" class="kup dr" data-moje="usun">Usuń ogłoszenie</button></div>';
    $("moje").innerHTML = PAS + '<h2>Moje ogłoszenie</h2><div class="karta" role="status">' + s + "</div>"; if (co !== "info") { L = null; FOTKI = {}; wczytaj(); }
  }).catch(function () { $("moje").innerHTML = '<p class="uw">Nie udało się połączyć. Sprawdź internet i odśwież stronę.</p>'; });
}
function mod() {
  rpc("zguby_mod_lista", { p_klucz: MK }).then(function (r) {
    var c = (r || []).filter(function (x) { return x.status === "czeka"; }), w = (r || []).filter(function (x) { return x.status !== "czeka"; });
    function wp(x) { var f = foto(x.foto); return "<li><h3>" + R[x.rodzaj][0] + ": " + e(x.tytul) + "</h3><p>" + e(x.gdzie) + ", " + data(x.kiedy) + ", tel. " + telT(e(x.telefon)) + "</p>" + (x.opis ? "<p>" + e(x.opis) + "</p>" : "") + (f ? '<img class="duze" style="max-height:260px;margin-top:8px" alt="Zdjęcie do sprawdzenia" src="' + f + '">' : "") + '<div class="bil">' + (x.status === "czeka" ? '<button type="button" class="kup" data-mod="ok" data-m="' + e(x.id) + '">Opublikuj</button>' : "") + '<button type="button" class="kup dr" data-mod="usun" data-m="' + e(x.id) + '">Usuń</button></div></li>'; }
    $("mod").innerHTML = PAS + "<h2>Do sprawdzenia: " + c.length + '</h2><p class="cicho">Sprawdź: czy to nie żart, czy na zdjęciu nie ma twarzy, dokumentu ani tablicy rejestracyjnej.</p>' + (c.length ? '<ul class="lista">' + c.map(wp).join("") + "</ul>" : '<p class="karta">Nic nie czeka.</p>') + (w.length ? "<h2>Opublikowane</h2>" + '<ul class="lista">' + w.map(wp).join("") + "</ul>" : "");
  }).catch(function (x) { $("mod").innerHTML = '<p class="uw">' + (x.message === "zguby_klucz" ? "Ten tajny link jest nieprawidłowy." : "Nie udało się połączyć z bazą.") + "</p>"; });
}
function pewne(b, f) { if (PYT === b) { PYT = null; f(); return; } PYT = b; var t = b.textContent; b.textContent = "Na pewno? Dotknij jeszcze raz"; setTimeout(function () { if (PYT === b) PYT = null; b.textContent = t; }, 4000); }
function kopiuj(t, b) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = "Skopiowane"; }).catch(function () { prompt("Skopiuj link:", t); }); }
document.addEventListener("click", function (x) {
  var b = x.target.closest("button"); if (!b) return; var d = b.dataset;
  if (d.v) { document.querySelectorAll(".wyb label").forEach(function (l) { l.hidden = false; }); location.hash = "z-" + d.v; scrollTo(0, 0); } else if (d.start) { ["zaginal", "znaleziony", "zgubione", "znalezione"].forEach(function (k) { var i = document.querySelector("[value=" + k + "]"); i.checked = false; i.closest("label").hidden = /^znal/.test(k) !== (d.start === "zn"); }); $("poslane").innerHTML = ""; $("form").hidden = false; location.hash = "z-dodaj"; scrollTo(0, 0); }
  else if (d.idz) { location.hash = "z-" + d.idz; scrollTo(0, 0); } else if (d.id) { location.hash = "o=" + d.id; scrollTo(0, 0); }
  else if (d.fl !== undefined) { F = d.fl; lista(); document.querySelector('[data-fl="' + F + '"]').focus(); } else if (d.odsw !== undefined) wczytaj(); else if (b.id === "nowe") { $("poslane").innerHTML = ""; $("form").hidden = false; }
  else if (d.kop) kopiuj(d.kop, b); else if (d.udost) { var u = location.origin + location.pathname + "#o=" + d.udost, t = document.querySelector("#jedno h2").textContent; if (navigator.share) navigator.share({ title: t, text: t, url: u }).catch(function () { }); else kopiuj(u, b); }
  else if (d.moje) { if (d.moje === "usun") pewne(b, function () { moje("usun"); }); else moje(d.moje); }
  else if (d.mod) { var f = function () { b.disabled = true; rpc("zguby_mod", { p_klucz: MK, p_id: d.m, p_co: d.mod }).then(function () { FOTKI = {}; mod(); wczytaj(); }).catch(function () { b.disabled = false; b.textContent = "Nie udało się"; }); }; if (d.mod === "usun") pewne(b, f); else f(); }
});
function pokaz() {
  var h = location.hash.slice(1), v = h.replace(/^z-/, ""), m; if (["lista", "dodaj", "corobic", "pomoc"].indexOf(v) < 0) v = "lista";
  if ((m = h.match(/^o=([\w-]+)$/))) { v = "jedno"; karta(m[1]); } else if ((m = h.match(/^moje=([\w-]+)\.(\w+)$/))) { v = "moje"; MOJ = [m[1], m[2]]; moje("info"); } else if ((m = h.match(/^mod=(\w+)$/))) { v = "mod"; MK = m[1]; mod(); }
  ["lista", "jedno", "dodaj", "corobic", "moje", "mod", "pomoc"].forEach(function (x) { $(x).hidden = x !== v; });
  document.querySelectorAll("nav button").forEach(function (b) { if (b.dataset.v === (v === "jedno" ? "lista" : v)) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
}
document.querySelectorAll("[data-rys]").forEach(function (x) { x.outerHTML = RYS[x.dataset.rys]; });
addEventListener("hashchange", pokaz); lista(); pokaz(); wczytaj();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js");
