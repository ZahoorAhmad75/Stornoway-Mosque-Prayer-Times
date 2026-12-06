/* =====================================================================
   Stornoway Mosque - Prayer Times  (script.js)

   Is file mein website ki SARI functionality hai. Hissay ye hain:
     1. CONFIG    - location aur namaz ke hisab ki settings
     2. JAMAAT    - jamaat ke times ke QAIDE (Fajr +30 min, Zuhr 1/2 baje ...)
     3. JUMAH     - Jumah ki jamaat ka time (BST mein 2:00, GMT mein 1:00)
     4. ASTRONOMY - suraj ki position se namaz shuru hone ka waqt nikalna
     5. HIJRI     - Islamic date, Ramadan aur Eid
     6. UI        - screen par aaj ka din, agli namaz, monthly table
     7. PDF       - month ka PDF banana, Download aur Share; Donations ke Copy buttons
     8. START     - sab kuch shuru karna

   Is file mein HTML ka structure nahi hai (wo index.html mein hai)
   aur styling bhi nahi hai (wo style.css mein hai).
   ===================================================================== */


/* ======================= 1. CONFIG =======================
   Ye wo "settings" hain jin par poora hisab chalta hai.
   Inko ek jagah rakhne ka faida: kabhi kuch badalna ho to sirf yahan badlein. */

// Stornoway ki location (latitude = shumal/junoob, longitude = mashriq/maghrib).
// Suraj ke nikalne/doobne ka waqt location par depend karta hai.
// Na hota to times kisi aur shehar ke ban jate.
const LAT = 58.2094, LNG = -6.3862;

// Timezone: "Europe/London" se browser khud GMT/BST (garmiyon ka waqt) sambhal leta hai.
// Na hota to times ghalat ek ghanta aage/peechay ho sakte the.
const TZ = 'Europe/London';

// Fajr aur Isha ke liye suraj horizon ke neeche kitne degree par ho (Muslim World League).
const FAJR_ANGLE = 18, ISHA_ANGLE = 17;

// Asr ka tareeqa: 2 = Hanafi (parchayi apne se do guna), 1 = Shafi.
const ASR_FACTOR = 2;


/* ======================= 2. JAMAAT =======================
   Jamaat ka time masjid mein namaz KHARI hone ka waqt hai. Ye "Beginning" (namaz shuru hone
   ka waqt) se alag hota hai. Stornoway masjid ke jamaat ke qaide ye hain:

     Fajr    = Beginning + 30 minute
     Zuhr    = jab tak ghari garmiyon ke waqt (BST) par hai: 2:00 (Zuhr beginning 1 baje ke baad)
               jab ghari sardiyon ke waqt (GMT) par aa jaye: 1:00 (Zuhr beginning 12 baje ke baad)
               (UK mein ghari March ke aakhir mein ek ghanta aage aur October ke aakhir mein
               ek ghanta peechay hoti hai; code ye tabdeeli khud pehchan leta hai)
     Asr     = Beginning + 15 minute
     Maghrib = Beginning ke barabar (yani Sunset par hi)
     Isha    = Beginning + 15 minute

   Qaide badalne hon to sirf yahan neeche ke number badalein:
   Na hota (yani qaide code mein bikhre hote) to har jagah dhoondh kar badalna parta. */

const FAJR_DELAY = 30;                  // Fajr jamaat: Beginning ke kitne minute baad
const ASR_DELAY  = 15;                  // Asr jamaat: Beginning ke kitne minute baad
const ISHA_DELAY = 15;                  // Isha jamaat: Beginning ke kitne minute baad
const ZUHR_GMT = '1:00';                // Zuhr jamaat jab ghari sardiyon ke waqt (GMT) par ho
const ZUHR_BST = '2:00';                // Zuhr jamaat jab ghari garmiyon ke waqt (BST) par ho

// Kya is waqt (Date) UK mein garmiyon ka waqt (BST) chal raha hai?
// Browser ko timezone Europe/London mein waqt ka naam poochte hain: garmiyon mein "BST", sardiyon mein "GMT".
// Faida: ghari badalne ki tareekhein (jo har saal badalti hain, jaise 29 Mar 2026, 25 Oct 2026) hamein
// khud likhni nahi partin; browser ko wo pehle se pata hoti hain.
// Na hota to mahine ya tareekh se andaza lagana parta aur clock change ke aas-paas ke dinon mein
// jamaat ka time beginning se pehle (ghalat) aa sakta tha.
function isBST(dt){
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, timeZoneName: 'short' }).formatToParts(dt);
  const zone = parts.find(p => p.type === 'timeZoneName');
  return !!zone && zone.value === 'BST';
}

// Kisi bhi time (Date) mein "n" minute jorh kar naya Date deta hai (purana nahi badalta).
// 60000 = ek minute ke milli-second. Na hota to har jagah minute ka hisab khud likhna parta.
const addMinutes = (dt, n) => new Date(dt.getTime() + n * 60000);

