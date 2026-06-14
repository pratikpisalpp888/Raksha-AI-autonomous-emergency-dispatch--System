import httpx

url = 'http://127.0.0.1:8000/api/webhook/process-speech'
payload = {
    'SpeechResult': 'अभी मैं मुंबई, वैतरणी में हूँ, और मैंने देखा कि घर में आग लग गई है, मदद चाहिए!',
    'CallSid': 'test123',
    'From': '+919999999999'
}
resp = httpx.post(url, data=payload, timeout=30.0)
print('Status:', resp.status_code)
try:
    body = resp.text
except UnicodeDecodeError:
    body = resp.content.decode('utf-8', errors='replace')

with open('test_webhook_response.xml', 'w', encoding='utf-8') as f:
    f.write(body)
print('Response saved to test_webhook_response.xml')
