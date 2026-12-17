<?php
/**
 * Booking inquiry. Posts from the site forms land here and email matt@mesquitedj.co.
 * Mail for this domain is Google Workspace. Hostinger mail() can report success
 * while dropping messages addressed to the same domain, so delivery goes through
 * FormSubmit, which sends the note to that inbox.
 */

const RECIPIENT = 'matt@mesquitedj.co';
const DELIVER_URL = 'https://formsubmit.co/ajax/matt@mesquitedj.co';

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

function deliver_inquiry(array $fields): bool
{
    $payload = json_encode($fields);
    if ($payload === false) {
        return false;
    }

    $headers = [
        'Content-Type: application/json',
        'Accept: application/json',
        'Origin: https://mesquitedj.co',
        'Referer: https://mesquitedj.co/contact/',
    ];

    $raw = false;
    if (function_exists('curl_init')) {
        $ch = curl_init(DELIVER_URL);
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HTTPHEADER => $headers,
            CURLOPT_POSTFIELDS => $payload,
            CURLOPT_TIMEOUT => 25,
        ]);
        $raw = curl_exec($ch);
        curl_close($ch);
    } else {
        $context = stream_context_create([
            'http' => [
                'method' => 'POST',
                'header' => implode("\r\n", $headers),
                'content' => $payload,
                'timeout' => 25,
                'ignore_errors' => true,
            ],
        ]);
        $raw = @file_get_contents(DELIVER_URL, false, $context);
    }

    if (!is_string($raw) || $raw === '') {
        return false;
    }

    $data = json_decode($raw, true);
    return is_array($data) && isset($data['success']) && (string) $data['success'] === 'true';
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

$sent = deliver_inquiry([
    'name' => $name,
    'email' => $email,
    'phone' => $phone,
    'event_date' => $date,
    'venue' => $venue,
    'event_type' => $type,
    'guest_count' => $guests,
    'message' => $message,
    '_subject' => $subject,
    '_replyto' => $email,
    '_template' => 'table',
    '_captcha' => 'false',
]);

if (!$sent) {
    respond(502, ['ok' => false, 'error' => 'mail']);
    exit;
}

respond(200, ['ok' => true]);