// Ek din ke saare jamaat times wapis deta hai.
//   t = us din ke Beginning times (getTimes ka natija)
// Wapis: { fajr, dhuhr, asr, maghrib, isha } - sab "6:15" jaise text mein.
// Kyun ek function: Prayer Information, Next Salaah, monthly table aur PDF sab yahin se leti hain,
// is liye sab jagah hamesha ek jaise times aate hain.
// Na hota to jamaat ke qaide Prayer Information, Next Salaah, table aur PDF mein alag alag jagah likhne parte, aur ek jagah badal kar doosri jagah badalna bhool jate.
function jamaatFor(t){
  return {
    fajr:    fmt12(addMinutes(t.fajr, FAJR_DELAY)),
    dhuhr:   isBST(t.dhuhr) ? ZUHR_BST : ZUHR_GMT,        // BST mein 2:00, GMT mein 1:00
    asr:     fmt12(addMinutes(t.asr, ASR_DELAY)),
    maghrib: fmt12(t.maghrib),                          // Maghrib jamaat = Sunset
    isha:    fmt12(addMinutes(t.isha, ISHA_DELAY))
  };
}


/* ======================= 3. JUMAH =======================
   Jumah ki jamaat ka time, Zuhr ki tarah ghari ke hisab se:
     garmiyon ka waqt (BST)  -> 2:00   (March ke aakhir se October ke aakhir tak)
     sardiyon ka waqt (GMT)  -> 1:00   (October ke aakhir se March ke aakhir tak)
   Ghari badalne ki tareekhein har saal badalti hain, is liye code unhein khud pehchanta hai
   (upar section 2 ka isBST function). Time badalna ho to sirf neeche ke do text badalein. */

const JUMAH_GMT = '1:00';     // Jumah jamaat jab ghari sardiyon ke waqt (GMT) par ho
const JUMAH_BST = '2:00';     // Jumah jamaat jab ghari garmiyon ke waqt (BST) par ho

// Us din (saal y, mahina m, tareekh d) Jumah ki jamaat ka time kya hoga?
// Hum us din ki dopahar (12 baje) dekhte hain ke UK mein BST chal raha hai ya GMT.
// Dopahar isliye: ghari raat ko (subah 1-2 baje) badalti hai, to dopahar tak naya waqt lagu ho chuka hota hai.
// Na hota to clock change wale din ka time ghalat ho sakta tha.
function jumahOn(y, m, d){
  const noon = new Date(Date.UTC(y, m - 1, d, 12));
  return isBST(noon) ? JUMAH_BST : JUMAH_GMT;
}

// Aane wale Jumah ki tareekh (agar aaj Jumah hai to aaj ki). Wapis: {y, m, d}.
// Kyun: mahine ke aakhir mein agla Jumah naye mahine mein aa sakta hai, aur tareekh
// ghari badalne ki tareekh ke aar-paar ho to time badal jata hai.
// Na hota to mahine ya clock change ke aar paar (jaise 31 October ko) agle Jumah ka time ghalat dikhta.
function nextFriday(){
  const { y, m, d } = londonParts();
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();   // 0 = Sunday ... 5 = Friday
  const daysToFriday = (5 - weekday + 7) % 7;                    // Friday tak kitne din baqi
  const f = new Date(Date.UTC(y, m - 1, d + daysToFriday));
  return { y: f.getUTCFullYear(), m: f.getUTCMonth() + 1, d: f.getUTCDate() };
}


/* ======================= 4. ASTRONOMY =======================
   Yahan namaz SHURU hone ka waqt (Beginning) suraj ki position se nikala jata hai.
   Ye hisab har saal ke liye chalta hai, koi table yaad rakhne ki zaroorat nahi.
   Na hota to Beginning ke times har din ke liye khud likhne parte. */

const DEG = Math.PI / 180;                         // degree ko radian mein badalne ka number

// Degree mein kaam karne wale chhote helper (sine, cosine, tan ... degree lete hain):
// Kyun: Math.sin/cos/tan radian mein kaam karte hain, jabke hum degree mein sochte hain (jaise Fajr ka 18 degree). Ye chhote function degree ko khud badal dete hain. Na hota to har jagah degree * PI / 180 likhna parta aur ghalti ka khatra rehta. (Neeche ke teen darc... function ulta hisab karte hain: number se degree.)
const dsin = d => Math.sin(d * DEG), dcos = d => Math.cos(d * DEG), dtan = d => Math.tan(d * DEG);
const darcsin = x => Math.asin(x) / DEG;
const darccos = x => Math.acos(Math.max(-1, Math.min(1, x))) / DEG;   // max/min: number -1..1 se bahar na jaye
const darctan2 = (y, x) => Math.atan2(y, x) / DEG;

// Ghante ko 0..24 ke andar rakhta hai (jaise 25.5 -> 1.5). Waqt 24 ghante se bahar nahi ja sakta.
// Kyun: hisab se kabhi 25.5 ya -1 ghante nikal aate hain; ye unhein 0 se 24 ke andar le aata hai. Na hota to waqt 'agle din' ka ya manfi (negative) ban jata aur screen par ghalat dikhta.
function fixHour(a){ a = a - 24 * Math.floor(a / 24); return a < 0 ? a + 24 : a; }
// Angle ko 0..360 ke andar rakhta hai.
// Kyun: suraj ke angle ko 0 se 360 degree ke andar rakhta hai. Na hota to bade/manfi angle se hisab ghalat ho jata.
function fixAngle(a){ a = a - 360 * Math.floor(a / 360); return a < 0 ? a + 360 : a; }

