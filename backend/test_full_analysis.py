import os
import json
import urllib.request
from dotenv import load_dotenv
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent
load_dotenv(BACKEND_DIR / ".env")

def test_resume_analysis():
    api_key = os.getenv("GEMINI_API_KEY")
    model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    
    # Read sample resume
    with open(BACKEND_DIR / "test_sample_resume.txt", "r") as f:
        resume_text = f.read()
    
    print("Testing Resume Analysis with Gemini AI...")
    print(f"Model: {model}")
    print(f"Resume length: {len(resume_text)} characters")
    print("-" * 50)
    
    # Create the prompt similar to your main.py
    prompt = f"""Evaluate the resume for the target role. Return one JSON object only, matching this exact shape:
{{
  "score": 0,
  "breakdown": [{{"label":"Content Quality & Impact","score":0,"detail":""}},{{"label":"Technical Skills Alignment","score":0,"detail":""}},{{"label":"ATS Parse Rate & Format","score":0,"detail":""}},{{"label":"Experience & Projects Depth","score":0,"detail":""}}],
  "extracted": {{
    "name":"","email":"","phone":"","location":"","linkedin":null,"github":null,
    "education":[{{"degree":"","institution":"","period":"","score":null}}],
    "skills":[{{"name":"","category":"language","required":false}}],
    "projects":[{{"name":"","tech":"","bullets":[],"improvedDescription":null}}],
    "experience":[{{"role":"","organization":"","period":"","bullets":[]}}],
    "certifications":[]
  }},
  "matchedSkills": [],
  "missingSkills": [{{"name":"","demand":"medium"}}],
  "strengths": [],
  "improvements": [],
  "atsChecklist": [{{"label":"","passed":false,"detail":""}}],
  "recommendations": [{{"title":"","priority":"medium","detail":""}}]
}}

Use only evidence explicitly present in the resume. Scores are 0-100. Keep recommendations practical.

Target role: Software Engineer
Job description: Not provided
Resume text:
{resume_text}
"""
    
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    
    payload = {
        "contents": [{
            "parts": [{"text": prompt}]
        }],
        "generationConfig": {
            "responseMimeType": "application/json",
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
        print("Sending request to Gemini AI...")
        with urllib.request.urlopen(request, timeout=60) as response:
            result = json.loads(response.read())
            response_text = result["candidates"][0]["content"]["parts"][0]["text"]
            
            # Parse the JSON response
            analysis = json.loads(response_text)
            
            print("✅ SUCCESS: Resume analysis completed!")
            print("=" * 50)
            print(f"Overall Score: {analysis['score']}/100")
            print(f"\nBreakdown:")
            for item in analysis['breakdown']:
                print(f"  - {item['label']}: {item['score']}/100")
            
            print(f"\nExtracted Name: {analysis['extracted']['name']}")
            print(f"Extracted Email: {analysis['extracted']['email']}")
            print(f"Skills Found: {len(analysis['extracted']['skills'])}")
            print(f"Experience Entries: {len(analysis['extracted']['experience'])}")
            
            print(f"\nStrengths ({len(analysis['strengths'])}):")
            for strength in analysis['strengths'][:3]:
                print(f"  ✓ {strength}")
            
            print(f"\nImprovements ({len(analysis['improvements'])}):")
            for improvement in analysis['improvements'][:3]:
                print(f"  • {improvement}")
            
            print(f"\nRecommendations ({len(analysis['recommendations'])}):")
            for rec in analysis['recommendations'][:3]:
                print(f"  → [{rec['priority'].upper()}] {rec['title']}")
            
            return True
            
    except urllib.error.HTTPError as e:
        error_body = e.read().decode('utf-8')
        print(f"❌ HTTP ERROR {e.code}: {e.reason}")
        print(f"Details: {error_body}")
        return False
        
    except Exception as e:
        print(f"❌ ERROR: {str(e)}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    test_resume_analysis()
