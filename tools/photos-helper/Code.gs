/**
 * Kids Arcade — Google Photos helper (one tap, no sign-in on the kids' devices).
 * Runs on the parent's Google account and puts each upload in that kid's album
 * ("Nora's Creations 幼晴的作品" …). The games send {code, kid, name, mime, label, game, data(base64)}.
 *
 * One-time setup (about 5 minutes, on the Mac):
 *   1. https://script.google.com → New project → name it "Kids Arcade Photos".
 *      Paste this file into Code.gs.
 *   2. ⚙ Project Settings → tick "Show appsscript.json manifest file in editor".
 *      Open appsscript.json and replace it with the appsscript.json next to this file.
 *   3. ⚙ Project Settings → Google Cloud Platform (GCP) Project → Change project →
 *      project number 394910817371 (the arcade's Google project, where Photos is already on) → Set project.
 *   4. Choose the function "setup" and press Run → allow the permissions
 *      (if Google says "unverified app": Advanced → Go to Kids Arcade Photos).
 *   5. Deploy → New deployment → type "Web app" → Execute as: Me → Who has access: Anyone → Deploy.
 *      Copy the Web app URL (ends in /exec) and send it to Claude.
 * Then on each device (iPad, iPhone, Mac): tap ☁️ once, answer the parent math, type the parent code. Done for good.
 * The first code ever typed on any device becomes the parent code (kept in Script Properties, not in this file).
 * To change it: Project Settings → Script Properties → delete "code"; the next code typed becomes the new one.
 *
 * Important: in Google Cloud → Google Auth Platform → Audience, the app must be "In production"
 * (not "Testing"), or Google stops the helper after 7 days.
 */

var ALBUM = {
  nora: "Nora's Creations 幼晴的作品",
  lucas: "Lucas's Creations 陸晨的作品",
  milo: "Milo's Creations 洛明的作品"
};
var NAME = { nora: "Nora", lucas: "Lucas", milo: "Milo" };
var API = "https://photoslibrary.googleapis.com/v1/";

function setup() {
  // Running this once asks for the permissions and makes the three albums.
  Object.keys(ALBUM).forEach(function (k) { albumId_(k, false); });
  Logger.log("Ready. Albums made: " + Object.keys(PropertiesService.getScriptProperties().getProperties()).join(", "));
}

function doGet() { return out_({ ok: true, app: "kids-arcade-photos" }); }

function doPost(e) {
  try {
    var q = JSON.parse(e.postData.contents);
    var props = PropertiesService.getScriptProperties();
    var code = props.getProperty("code");
    if (!code && q.check && String(q.code).length >= 4) { props.setProperty("code", String(q.code)); code = String(q.code); }
    if (!code || String(q.code) !== code) return out_({ ok: false, error: "code" });
    if (q.check) return out_({ ok: true });
    if (q.token) {
      // big files (movies): hand the device a 1-hour Photos pass and the album ids; it uploads straight to Google Photos
      var albums = {};
      Object.keys(ALBUM).forEach(function (k) { albums[k] = albumId_(k, !!q.fresh); });
      return out_({ ok: true, token: ScriptApp.getOAuthToken(), albums: albums });
    }
    if (!ALBUM[q.kid]) return out_({ ok: false, error: "kid" });
    var blob = Utilities.newBlob(Utilities.base64Decode(q.data), q.mime || "image/png", q.name || "picture.png");
    var up = api_("uploads", {
      method: "post", contentType: "application/octet-stream", payload: blob.getBytes(),
      headers: { "X-Goog-Upload-Content-Type": blob.getContentType(), "X-Goog-Upload-Protocol": "raw" }
    });
    var token = up.getContentText();
    var desc = [q.label || q.name, q.game, NAME[q.kid]].filter(String).join(" · ").slice(0, 990);
    var res = create_(q.kid, token, q.name, desc, false);
    var st = ((res.newMediaItemResults || [{}])[0].status) || {};
    if (st.code) {
      // album may have been deleted in Google Photos: make a new one and retry once
      res = create_(q.kid, token, q.name, desc, true);
      st = ((res.newMediaItemResults || [{}])[0].status) || {};
      if (st.code) return out_({ ok: false, error: st.message || "create" });
    }
    return out_({ ok: true });
  } catch (err) {
    return out_({ ok: false, error: String(err).slice(0, 300) });
  }
}

function create_(kid, token, name, desc, fresh) {
  var r = api_("mediaItems:batchCreate", {
    method: "post", contentType: "application/json",
    payload: JSON.stringify({ albumId: albumId_(kid, fresh), newMediaItems: [{ description: desc, simpleMediaItem: { fileName: name, uploadToken: token } }] })
  });
  return JSON.parse(r.getContentText());
}

function albumId_(kid, fresh) {
  var props = PropertiesService.getScriptProperties();
  var id = !fresh && props.getProperty("album." + kid);
  if (id) return id;
  var page = "";
  do {
    var j = JSON.parse(api_("albums?pageSize=50&excludeNonAppCreatedData=true" + (page ? "&pageToken=" + page : ""), { method: "get" }).getContentText());
    var hit = (j.albums || []).filter(function (a) { return a.title === ALBUM[kid]; })[0];
    if (hit) { props.setProperty("album." + kid, hit.id); return hit.id; }
    page = j.nextPageToken || "";
  } while (page);
  var a = JSON.parse(api_("albums", { method: "post", contentType: "application/json", payload: JSON.stringify({ album: { title: ALBUM[kid] } }) }).getContentText());
  props.setProperty("album." + kid, a.id);
  return a.id;
}

function api_(path, opt) {
  opt.headers = opt.headers || {};
  opt.headers.Authorization = "Bearer " + ScriptApp.getOAuthToken();
  opt.muteHttpExceptions = true;
  var r = UrlFetchApp.fetch(API + path, opt);
  if (r.getResponseCode() >= 300) throw new Error("Photos " + r.getResponseCode() + ": " + r.getContentText().slice(0, 200));
  return r;
}

function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