// Date ko "Julian day" number mein badalta hai (khagoliyat mein din ginne ka standard tareeqa).
// Suraj ki position nikalne ke liye din ek number mein chahiye hota hai.
// Kyun: suraj ki position nikalne ke liye tareekh ek hi number mein chahiye. Na hota to suraj ka hisab shuru hi nahi ho sakta.
function julian(y, m, d){
  if (m <= 2){ y -= 1; m += 12; }
  const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
}

// Us din suraj kahan hai: "decl" (suraj ka zameen ki line se jhukao) aur "eqt" (waqt ka chhota farq).
// Na hota to Fajr, Sunrise, Zuhr, Asr, Sunset aur Isha, kisi ka bhi waqt nahi nikalta (sab isi par tika hai).
function sunPosition(jd){
  const D = jd - 2451545.0;                                  // 1 Jan 2000 se kitne din guzre
  const g = fixAngle(357.529 + 0.98560028 * D);              // suraj ke gird zameen ke chakkar ki position
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * dsin(g) + 0.020 * dsin(2 * g));   // suraj ki asal longitude
  const e = 23.439 - 0.00000036 * D;                         // zameen ka jhukao
  const RA = fixHour(darctan2(dcos(e) * dsin(L), dcos(L)) / 15);
  const eqt = q / 15 - RA;
  const decl = darcsin(dsin(e) * dsin(L));
  return { decl, eqt };
}

// "Suraj horizon se 'angle' degree neeche ho" - ye halat dopahar se kitne ghante door hoti hai.
// Fajr/Isha/Sunrise/Sunset sab isi se nikalte hain. Agar suraj itna neeche kabhi nahi jata
// (Scotland ki garmiyon ki chhoti raatein) to null wapis hota hai.
// Na hota to Fajr, Sunrise, Sunset aur Isha ke liye alag alag formula likhne parte.
function hourAngle(angle, lat, decl){
  const val = (-dsin(angle) - dsin(lat) * dsin(decl)) / (dcos(lat) * dcos(decl));
  if (val > 1 || val < -1) return null;
  return darccos(val) / 15;
}

// Asr ke liye wahi hisab, lekin parchayi ki lambai (ASR_FACTOR) ke hisab se.
// Na hota to Asr ka waqt (Hanafi: parchayi apne se do guna) nahi nikalta.
function asrHourAngle(factor, lat, decl){
  const A = darctan2(1, factor + dtan(Math.abs(lat - decl)));
  const val = (dsin(A) - dsin(lat) * dsin(decl)) / (dcos(lat) * dcos(decl));
  if (val > 1 || val < -1) return null;
  return darccos(val) / 15;
}

// Ghante (jaise 13.5) ko asli Date (1:30 pm) mein badalta hai.
// Na hota to ghante ka number (jaise 13.5) screen par time ke taur par dikhaya nahi ja sakta.
function toDate(y, m, d, hours){
  hours = fixHour(hours);
  return new Date(Date.UTC(y, m - 1, d, 0, 0, 0) + hours * 3600000);
}

// SAB SE ZAROORI FUNCTION: kisi din ke namaz ke Beginning times nikalta hai.
// Wapis deta hai: fajr, sunrise, dhuhr, asr, maghrib (= sunset), isha.
// Na hota to koi bhi namaz ka waqt nahi milta; poori website isi function par chalti hai.
function getTimes(y, m, d){
  const jd = julian(y, m, d) + 0.5 - (LNG / 360);
  const { decl, eqt } = sunPosition(jd);
  const noon = fixHour(12 - eqt) - LNG / 15;                 // suraj ka asal dopahar (UTC mein)
  const hSun  = hourAngle(0.833, LAT, decl);                 // 0.833 = suraj ke nikalne/doobne ka angle
  const hFajr = hourAngle(FAJR_ANGLE, LAT, decl);
  const hIsha = hourAngle(ISHA_ANGLE, LAT, decl);
  const hAsr  = asrHourAngle(ASR_FACTOR, LAT, decl);

  const sunrise = hSun != null ? noon - hSun : noon - 6;
  const sunset  = hSun != null ? noon + hSun : noon + 6;
  const dayLen  = 24 - (sunset - sunrise);                   // raat kitni lambi hai

  // Scotland mein garmiyon mein suraj Fajr/Isha wale angle tak neeche jata hi nahi (hFajr null).
  // Tab "angle-based" tareeqa: raat ka hissa le kar Fajr/Isha nikalte hain. Na hota to garmiyon mein
  // Fajr/Isha ka time ban hi nahi pata (error ata).
  const fajr = hFajr != null ? noon - hFajr : sunrise - (FAJR_ANGLE / 60) * dayLen;
  const isha = hIsha != null ? noon + hIsha : sunset + (ISHA_ANGLE / 60) * dayLen;
  const asr  = hAsr  != null ? noon + hAsr  : noon + 3.5;

  return {
    fajr: toDate(y, m, d, fajr),
    sunrise: toDate(y, m, d, sunrise),
    dhuhr: toDate(y, m, d, noon + 0.05),                     // dopahar ke 3 minute baad (zawal ke baad)
    asr: toDate(y, m, d, asr),
    maghrib: toDate(y, m, d, sunset),                        // Maghrib = Sunset
    isha: toDate(y, m, d, isha)
  };
}

