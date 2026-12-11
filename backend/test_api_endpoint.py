import requests
import json

BASE_URL = "http://localhost:8000"

def test_full_workflow():
    print("Testing Full API Workflow...")
    print("=" * 50)
    
    # 1. Health Check
    print("\n1. Testing Health Endpoint...")
    response = requests.get(f"{BASE_URL}/health")
    print(f"   Status: {response.status_code}")
    print(f"   Response: {response.json()}")
    
    # 2. Register User
    print("\n2. Testing User Registration...")
    user_data = {
        "name": "Test User",
        "email": f"test{hash('test')}@example.com",
        "password": "Password123"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/api/auth/register", json=user_data)
        if response.status_code == 201:
            auth = response.json()
            token = auth["token"]
            user_id = auth["user"]["id"]
            print(f"   ✅ User registered successfully!")
            print(f"   User ID: {user_id}")
            print(f"   Token: {token[:20]}...")
        elif response.status_code == 409:
            # User already exists, try login
            print("   User exists, trying login...")
            response = requests.post(f"{BASE_URL}/api/auth/login", json={
                "email": user_data["email"],
                "password": user_data["password"]
            })
            auth = response.json()
            token = auth["token"]
            user_id = auth["user"]["id"]
            print(f"   ✅ Logged in successfully!")
        else:
            print(f"   ❌ Registration failed: {response.status_code}")
            print(f"   {response.text}")
            return
    except Exception as e:
        print(f"   ❌ Error: {str(e)}")
        return
    
    # 3. Test Resume Analysis
    print("\n3. Testing Resume Analysis...")
    headers = {"Authorization": f"Bearer {token}"}
    
    # Create a simple text file to upload
    files = {
        'file': ('test_resume.txt', open('backend/test_resume.txt', 'rb'), 'text/plain')
    }
    data = {
        'targetRole': 'Software Engineer',
        'jobDescription': 'Looking for a software engineer with Python and React experience'
    }
    
    try:
        print("   Uploading resume and requesting analysis...")
        print("   (This may take 10-30 seconds...)")
        response = requests.post(
            f"{BASE_URL}/api/resumes/analyze",
            headers=headers,
            files=files,
            data=data,
            timeout=90
        )
        
        if response.status_code == 200:
            analysis = response.json()
            print(f"   ✅ Analysis completed!")
            print(f"\n   Results:")
            print(f"   - Resume ID: {analysis['id']}")
            print(f"   - Overall Score: {analysis['score']}/100")
            print(f"   - File Name: {analysis['fileName']}")
            print(f"   - Target Role: {analysis['targetRole']}")
            print(f"   - Skills Matched: {len(analysis['matchedSkills'])}")
            print(f"   - Missing Skills: {len(analysis['missingSkills'])}")
            print(f"   - Recommendations: {len(analysis['recommendations'])}")
            
            resume_id = analysis['id']
            
            # 4. Test Resume Retrieval
            print("\n4. Testing Resume Retrieval...")
            response = requests.get(f"{BASE_URL}/api/resumes/{resume_id}", headers=headers)
            if response.status_code == 200:
                print(f"   ✅ Resume retrieved successfully!")
            else:
                print(f"   ❌ Failed to retrieve: {response.status_code}")
            
            # 5. Test Resume List
            print("\n5. Testing Resume List...")
            response = requests.get(f"{BASE_URL}/api/resumes", headers=headers)
            if response.status_code == 200:
                resumes = response.json()
                print(f"   ✅ Found {len(resumes)} resume(s) in history")
            else:
                print(f"   ❌ Failed to list: {response.status_code}")
                
        else:
            print(f"   ❌ Analysis failed: {response.status_code}")
            print(f"   Error: {response.text}")
            
    except requests.exceptions.Timeout:
        print(f"   ⏱️  Request timed out (but analysis might be processing)")
    except Exception as e:
        print(f"   ❌ Error: {str(e)}")
        import traceback
        traceback.print_exc()
    finally:
        files['file'][1].close()
    
    print("\n" + "=" * 50)
    print("✅ Workflow Test Complete!")

if __name__ == "__main__":
    test_full_workflow()
