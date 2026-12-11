import os
import json
import urllib.request
from dotenv import load_dotenv
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent
load_dotenv(BACKEND_DIR / ".env")

def test_gemini_api():
    api_key = os.getenv("GEMINI_API_KEY")
    model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    
    print(f"Testing Gemini API...")
    print(f"API Key: {api_key[:10]}...{api_key[-4:] if api_key else 'NOT FOUND'}")
    print(f"Model: {model}")
    print("-" * 50)
    
    if not api_key:
        print("❌ ERROR: GEMINI_API_KEY not found in .env file")
        return False
    
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    
    payload = {
        "contents": [{
            "parts": [{"text": "Say 'API is working!' if you can read this."}]
        }],
        "generationConfig": {
            "temperature": 0.2,
        }
    }
    
    request = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": api_key
        },
        method="POST"
    )
    
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            result = json.loads(response.read())
            response_text = result["candidates"][0]["content"]["parts"][0]["text"]
            print(f"✅ SUCCESS: Gemini API is working!")
            print(f"Response: {response_text}")
            return True
            
    except urllib.error.HTTPError as e:
        error_body = e.read().decode('utf-8')
        print(f"❌ HTTP ERROR {e.code}: {e.reason}")
        print(f"Details: {error_body}")
        return False
        
    except Exception as e:
        print(f"❌ ERROR: {str(e)}")
        return False

if __name__ == "__main__":
    test_gemini_api()