// Abhi UK mein kya tareekh hai: {y: saal, m: mahina, d: din}.
// Kyun: user ka computer/phone kisi aur mulk ke time par ho sakta hai, lekin website ko
//       hamesha UK ki tareekh chahiye. Na hota to aaj ka din ghalat highlight ho sakta tha.
function londonParts(){
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
  const o = {};
  f.formatToParts(new Date()).forEach(x => o[x.type] = x.value);
  return { y: +o.year, m: +o.month, d: +o.day };
}


/* ======================= 5. HIJRI (andaza) =======================
   English date ko Islamic (Hijri) date mein badalta hai, aur Ramadan / Eid wale din pehchanta hai.
   Ye "tabular" andaza hai; asal chand dekhne se 1 din ka farq ho sakta hai.
   Kaam: Ramadan aur Eid ki rows ko table mein alag rang dena aur upar Hijri date dikhana. */

// English date -> "Julian Day Number" (din ginti)
// Na hota to Hijri tareekh nahi ban sakti (ye pehla qadam hai).
function gregorianToJDN(y, m, d){
  const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
}
// Din ginti -> Hijri {year, month, day}
// Na hota to Hijri tareekh, Ramadan aur Eid ki pehchan nahi ho sakti.
function jdnToHijri(jdn){
  let l = jdn - 1948440 + 10632;
  let n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  let j = (Math.floor((10985 - l) / 5316)) * (Math.floor((50 * l) / 17719)) + (Math.floor(l / 5670)) * (Math.floor((43 * l) / 15238));
  l = l - (Math.floor((30 - j) / 15)) * (Math.floor((17719 * j) / 50)) - (Math.floor(j / 16)) * (Math.floor((15238 * j) / 43)) + 29;
  const month = Math.floor((24 * l) / 709), day = l - Math.floor((709 * month) / 24), year = 30 * n + j - 30;
  return { year, month, day };
}
// Dono ko jorh kar: English date se seedha Hijri date
// Kyun: upar ke do function ko ek saath jorta hai taake baqi code ek hi naam se Hijri date le sake. Na hota to har jagah dono function alag alag bulane parte.
function getHijri(y, m, d){ return jdnToHijri(gregorianToJDN(y, m, d)); }

// Kya ye din Ramadan ya Eid ka hai? Wapis deta hai type = 'ramadan' | 'eid' | null
// Table ki row ko isi type ka CSS class milta hai (rang alag karne ke liye).
// Na hota to Ramadan aur Eid ke din table mein alag rang mein nahi dikhte.
function islamicMarker(y, m, d){
  const h = getHijri(y, m, d);
  let type = null;
  if (h.month === 9) type = 'ramadan';                                        // 9wan mahina = Ramadan
  if (h.month === 10 && h.day >= 1 && h.day <= 3) type = 'eid';               // Eid-ul-Fitr: 1-3 Shawwal
  if (h.month === 12 && h.day >= 10 && h.day <= 12) type = 'eid';             // Eid-ul-Adha: 10-12 Dhu al-Hijjah
  return { type };
}


/* ======================= 6. UI (screen par dikhana) ======================= */

// Chhota shortcut: $('abc') ka matlab document.getElementById('abc') (HTML ka element dhoondna).
const $ = id => document.getElementById(id);

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const HIJRI_MONTHS = ['Muharram','Safar',"Rabi' al-Awwal","Rabi' al-Thani",'Jumada al-Ula','Jumada al-Thani','Rajab',"Sha'ban",'Ramadan','Shawwal',"Dhu al-Qi'dah",'Dhu al-Hijjah'];

// Panch namazein: [code mein naam, screen par naam]. Sunrise yahan nahi, wo namaz nahi hai.
const PRAYERS = [['fajr','Fajr'],['dhuhr','Zuhr'],['asr','Asr'],['maghrib','Maghrib'],['isha','Isha']];

const year = londonParts().y;                 // is saal ka number (table isi saal ki dates se banta hai)
let selMonth = londonParts().m - 1;           // abhi kaun sa mahina selected hai (0 = January). Shuru mein aaj ka mahina.

// Time ko 12-ghante format mein likhta hai, am/pm ke bina (jaise 6:33).
// Na hota to browser time 24 ghante ya am/pm ke saath dikhata (jaise 13:15), jabke masjid ke format mein 1:15 likha hota hai.
function fmt12(dt){
  return dt.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: TZ })
           .replace(/\s?[ap]m/i, '');
}

// Khali value ki jagah "-" dikhata hai (taake screen par khali jagah na rahe).
// Na hota to khali value par screen par kuch nahi dikhta (khali jagah), aur user ko samajh nahi aata ke time maujood nahi.
const jam = v => v || '-';

