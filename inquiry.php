<?php
/**
 * Booking inquiry. Posts from the site forms land here and deliver to
 * matt@mesquitedj.co through Google Workspace SMTP.
 *
 * This host cannot open the domain MX on port 25, Hostinger mail() can report
 * success while dropping mail for the same domain, and FormSubmit is not a
 * reliable handoff from this server. Authenticated SMTP on port 465 is
 * reachable, so delivery uses that and reports success only after Gmail
 * accepts the message.
 *
 * Credentials live in mail-config.php beside this file. That file is not in git.
 */

const RECIPIENT = 'matt@mesquitedj.co';
const CONFIG_FILE = __DIR__ . '/mail-config.php';

const EVENT_TYPES = [
    'Country wedding',
    'Wedding',
    'Private party',
    'Corporate',
    'Holiday party',
    'Other',
];

function wants_json(): bool
{
    $accept = $_SERVER['HTTP_ACCEPT'] ?? '';
    return strpos($accept, 'application/json') !== false;
}

function respond(int $status, array $body): void
{
    http_response_code($status);
    if (wants_json()) {
        header('Content-Type: application/json; charset=UTF-8');
        echo json_encode($body);
        return;
    }
    header('Content-Type: text/html; charset=UTF-8');
    if ($status >= 400) {
        echo '<!doctype html><title>Inquiry not sent</title><p>That inquiry did not send. Email <a href="mailto:matt@mesquitedj.co">matt@mesquitedj.co</a>.</p>';
        return;
    }
    echo '<!doctype html><title>Inquiry sent</title><p>Got it. I will write you back within 24 hours. <a href="/contact/">Back</a></p>';
}

function line(string $key, int $max): string
{
    $value = isset($_POST[$key]) ? (string) $_POST[$key] : '';
    $value = str_replace(["\r", "\n"], ' ', $value);
    $value = trim($value);
    if (strlen($value) > $max) {
        $value = substr($value, 0, $max);
    }
    return $value;
}

function header_safe(string $value): string
{
    return str_replace(["\r", "\n", '<', '>', '"'], '', $value);
}

function mail_config(): ?array
{
    if (!is_file(CONFIG_FILE)) {
        return null;
    }
    $config = require CONFIG_FILE;
    if (!is_array($config)) {
        return null;
    }
    $user = trim((string) ($config['username'] ?? ''));
    $pass = preg_replace('/\s+/', '', (string) ($config['password'] ?? '')) ?? '';
    if ($user === '' || $pass === '' || $pass === 'app-password-here') {
        return null;
    }
    return [
        'host' => trim((string) ($config['host'] ?? 'smtp.gmail.com')) ?: 'smtp.gmail.com',
        'port' => (int) ($config['port'] ?? 465) ?: 465,
        'username' => $user,
        'password' => $pass,
    ];
}

function smtp_read($fp): string
{
    $data = '';
    while (!feof($fp)) {
        $line = fgets($fp, 1024);
        if ($line === false) {
            break;
        }
        $data .= $line;
        if (isset($line[3]) && $line[3] === ' ') {
            break;
        }
    }
    return $data;
}

function smtp_code(string $response): int
{
    return (int) substr($response, 0, 3);
}

function smtp_cmd($fp, string $command, array $ok): bool
{
    if ($command !== '') {
        $written = fwrite($fp, $command . "\r\n");
        if ($written === false) {
            return false;
        }
    }
    return in_array(smtp_code(smtp_read($fp)), $ok, true);
}

