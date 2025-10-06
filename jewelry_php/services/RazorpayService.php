<?php
/**
 * Razorpay Payment Service
 * Handles Razorpay payment integration
 */

class RazorpayService {
    private $keyId;
    private $keySecret;
    private $apiUrl = 'https://api.razorpay.com/v1/';
    
    public function __construct() {
        $this->keyId = RAZORPAY_KEY_ID;
        $this->keySecret = RAZORPAY_SECRET_KEY;
        
        if (empty($this->keyId) || empty($this->keySecret)) {
            throw new Exception("Razorpay API keys not configured");
        }
    }
    
    /**
     * Create a payment order
     */
    public function createOrder(array $orderData): array {
        $data = [
            'amount' => $orderData['amount'] * 100, // Convert to paise
            'currency' => $orderData['currency'] ?? 'INR',
            'receipt' => $orderData['receipt'],
            'payment_capture' => 1
        ];
        
        if (isset($orderData['notes'])) {
            $data['notes'] = $orderData['notes'];
        }
        
        return $this->makeApiCall('orders', 'POST', $data);
    }
    
    /**
     * Fetch order details
     */
    public function getOrder(string $orderId): array {
        return $this->makeApiCall("orders/{$orderId}", 'GET');
    }
    
    /**
     * Verify payment signature
     */
    public function verifyPaymentSignature(array $attributes): bool {
        $expectedSignature = hash_hmac(
            'sha256',
            $attributes['razorpay_order_id'] . '|' . $attributes['razorpay_payment_id'],
            $this->keySecret
        );
        
        return hash_equals($expectedSignature, $attributes['razorpay_signature']);
    }
    
    /**
     * Fetch payment details
     */
    public function getPayment(string $paymentId): array {
        return $this->makeApiCall("payments/{$paymentId}", 'GET');
    }
    
    /**
     * Capture payment
     */
    public function capturePayment(string $paymentId, int $amount): array {
        $data = ['amount' => $amount];
        return $this->makeApiCall("payments/{$paymentId}/capture", 'POST', $data);
    }
    
    /**
     * Refund payment
     */
    public function refundPayment(string $paymentId, int $amount = null, array $notes = []): array {
        $data = ['notes' => $notes];
        if ($amount !== null) {
            $data['amount'] = $amount;
        }
        
        return $this->makeApiCall("payments/{$paymentId}/refund", 'POST', $data);
    }
    
    /**
     * Make API call to Razorpay
     */
    private function makeApiCall(string $endpoint, string $method = 'GET', array $data = []): array {
        $url = $this->apiUrl . $endpoint;
        
        $ch = curl_init();
        curl_setopt_array($ch, [
            CURLOPT_URL => $url,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HTTPAUTH => CURLAUTH_BASIC,
            CURLOPT_USERPWD => $this->keyId . ':' . $this->keySecret,
            CURLOPT_HTTPHEADER => [
                'Content-Type: application/json',
                'User-Agent: Jewelry-Store-PHP/1.0'
            ],
            CURLOPT_TIMEOUT => 30
        ]);
        
        if ($method === 'POST') {
            curl_setopt($ch, CURLOPT_POST, true);
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
        }
        
        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $error = curl_error($ch);
        curl_close($ch);
        
        if ($error) {
            throw new Exception("cURL error: " . $error);
        }
        
        $decodedResponse = json_decode($response, true);
        
        if ($httpCode >= 400) {
            $errorMessage = $decodedResponse['error']['description'] ?? 'Unknown error';
            throw new Exception("Razorpay API error: " . $errorMessage);
        }
        
        return $decodedResponse;
    }
}
?>