// ---- Prayer Information (aaj ka din) ----
// Aaj ki tareekh, current namaz ki highlight, Beginning/Jamaat ki rows, Sunrise aur Sunset bharta hai.
// Na hota to Prayer Information box khali rehta (aaj ka din, times, current namaz ki highlight kuch nahi aata).
function showToday(){
  const { y, m, d } = londonParts();
  const t  = getTimes(y, m, d);               // aaj ke Beginning times (calculated)
  const jm = jamaatFor(t);                    // aaj ke Jamaat times (qaidon ke mutabiq, section 2)
  const now = new Date();
  const h = getHijri(y, m, d);

  $('todayDate').textContent =
    now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ })
    + ' | ' + h.day + ' ' + HIJRI_MONTHS[h.month - 1] + ' ' + h.year + ' AH';

  // Abhi kaun si namaz ka waqt chal raha hai? Jis namaz ka time guzar chuka aur agli nahi aayi, wahi "current".
  let current = null;
  PRAYERS.forEach(([key]) => { if (now >= t[key]) current = key; });
  if (now < t.fajr) current = 'isha';         // Fajr se pehle abhi pichli Isha ka waqt hai

  // Sunrise ke baad Fajr ka waqt khatam: koi row yellow nahi hogi,
  // aur agli namaz (Zuhr) ki row par sirf sunehri border aayegi (class "upcoming").
  let upcoming = null;
  if (now >= t.sunrise && now < t.dhuhr){ current = null; upcoming = 'dhuhr'; }

  // Panch rows banao: [Beginning time | namaz ka naam | Jamaat time]
  $('todayBody').innerHTML = PRAYERS.map(([key, name]) =>
    `<tr class="${key === current ? 'now' : (key === upcoming ? 'upcoming' : '')}">`
    + `<td>${fmt12(t[key])}</td><td class="pname">${name}</td><td>${jm[key]}</td></tr>`
  ).join('');

  $('sunRise').textContent = fmt12(t.sunrise);  // Sunrise: calculated
  $('sunset').textContent  = fmt12(t.maghrib);  // Sunset: calculated (Maghrib ka Beginning time sunset hi hota hai)
  showNext();                                   // Next Salaah wala box bhi saath update karo
}

// ---- Next Salaah (agli namaz) ----
let nextTime = null;                            // agli namaz kab shuru hogi (countdown isi tak chalta hai)

// Na hota to Next Salaah box aur countdown kaam nahi karte.
function showNext(){
  const now = new Date();
  let { y, m, d } = londonParts();
  let t = getTimes(y, m, d);

  // Aaj ki pehli namaz dhoondo jiska time abhi aaya nahi.
  let next = PRAYERS.find(([key]) => now < t[key]);

  // Isha ke baad aaj ki koi namaz baqi nahi: agli namaz KAL ki Fajr hai.
  if (!next){
    const tm = new Date(Date.UTC(y, m - 1, d + 1));
    y = tm.getUTCFullYear(); m = tm.getUTCMonth() + 1; d = tm.getUTCDate();
    t = getTimes(y, m, d);
    next = PRAYERS[0];
  }

  const [key, name] = next;
  const jm = jamaatFor(t);
  nextTime = t[key];
  $('nextName').textContent   = name;                 // namaz ka naam
  $('nextBegin').textContent  = fmt12(t[key]);        // shuru hone ka time
  $('nextJamaat').textContent = jm[key];              // jamaat ka time
  const fri = nextFriday();                           // agla Jumah kis tareekh ko hai
  $('nextJumah').textContent  = jumahOn(fri.y, fri.m, fri.d);   // us din Jumah ki jamaat ka time
}

// ---- Monthly table ----

// Table ki columns ke number (0 = Date, 1 = Fajr ... 11 = Isha jamaat).
// In columns ke times laal (red) dikhaye jate hain: Sunset (5) aur paanchon Jamaat (7 se 11).
const RED_COLUMNS = [5, 7, 8, 9, 10, 11];

// Ek mahine ki saari rows ka DATA tayyar karta hai (abhi screen par kuch nahi dikhata).
// Kyun alag function: ek hi data screen ki table AUR PDF dono mein use hota hai.
//   Isse dono hamesha bilkul ek jaise rehte hain. Na hota to code do jagah likhna parta
//   aur ek jagah badalne par doosri jagah purana rah jata.
// Har row: { cls: 'today'|'ramadan'|'eid'|'', cells: [12 texts] }
function monthRows(idx){
  const today = londonParts();
  const numDays = new Date(year, idx + 1, 0).getDate();     // is mahine mein kitne din hain
  const rows = [];
  for (let d = 1; d <= numDays; d++){
    const t  = getTimes(year, idx + 1, d);                  // Beginning (calculated)
    const jm = jamaatFor(t);                                // Jamaat (qaidon ke mutabiq)
    const type = islamicMarker(year, idx + 1, d).type;      // Ramadan / Eid / kuch nahi
    const isToday = today.y === year && today.m === idx + 1 && today.d === d;
    const weekday = new Date(year, idx, d).toLocaleDateString('en-GB', { weekday: 'short' });
    rows.push({
      cls: isToday ? 'today' : (type || ''),
      cells: [
        d + ' ' + weekday,                                   // 0  Date
        fmt12(t.fajr), fmt12(t.sunrise), fmt12(t.dhuhr),     // 1-3  Fajr, Sunrise, Zuhr  (Beginning)
        fmt12(t.asr), fmt12(t.maghrib), fmt12(t.isha),       // 4-6  Asr, Sunset, Isha    (Beginning)
        jm.fajr, jm.dhuhr, jm.asr, jm.maghrib, jm.isha       // 7-11 Jamaat times
      ]
    });
  }
  return rows;
}

// Chune hue mahine (idx: 0 = January) ki table screen par dikhata hai.
// Na hota to mahine ka button dabane par table nahi badalti.
function showMonth(idx){
  selMonth = idx;
  // Selected mahine ke button ko "active" (sunehri) karo, baqi se hata do.
  [...$('months').children].forEach((b, i) => b.classList.toggle('active', i === idx));
  $('monthTitle').textContent = MONTHS[idx] + ' Prayer';

  // monthRows ka data HTML rows (<tr>) mein badlo. Red columns ko class "red" milta hai.
  $('monthBody').innerHTML = monthRows(idx).map(r =>
    `<tr class="${r.cls}">`
    + r.cells.map((txt, ci) => `<td${RED_COLUMNS.includes(ci) ? ' class="red"' : ''}>${txt}</td>`).join('')
    + `</tr>`
  ).join('');
}

