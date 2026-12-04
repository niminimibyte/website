// Noisy Moves order alerts. Emails new paid orders on noisymoves.com to the
// account that owns this script (and only that account).
// Deployed as a web app (Execute as: Me, Who has access: Anyone); its /exec URL
// is the Supabase secret ORDER_ALERT_URL. Source: supabase/order-alert/Code.gs

// Run once from the editor to allow Gmail access and send a test email.
function testAlert() {
  GmailApp.sendEmail(Session.getEffectiveUser().getEmail(), "Noisy Moves order alerts are set up",
    "New orders on noisymoves.com will arrive like this.", { name: "Noisy Moves orders" });
}

function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  var me = Session.getEffectiveUser().getEmail();
  var subject = String(data.subject || "New order").slice(0, 200);
  var options = { htmlBody: String(data.html || ""), name: "Noisy Moves orders" };
  if (data.replyTo) options.replyTo = String(data.replyTo);
  GmailApp.sendEmail(me, subject, String(data.text || ""), options);
  return ContentService.createTextOutput("sent");
}
