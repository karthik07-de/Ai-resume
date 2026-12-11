from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas

def create_test_resume():
    c = canvas.Canvas("backend/test_resume.pdf", pagesize=letter)
    width, height = letter
    
    # Title
    c.setFont("Helvetica-Bold", 16)
    c.drawString(100, height - 50, "John Doe")
    
    # Contact
    c.setFont("Helvetica", 10)
    c.drawString(100, height - 70, "Email: john.doe@email.com | Phone: (555) 123-4567")
    c.drawString(100, height - 85, "Location: San Francisco, CA | LinkedIn: linkedin.com/in/johndoe")
    
    # Summary
    c.setFont("Helvetica-Bold", 12)
    c.drawString(100, height - 120, "SUMMARY")
    c.setFont("Helvetica", 10)
    c.drawString(100, height - 140, "Software Engineer with 3 years of experience in full-stack development.")
    
    # Education
    c.setFont("Helvetica-Bold", 12)
    c.drawString(100, height - 175, "EDUCATION")
    c.setFont("Helvetica", 10)
    c.drawString(100, height - 195, "Bachelor of Science in Computer Science")
    c.drawString(100, height - 210, "University of California - 2019-2023 | GPA: 3.8/4.0")
    
    # Skills
    c.setFont("Helvetica-Bold", 12)
    c.drawString(100, height - 245, "SKILLS")
    c.setFont("Helvetica", 10)
    c.drawString(100, height - 265, "Languages: Python, JavaScript, TypeScript, Java")
    c.drawString(100, height - 280, "Frameworks: React, Node.js, Django, FastAPI")
    c.drawString(100, height - 295, "Databases: PostgreSQL, MongoDB")
    c.drawString(100, height - 310, "Tools: Git, Docker, AWS")
    
    # Experience
    c.setFont("Helvetica-Bold", 12)
    c.drawString(100, height - 345, "EXPERIENCE")
    c.setFont("Helvetica-Bold", 10)
    c.drawString(100, height - 365, "Software Engineer | Tech Company Inc. | Jan 2023 - Present")
    c.setFont("Helvetica", 10)
    c.drawString(100, height - 380, "- Developed REST APIs using Python and FastAPI")
    c.drawString(100, height - 395, "- Built responsive web applications with React and TypeScript")
    c.drawString(100, height - 410, "- Implemented CI/CD pipelines reducing deployment time by 40%")
    
    # Projects
    c.setFont("Helvetica-Bold", 12)
    c.drawString(100, height - 445, "PROJECTS")
    c.setFont("Helvetica-Bold", 10)
    c.drawString(100, height - 465, "E-commerce Platform - React, Node.js, PostgreSQL")
    c.setFont("Helvetica", 10)
    c.drawString(100, height - 480, "- Built full-stack e-commerce application with payment integration")
    c.drawString(100, height - 495, "- Optimized database queries improving performance by 35%")
    
    # Certifications
    c.setFont("Helvetica-Bold", 12)
    c.drawString(100, height - 530, "CERTIFICATIONS")
    c.setFont("Helvetica", 10)
    c.drawString(100, height - 550, "- AWS Certified Developer Associate")
    
    c.save()
    print("✅ Test resume PDF created successfully!")

if __name__ == "__main__":
    try:
        create_test_resume()
    except ImportError:
        print("reportlab not installed, using pypdf to create a simple PDF...")
        # Fallback: just copy the text file with .pdf extension for testing
        import shutil
        shutil.copy("backend/test_sample_resume.txt", "backend/test_resume_text.pdf")
        print("✅ Created simple test file")