// Barah month ke buttons code se banao (HTML mein 12 baar likhne ki zaroorat nahi).
MONTHS.forEach((name, idx) => {
  const b = document.createElement('div');
  b.className = 'month-btn';
  b.textContent = name;
  b.onclick = () => showMonth(idx);              // button dabane par wo mahina dikhao
  $('months').appendChild(b);
});

// ---- Clock aur Countdown (har second update) ----
// Na hota to countdown mein 5 second '5' likha aata, '05' nahi, aur ankre idhar udhar hilte rehte.
const pad = n => String(n).padStart(2, '0');     // 5 -> "05" (do ankon mein)

// Na hota to ghari aur countdown ruk jate (sirf page khulte waqt ek baar dikhte, phir badalte nahi).
function tick(){
  const now = new Date();
  // Live ghari: 12 ghante + AM/PM
  $('clock').textContent = now.toLocaleTimeString('en-GB',
    { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true, timeZone: TZ }).toUpperCase();

  if (!nextTime) return;
  const left = Math.floor((nextTime - now) / 1000);          // agli namaz mein kitne second baqi
  if (left <= 0){ showToday(); return; }                     // time ho gaya: sab dobara set karo
  $('countdown').textContent =
    pad(Math.floor(left / 3600)) + ':' + pad(Math.floor(left % 3600 / 60)) + ':' + pad(left % 60);
}


/* ======================= 7. PDF, DOWNLOAD aur SHARE =======================
   Yahan chune hue mahine ki table ka PDF banta hai.
   PDF bananey ke liye koi bahar ki library nahi li, taake website internet ke bina bhi
   chale aur code samajhna aasan rahe. PDF asal mein ek text file hoti hai jis mein
   "yahan rectangle banao, yahan ye likho" jaisi hidayat hoti hain; hum wahi likhte hain. */

// Text ki andaza se chaurai (points mein). Center/right ke liye zaroori hai.
// Har harf ki chaurai thori thori alag hoti hai; yahan digits, ':' aur capitals ka andaza hai
// (times mein zyada tar digits aur ':' hote hain, is liye farq nazar nahi aata).
// Na hota to PDF mein lafz beech ya daayen taraf theek se nahi baithte (khane ke andar idhar udhar ho jate).
function textWidth(str, size, bold){
  let w = 0;
  for (const ch of String(str)){
    if (ch >= '0' && ch <= '9') w += 556;
    else if (ch === ':' || ch === ' ' || ch === '.') w += 278;
    else if (ch === '-') w += 333;
    else if (ch >= 'A' && ch <= 'Z') w += 667;
    else w += 520;
  }
  return w / 1000 * size * (bold ? 1.05 : 1);
}

// Mahine ki Jumah jamaat ka chhota jumla, PDF ki sarkhi ke samne likhne ke liye.
// Agar mahine ke darmiyan time badalta hai (jis mahine ghari badalti hai: March aur October), to dono time likhta hai:
//   "Jumah Jamaat: 2:00 (till 24 Oct), 1:00 (from 25 Oct)"
// Na hota to PDF mein Jumah ka sirf ek time dikhta jo us mahine ke aadhay hisse mein ghalat hota.
function jumahNote(idx){
  const numDays = new Date(year, idx + 1, 0).getDate();
  const mon = MONTHS[idx].slice(0, 3);                         // "Oct" jaisa chhota naam
  const first = jumahOn(year, idx + 1, 1);                           // mahine ke pehle din ka Jumah time
  for (let d = 2; d <= numDays; d++){
    const tm = jumahOn(year, idx + 1, d);
    if (tm !== first) return `Jumah Jamaat: ${first} (till ${d - 1} ${mon}), ${tm} (from ${d} ${mon})`;
  }
  return `Jumah Jamaat: ${first}`;
}

