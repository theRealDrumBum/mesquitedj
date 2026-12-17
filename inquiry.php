<?php
/**
 * Booking inquiry. Posts from the site forms land here and mail matt@mesquitedj.co.
 * Hostinger shared hosting: the mailbox must exist so PHP mail() can send as that address.
 */

const RECIPIENT = 'matt@mesquitedj.co';
const FROM = 'Mesquite DJ Co <matt@mesquitedj.co>';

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

$safeName = str_replace(['<', '>', '"'], '', $name);
$headers = implode("\r\n", [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'From: ' . FROM,
    'Reply-To: ' . $safeName . ' <' . $email . '>',
]);

$sent = mail(RECIPIENT, $subject, $body, $headers, '-f ' . RECIPIENT);
if (!$sent) {
    respond(500, ['ok' => false, 'error' => 'mail']);
    exit;
}

respond(200, ['ok' => true]);