function smtp_send(array $config, string $subject, string $body, string $replyName, string $replyEmail): bool
{
    $target = 'ssl://' . $config['host'] . ':' . $config['port'];
    $errno = 0;
    $errstr = '';
    $fp = @stream_socket_client($target, $errno, $errstr, 15, STREAM_CLIENT_CONNECT);
    if ($fp === false) {
        return false;
    }
    stream_set_timeout($fp, 15);

    $fail = static function () use ($fp): bool {
        fclose($fp);
        return false;
    };

    if (!smtp_cmd($fp, '', [220])) {
        return $fail();
    }
    if (!smtp_cmd($fp, 'EHLO mesquitedj.co', [250])) {
        return $fail();
    }
    if (!smtp_cmd($fp, 'AUTH LOGIN', [334])) {
        return $fail();
    }
    if (!smtp_cmd($fp, base64_encode($config['username']), [334])) {
        return $fail();
    }
    if (!smtp_cmd($fp, base64_encode($config['password']), [235])) {
        return $fail();
    }

    $from = $config['username'];
    if (!smtp_cmd($fp, 'MAIL FROM:<' . $from . '>', [250])) {
        return $fail();
    }
    if (!smtp_cmd($fp, 'RCPT TO:<' . RECIPIENT . '>', [250, 251])) {
        return $fail();
    }
    if (!smtp_cmd($fp, 'DATA', [354])) {
        return $fail();
    }

    $reply = header_safe($replyName) . ' <' . header_safe($replyEmail) . '>';
    $encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
    $messageId = sprintf('<%s@mesquitedj.co>', bin2hex(random_bytes(12)));
    $headers = [
        'Date: ' . date('r'),
        'Message-ID: ' . $messageId,
        'From: Mesquite DJ Co <' . $from . '>',
        'To: ' . RECIPIENT,
        'Reply-To: ' . $reply,
        'Subject: ' . $encodedSubject,
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: 8bit',
    ];

    $payload = implode("\r\n", $headers) . "\r\n\r\n" . str_replace(["\r\n", "\r", "\n"], "\r\n", $body);
    $lines = explode("\r\n", $payload);
    foreach ($lines as $i => $lineText) {
        if (isset($lineText[0]) && $lineText[0] === '.') {
            $lines[$i] = '.' . $lineText;
        }
    }
    $written = fwrite($fp, implode("\r\n", $lines) . "\r\n.\r\n");
    if ($written === false || smtp_code(smtp_read($fp)) !== 250) {
        return $fail();
    }

    smtp_cmd($fp, 'QUIT', [221, 250]);
    fclose($fp);
    return true;
}

function deliver_inquiry(string $subject, string $body, string $replyName, string $replyEmail): bool
{
    $config = mail_config();
    if ($config === null) {
        return false;
    }
    return smtp_send($config, $subject, $body, $replyName, $replyEmail);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, ['ok' => false, 'error' => 'method']);
    exit;
}

// Honeypot. Pretend success so bots do not retry.
if (trim((string) ($_POST['_gotcha'] ?? '')) !== '') {
    respond(200, ['ok' => true]);
    exit;
}

$name = line('name', 120);
$email = line('email', 200);
$phone = line('phone', 40);
$date = line('event-date', 20);
$venue = line('venue', 160);
$type = line('event-type', 80);
$guests = line('guest-count', 6);
$message = isset($_POST['message']) ? (string) $_POST['message'] : '';
$message = str_replace("\r\n", "\n", $message);
$message = str_replace("\r", "\n", $message);
$message = trim($message);
if (strlen($message) > 4000) {
    $message = substr($message, 0, 4000);
}

$digits = preg_replace('/\D/', '', $phone) ?? '';
$valid = $name !== ''
    && filter_var($email, FILTER_VALIDATE_EMAIL)
    && strlen($digits) >= 10
    && strlen($digits) <= 15
    && preg_match('/^\d{4}-\d{2}-\d{2}$/', $date) === 1
    && $venue !== ''
    && in_array($type, EVENT_TYPES, true)
    && ctype_digit($guests)
    && (int) $guests >= 1
    && $message !== '';

if (!$valid) {
    respond(422, ['ok' => false, 'error' => 'invalid']);
    exit;
}

$subject = line('_subject', 120);
if ($subject === '') {
    $subject = 'Mesquite DJ Co date inquiry';
}

$body = "New date inquiry from mesquitedj.co\n\n"
    . "Name: {$name}\n"
    . "Email: {$email}\n"
    . "Phone: {$phone}\n"
    . "Event date: {$date}\n"
    . "Venue or city: {$venue}\n"
    . "Event type: {$type}\n"
    . "Guest count: {$guests}\n\n"
    . "Message:\n{$message}\n";

set_time_limit(40);

// The live forms deliver through FormSubmit in the browser. This endpoint
// stays available for a direct post, and it must not report success unless
// mail was actually accepted.
$sent = deliver_inquiry($subject, $body, $name, $email);
if (!$sent) {
    respond(502, ['ok' => false, 'error' => 'mail']);
    exit;
}

respond(200, ['ok' => true]);
