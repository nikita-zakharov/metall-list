<?php

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    http_response_code(405);
    exit;
}

$body = file_get_contents('php://input', false, null, 0, 8193);
if ($body === false || strlen($body) > 8192) {
    http_response_code(413);
    exit;
}

$data = json_decode($body, true);
$phone = $data['phone'] ?? '';
$details = $data['details'] ?? '';

if (!is_string($phone) || !preg_match('/\A\+7[0-9]{10}\z/', $phone)
    || !is_string($details) || strlen($details) > 6000) {
    http_response_code(400);
    exit;
}

$to = 'ser.zah70@mail.ru';
$subject = '=?UTF-8?B?' . base64_encode('Заявка с сайта Металл-лист') . '?=';
$message = "Телефон: {$phone}\n\nЧто требуется:\n" . trim($details);
$headers = "MIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8";

http_response_code(mail($to, $subject, $message, $headers) ? 204 : 500);