// Chune hue mahine (idx) ka PDF banata hai aur "Blob" (file ka data) wapis deta hai.
// Na hota to Download aur Share ke liye PDF banti hi nahi.
function buildPdf(idx){
  const W = 842, H = 595, M = 24;               // A4 landscape ka size (points) aur kinare ka khali hissa
  const ops = [];                               // PDF ki hidayaat (drawing commands) yahan jama hongi

  // Rang: '#d32f2f' -> PDF ka format "0.827 0.184 0.184" (har rang 0 se 1 ke beech)
  const pdfColor = hex => [1, 3, 5].map(i => (parseInt(hex.substr(i, 2), 16) / 255).toFixed(3)).join(' ');
  // PDF mein neeche se naapte hain, hum upar se sochte hain; ye usay ulat deta hai.
  const yy = y => (H - y).toFixed(2);
  // PDF ke text mein ( ) \ ki khaas manaahi hai aur sirf seedhe (ASCII) harf chalte hain.
  const esc = s => String(s).replace(/[^\x20-\x7E]/g, '?').replace(/([\\()])/g, '\\$1');

  function rect(x, y, w, h, fill){              // bhara hua dibba
    ops.push(`${pdfColor(fill)} rg ${x.toFixed(2)} ${yy(y + h)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  }
  function box(x, y, w, h, stroke){             // sirf kinara (border)
    ops.push(`${pdfColor(stroke)} RG 0.5 w ${x.toFixed(2)} ${yy(y + h)} ${w.toFixed(2)} ${h.toFixed(2)} re S`);
  }
  function text(str, x, y, size, bold, color, align){   // text likhna (F2 = bold font, F1 = normal)
    const wd = textWidth(str, size, bold);
    const px = align === 'center' ? x - wd / 2 : align === 'right' ? x - wd : x;
    ops.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${pdfColor(color)} rg ${px.toFixed(2)} ${yy(y)} Td (${esc(str)}) Tj ET`);
  }
  // Ek khana: rang + border + beech mein text
  function cell(x, y, w, h, str, o){
    rect(x, y, w, h, o.fill);
    box(x, y, w, h, '#8b4513');
    text(str, x + w / 2, y + h / 2 + o.size * 0.35, o.size, o.bold, o.color || '#111111', 'center');
  }

  // Columns: pehla (Date) thora chaura, baqi 11 barabar.
  const dateW = 76, colW = (W - 2 * M - dateW) / 11;
  const colX = i => i === 0 ? M : M + dateW + (i - 1) * colW;     // column i kahan se shuru hota hai
  const colWid = i => i === 0 ? dateW : colW;

  // --- Sarkhi (title) ---
  text(`Stornoway Mosque - ${MONTHS[idx]} ${year} Prayer Times`, M, 34, 16, true, '#347a39', 'left');
  text('Isle of Lewis, Outer Hebrides, Scotland  |  Times shown in UK local time', M, 48, 8, false, '#555555', 'left');
  text(jumahNote(idx), W - M, 34, 10, true, '#8b4513', 'right');   // Jumah ki jamaat ka time (sarkhi ke samne)

  // --- Table ki do header rows ---
  const top = 58, hh = 16;
  cell(M, top, dateW, hh * 2, 'Date', { fill: '#fdf8ec', bold: true, size: 9 });
  cell(colX(1), top, colW * 6, hh, 'Beginning', { fill: '#8b4513', color: '#ffffff', bold: true, size: 10 });
  cell(colX(7), top, colW * 5, hh, 'Jamaat', { fill: '#a5d6a7', bold: true, size: 10 });
  ['Fajr', 'Sunrise', 'Zuhr', 'Asr', 'Sunset', 'Isha', 'Fajr', 'Zuhr', 'Asr', 'Maghrib', 'Isha']
    .forEach((s, i) => cell(colX(i + 1), top + hh, colW, hh, s, { fill: i < 6 ? '#fdf8ec' : '#c8e6c9', bold: true, size: 9 }));

  // --- Table ki rows (wohi data jo screen par hai) ---
  const rh = 14.5, y0 = top + hh * 2;
  const FILLS = { today: '#ffcf1a', ramadan: '#f5e3a8', eid: '#d9c2ee' };   // aaj, Ramadan, Eid ke rang
  monthRows(idx).forEach((r, ri) => {
    const y = y0 + ri * rh;
    const fill = FILLS[r.cls] || '#ffffff';
    r.cells.forEach((str, ci) => {
      const isRed = RED_COLUMNS.includes(ci);
      let color = isRed ? '#d32f2f' : '#111111';
      if (r.cls === 'today') color = isRed ? '#ff1a1a' : '#0b3fae';        // aaj ki row: neela / chamakta laal
      cell(colX(ci), y, colWid(ci), rh, str, { fill, color, size: 8.5, bold: r.cls === 'today' });
    });
  });
  text('Beginning times are calculated. Jamaat: Fajr +30 min, Zuhr 2:00 (BST) / 1:00 (GMT), Asr +15 min, Maghrib at sunset, Isha +15 min.', M, H - 14, 7, false, '#555555', 'left');

  // --- PDF file ka dhancha jodna ---
  // Har cheez ek "object" hai: 1 Catalog, 2 Pages, 3 Page, 4 normal font, 5 bold font, 6 drawing.
  const content = ops.join('\n') + '\n';
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    `<< /Length ${content.length} >>\nstream\n${content}endstream`
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [];                            // har object file mein kahan hai (PDF reader ko ye pata hona chahiye)
  objs.forEach((o, i) => { offsets.push(pdf.length); pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = pdf.length;
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`
       + offsets.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([pdf], { type: 'application/pdf' });
}

// PDF ki file ka naam, jaise "Stornoway-Mosque-October-2026-Prayer-Times.pdf"
// Na hota to saari PDF ka naam 'download.pdf' jaisa aam hota aur pata na chalta ke kaun sa mahina hai.
const pdfName = idx => `Stornoway-Mosque-${MONTHS[idx]}-${year}-Prayer-Times.pdf`;

// File ko user ke computer/mobile mein save karta hai.
// Do tareeqe: 1) Claude ke page mein "downloads" ki ijazat se  2) aam website mein seedhi download link se.
// Aam website par pehla hissa chalta hi nahi (window.claude hota hi nahi), seedha doosra chalta hai.
// Na hota to Download button kuch save nahi karta, khaaskar Claude ke page mein jahan seedhi download link band hoti hai.
async function saveFile(blob, filename){
  if (window.claude && window.claude.use){
    try {
      const dl = await window.claude.use('downloads');
      if (dl){ await dl.save({ filename, data: blob }); return; }
    } catch (e) {
      if (e && e.code === 'declined') return;    // user ne khud "nahi" kaha: dobara na poochho
    }
  }
  const url = URL.createObjectURL(blob);         // blob ka ek waqti (temporary) pata
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;                         // "download" likha ho to browser file save karta hai, kholta nahi
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);   // yaadasht saaf karo
}

// Dabne ka asar (Share aur Download buttons): dabate hi button "neeche" hota hai aur chhorte hi wapis aata hai.
// Kyun: sirf CSS ka :active mobile par aksar nazar nahi aata ya itni tezi se guzar jata hai ke dikhta nahi.
//   Is liye dabate waqt class "pressed" lagate hain (style.css mein uska asar likha hai) aur chhorne ke baad
//   120 milli-second tak laga rehne dete hain, taake halka sa tap bhi saaf nazar aaye.
// Na hota to tap karne par button mein koi tabdeeli nazar na aati aur user ko shak hota ke dabaya ya nahi.
[$('shareBtn'), $('downloadBtn')].forEach(btn => {
  btn.addEventListener('pointerdown', () => btn.classList.add('pressed'));                 // ungli/mouse dabi
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev =>                              // ungli hati ya button se bahar gayi
    btn.addEventListener(ev, () => setTimeout(() => btn.classList.remove('pressed'), 120)));
});

// Download button: chune hue mahine ka PDF save karo.
// Na hota to Download button dabane par kuch nahi hota.
$('downloadBtn').onclick = () => saveFile(buildPdf(selMonth), pdfName(selMonth));

// Share button: PDF file ko phone ke share menu (WhatsApp, Instagram, Bluetooth ...) mein bhejta hai.
// Browser ka "Web Share" tareeqa file bhi bhej sakta hai, lekin sirf mobile/kuch browsers mein.
// Agar share support nahi (aksar computer), to PDF download kar dete hain taake kaam phir bhi ho.
// Na hota to Share button dabane par kuch nahi hota.
$('shareBtn').onclick = async () => {
  const blob = buildPdf(selMonth);
  const name = pdfName(selMonth);
  const file = new File([blob], name, { type: 'application/pdf' });
  const title = 'Stornoway Mosque - ' + MONTHS[selMonth] + ' ' + year + ' prayer times';

  if (navigator.canShare && navigator.canShare({ files: [file] })){
    try {
      await navigator.share({ files: [file], title: title, text: title });   // share menu khulta hai
    } catch (e) {
      if (e.name !== 'AbortError') await saveFile(blob, name);   // user ne cancel kiya to kuch nahi, warna download
    }
  } else {
    await saveFile(blob, name);
    alert('Is browser mein seedha share nahi hota, is liye PDF download kar di gayi hai. Ab usay aap kahin bhi bhej sakte hain.');
  }
};


/* ======================= 7b. DONATIONS: COPY BUTTONS =======================
   Donations box ke "Copy" buttons: dabane par us row ki value (jaise Account No) copy ho jati hai,
   taake user bank app mein "paste" kar sake aur ghalat likhne ka khatra na rahe. */

// Text ko clipboard (copy ki jagah) mein rakhta hai.
// Pehle naya tareeqa (navigator.clipboard) try karta hai; wo na chale (purana browser ya ijazat nahi)
// to purana tareeqa: ek chhupa hua text-box bana kar usay "select" karke copy command chalata hai.
// Na hota to kuch browsers mein Copy button kuch na karta.
async function copyText(text){
  try {
    await navigator.clipboard.writeText(text);
  } catch (e) {
    const box = document.createElement('textarea');
    box.value = text;
    box.style.position = 'fixed';           // page ko hilaye bina
    box.style.opacity = '0';                // nazar na aaye
    document.body.appendChild(box);
    box.select();
    document.execCommand('copy');
    box.remove();
  }
}

// Har Copy button ko kaam sikhao. data-copy mein jo text likha hai wahi copy hota hai.
document.querySelectorAll('.copy-btn').forEach(btn => {
  btn.onclick = async () => {
    await copyText(btn.dataset.copy);
    const old = btn.textContent;            // purana likha hua text ("Copy") yaad rakho
    btn.textContent = 'Copied!';            // user ko pata chale ke copy ho gaya
    btn.classList.add('done');              // button sunehri ho jata hai (style.css mein .copy-btn.done)
    setTimeout(() => { btn.textContent = old; btn.classList.remove('done'); }, 1500);   // 1.5 second baad wapis
  };
});


/* ======================= 8. START =======================
   Page khulte hi ye lines chalti hain: sab kuch pehli baar screen par laga dete hain. */
// Footer ke copyright mein saal likhna. Saal "year" variable se aata hai (upar), is liye har naye saal khud badal jata hai.
// Na hota to har janwari mein footer ka saal haath se badalna parta.
$('copyYear').textContent = year;
showMonth(selMonth);                 // aaj ke mahine ki table
showToday();                         // Prayer Information aur Next Salaah
tick();                              // ghari aur countdown pehli baar
setInterval(tick, 1000);             // ghari aur countdown har 1 second baad
setInterval(showToday, 15000);       // current namaz ki highlight har 15 second baad dobara jaanchna
