<?php
/**
 * Booking inquiry. Forms POST here. This script validates, then hands the
 * note to a Google Apps Script web app that emails matt@mesquitedj.co.
 *
 * Git-only Hostinger deploys: the Apps Script URL lives in inquiry-config.php,
 * which is safe to commit (no password). Hostinger mail(), port 25 MX, and
 * FormSubmit are not used. Success is reported only after the Apps Script
 * returns {"ok":true}. The page script must not fake success.
 */

const RECIPIENT = 'matt@mesquitedj.co';
const CONFIG_FILE = __DIR__ . '/inquiry-config.php';
const URL_PLACEHOLDER = 'YOUR_APPS_SCRIPT_WEB_APP_URL';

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

function apps_script_url(): string
{
    if (!is_readable(CONFIG_FILE)) {
        return '';
    }
    $config = include CONFIG_FILE;
    if (!is_array($config)) {
        return '';
    }
    $url = trim((string) ($config['apps_script_url'] ?? ''));
    if ($url === '' || $url === URL_PLACEHOLDER) {
        return '';
    }
    if (!preg_match('#^https://script\.google\.com/.+/exec$#', $url)) {
        return '';
    }
    return $url;
}

function apps_script_deliver(string $url, array $payload): bool
{
    if (!function_exists('curl_init')) {
        return false;
    }

    $ch = curl_init($url);
    $opts = [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => json_encode($payload),
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/json',
            'Accept: application/json',
        ],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_MAXREDIRS => 8,
        CURLOPT_TIMEOUT => 25,
    ];
    if (defined('CURLPROTO_HTTPS')) {
        $opts[CURLOPT_PROTOCOLS] = CURLPROTO_HTTPS;
        $opts[CURLOPT_REDIR_PROTOCOLS] = CURLPROTO_HTTPS;
    }
    curl_setopt_array($ch, $opts);
    $raw = curl_exec($ch);
    $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if ($raw === false || $code < 200 || $code >= 300) {
        return false;
    }
    $data = json_decode($raw, true);
    return is_array($data) && !empty($data['ok']);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, ['ok' => false, 'error' => 'method']);
    exit;
}

// Honeypot. Pretend success so bots do not retry. Real visitors never fill this.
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

$url = apps_script_url();
if ($url === '') {
    respond(503, ['ok' => false, 'error' => 'config']);
    exit;
}

$sent = apps_script_deliver($url, [
    'name' => $name,
    'email' => $email,
    'phone' => $phone,
    'event-date' => $date,
    'venue' => $venue,
    'event-type' => $type,
    'guest-count' => $guests,
    'message' => $message,
    '_subject' => $subject,
]);
if (!$sent) {
    respond(502, ['ok' => false, 'error' => 'mail']);
    exit;
}

respond(200, ['ok' => true]);
