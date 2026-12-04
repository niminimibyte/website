// Noisy Moves order alerts: paste this into a new Google Apps Script project
// (script.google.com) signed in as the Gmail account that should send and get
// the alerts. Deploy > New deployment > Web app, "Execute as: Me",
// "Who has access: Anyone". Put the /exec URL in the Supabase secret
// ORDER_ALERT_URL.
//
// It only ever emails the account that owns the script, so the URL can't be
// used to send mail to anyone else.
function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  var me = Session.getEffectiveUser().getEmail();
  var subject = String(data.subject || "New order").slice(0, 200);
  var options = { htmlBody: String(data.html || ""), name: "Noisy Moves orders" };
  if (data.replyTo) options.replyTo = String(data.replyTo);
  GmailApp.sendEmail(me, subject, String(data.text || ""), options);
  return ContentService.createTextOutput("sent");
}

// Run this once from the editor (select testAlert, click Run) to allow Gmail
// access and check that an email arrives.
function testAlert() {
  GmailApp.sendEmail(Session.getEffectiveUser().getEmail(), "Noisy Moves order alerts are set up",
    "New orders on noisymoves.com will arrive like this.", { name: "Noisy Moves orders" });
}
