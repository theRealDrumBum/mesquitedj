<?php
header('Content-Type: application/json; charset=UTF-8');
header('X-Robots-Tag: noindex');

function probe_tcp(string $host, int $port): array
{
    $started = microtime(true);
    $errno = 0;
    $errstr = '';
    $fp = @stream_socket_client('tcp://' . $host . ':' . $port, $errno, $errstr, 8, STREAM_CLIENT_CONNECT);
    $ok = $fp !== false;
    if ($fp !== false) {
        fclose($fp);
    }
    return [
        'ok' => $ok,
        'ms' => (int) round((microtime(true) - $started) * 1000),
        'error' => $ok ? '' : $errstr,
    ];
}

function probe_http(string $url, ?string $body = null): array
{
    $started = microtime(true);
    $ch = curl_init($url);
    $headers = ['Accept: application/json'];
    $opts = [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 20,
        CURLOPT_HTTPHEADER => $headers,
    ];
    if ($body !== null) {
        $opts[CURLOPT_POST] = true;
        $opts[CURLOPT_POSTFIELDS] = $body;
        $headers[] = 'Content-Type: application/json';
        $headers[] = 'Origin: https://mesquitedj.co';
        $headers[] = 'Referer: https://mesquitedj.co/contact/';
        $opts[CURLOPT_HTTPHEADER] = $headers;
    } else {
        $opts[CURLOPT_NOBODY] = true;
    }
    curl_setopt_array($ch, $opts);
    $raw = curl_exec($ch);
    $result = [
        'http' => curl_getinfo($ch, CURLINFO_HTTP_CODE),
        'error' => curl_error($ch),
        'ms' => (int) round((microtime(true) - $started) * 1000),
        'body' => is_string($raw) ? substr($raw, 0, 240) : '',
    ];
    curl_close($ch);
    return $result;
}

echo json_encode([
    'mx25' => probe_tcp('smtp.google.com', 25),
    'gmail587' => probe_tcp('smtp.gmail.com', 587),
    'gmail465' => probe_tcp('smtp.gmail.com', 465),
    'formsubmit_head' => probe_http('https://formsubmit.co/'),
    'formsubmit_post' => probe_http(
        'https://formsubmit.co/ajax/matt@mesquitedj.co',
        json_encode([
            'name' => 'Form Delivery Test',
            'message' => 'Hostinger outbound check. Please ignore.',
            '_subject' => 'Mesquite DJ Co outbound check',
            '_captcha' => 'false',
        ])
    ),
], JSON_UNESCAPED_SLASHES);
