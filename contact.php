<?php

if ($_SERVER["REQUEST_METHOD"] == "POST") {

    // Get form data
    $name = htmlspecialchars($_POST['Name']);
    $email = htmlspecialchars($_POST['Email']);
    $phone = htmlspecialchars($_POST['phone']);
    $message = htmlspecialchars($_POST['message']);

    // Your email where you want to receive messages
    $to = "anusuya3992@gmail.com";

    // Email subject
    $subject = "New Contact Form Message - EvyGo";

    // Email content
    $body = "You have received a new message:\n\n";
    $body .= "Name: " . $name . "\n";
    $body .= "Email: " . $email . "\n";
    $body .= "Phone: " . $phone . "\n\n";
    $body .= "Message:\n" . $message;

    // Email headers
    $headers = "From: " . $email;

    // Send mail
    if (mail($to, $subject, $body, $headers)) {
        // echo "success";
        header("Location: thank-you.html");
exit();
    } else {
        echo "error";
    }
}
?>