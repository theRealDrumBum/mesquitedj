/**
 * Mesquite DJ Co inquiry mailer.
 *
 * Paste this into a Google Apps Script project signed in as matt@mesquitedj.co.
 * Deploy as a web app: Execute as Me, Who has access Anyone.
 * Full clicks are in README.md under Booking form.
 *
 * This script emails matt@mesquitedj.co. It does not read a Hostinger file.
 */

var RECIPIENT = 'matt@mesquitedj.co';

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return json_({
    ok: false,
    service: 'mesquitedj-inquiry',
    error: 'POST only',
  });
}

function readBody_(e) {
  if (e && e.postData && e.postData.contents) {
    try {
      var parsed = JSON.parse(e.postData.contents);
      if (parsed && typeof parsed === 'object') {
        return parsed;
      }
    } catch (err) {}
  }
  return (e && e.parameter) ? e.parameter : {};
}

function str_(value, max) {
  var text = String(value == null ? '' : value).replace(/\r/g, ' ').replace(/\n/g, ' ');
  text = text.replace(/^\s+|\s+$/g, '');
  if (text.length > max) {
    text = text.substring(0, max);
  }
  return text;
}

function doPost(e) {
  try {
    var data = readBody_(e);

    if (str_(data._gotcha, 200) !== '') {
      return json_({ ok: true });
    }

    var name = str_(data.name, 120);
    var email = str_(data.email, 200);
    var phone = str_(data.phone, 40);
    var date = str_(data['event-date'] || data.event_date, 20);
    var venue = str_(data.venue, 160);
    var type = str_(data['event-type'] || data.event_type, 80);
    var guests = str_(data['guest-count'] || data.guest_count, 6);
    var message = String(data.message == null ? '' : data.message)
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n');
    message = message.replace(/^\s+|\s+$/g, '');
    if (message.length > 4000) {
      message = message.substring(0, 4000);
    }
    var subject = str_(data._subject, 120) || 'Mesquite DJ Co date inquiry';

    if (!name || !email || email.indexOf('@') < 1 || !phone || !date || !venue || !type || !guests || !message) {
      return json_({ ok: false, error: 'invalid' });
    }

    var body =
      'New date inquiry from mesquitedj.co\n\n' +
      'Name: ' + name + '\n' +
      'Email: ' + email + '\n' +
      'Phone: ' + phone + '\n' +
      'Event date: ' + date + '\n' +
      'Venue or city: ' + venue + '\n' +
      'Event type: ' + type + '\n' +
      'Guest count: ' + guests + '\n\n' +
      'Message:\n' + message + '\n';

    MailApp.sendEmail({
      to: RECIPIENT,
      replyTo: email,
      name: 'Mesquite DJ Co',
      subject: subject,
      body: body,
    });

    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: 'mail' });
  }
}
