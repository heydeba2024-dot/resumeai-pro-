import os
import json
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

# Check for API key and warning if missing
API_KEY = os.getenv("OPENAI_API_KEY")
MODEL_NAME = os.getenv("OPENAI_MODEL")

# Set dynamic default model name if not set or OpenAI model is configured on Groq
if API_KEY and API_KEY.startswith("gsk_"):
    if not MODEL_NAME or MODEL_NAME.startswith("gpt"):
        MODEL_NAME = "llama-3.3-70b-versatile"
else:
    if not MODEL_NAME:
        MODEL_NAME = "gpt-4o-mini"

# Initialize client
client = None

def get_client():
    global client, MODEL_NAME
    # Reload env to capture runtime updates
    load_dotenv()
    key = os.getenv("OPENAI_API_KEY")
    model = os.getenv("OPENAI_MODEL")
    
    if not key:
        raise ValueError("OPENAI_API_KEY is not set. Please add it to your .env file.")
        
    base_url = "https://api.groq.com/openai/v1" if key.startswith("gsk_") else None
    client = OpenAI(api_key=key, base_url=base_url)
    
    if key.startswith("gsk_"):
        if not model or model.startswith("gpt"):
            MODEL_NAME = "llama-3.3-70b-versatile"
        else:
            MODEL_NAME = model
    else:
        if model:
            MODEL_NAME = model
        else:
            MODEL_NAME = "gpt-4o-mini"
        
    return client

def parse_resume_to_json(resume_text: str) -> dict:
    """Parse raw resume text into a structured JSON schema."""
    openai_client = get_client()
    
    prompt = f"""
    Analyze the following raw resume text and extract it into a structured JSON format matching the schema exactly.
    Make sure to extract contact details, professional summary, skills (categorized into technical and soft if possible), work experience, education, projects, certifications, and achievements.
    If a section is not present in the text, return an empty array or empty values for it.
    Do not invent information. Format the descriptions as bullet-pointed lists where appropriate.

    Raw Resume Text:
    ---
    {resume_text}
    ---

    Required JSON Output Schema:
    {{
      "name": "Full Name",
      "email": "Email Address",
      "phone": "Phone Number",
      "location": "Location (City, State / Country)",
      "website": "LinkedIn, GitHub, or Personal Website",
      "summary": "Professional Summary / Objective text",
      "skills": {{
        "technical": ["Skill 1", "Skill 2"],
        "soft": ["Soft Skill 1", "Soft Skill 2"]
      }},
      "experience": [
        {{
          "company": "Company Name",
          "position": "Job Title",
          "duration": "Start Date - End Date",
          "location": "City, State",
          "description": "Responsibilities and achievements (one bullet point per line)"
        }}
      ],
      "education": [
        {{
          "institution": "University / School Name",
          "degree": "Degree / Field of Study",
          "duration": "Graduation Date or Range",
          "description": "GPA, honors, or activities (optional)"
        }}
      ],
      "projects": [
        {{
          "name": "Project Name",
          "technologies": "Technologies used (comma separated)",
          "description": "Project details and achievements (bullet points)"
        }}
      ],
      "certifications": ["Certification Name 1", "Certification Name 2"],
      "achievements": ["Achievement 1", "Achievement 2"]
    }}
    """

    response = openai_client.chat.completions.create(
        model=MODEL_NAME,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": "You are a professional resume parser. You extract resume data into clean, structured JSON."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.1
    )
    
    return json.loads(response.choices[0].message.content)

def analyze_ats(resume_text: str) -> dict:
    """Analyze resume text and return detailed ATS metrics, keyword analysis, and suggestions."""
    openai_client = get_client()
    
    prompt = f"""
    Analyze the following resume text as an expert Applicant Tracking System (ATS) auditor and career coach.
    Provide a comprehensive audit including an ATS score (out of 100), key keyword identification, skills assessment, strengths, weaknesses, and concrete recommendations.
    
    Resume Text:
    ---
    {resume_text}
    ---

    Required JSON Output Schema:
    {{
      "score": 85, // Integer between 0 and 100
      "keyword_analysis": {{
        "identified": ["keyword1", "keyword2", "keyword3"], // Keywords found in the resume
        "missing": ["keyword4", "keyword5", "keyword6"] // Essential industry keywords currently missing
      }},
      "skills_analysis": {{
        "strengths": ["Skill Category/Domain 1", "Skill Category/Domain 2"],
        "gaps": ["Skill Gap 1", "Skill Gap 2"]
      }},
      "resume_strength": "A 2-3 sentence summary of what the resume does exceptionally well (e.g., strong action verbs, quantifiable achievements).",
      "weak_sections": [
        {{
          "section": "Section Name (e.g., Summary, Experience)",
          "reason": "Why this section is weak (e.g., lacks metrics, passive voice)."
        }}
      ],
      "suggestions": [
        "Suggestion 1 (e.g., Rewrite experience bullet points using the STAR method)",
        "Suggestion 2 (e.g., Add a dedicated skills section to help ATS categorization)"
      ]
    }}
    """

    response = openai_client.chat.completions.create(
        model=MODEL_NAME,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": "You are an expert ATS scanner. Analyze the resume and provide a detailed analysis in JSON format."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.2
    )
    
    return json.loads(response.choices[0].message.content)

def compare_jd(resume_text: str, jd_text: str) -> dict:
    """Compare a resume against a specific Job Description (JD) and suggest optimizations."""
    openai_client = get_client()
    
    prompt = f"""
    Compare the following resume against the job description.
    1. Calculate a match percentage (0-100) based on skills, experience, and requirements match.
    2. Identify key missing skills that are mentioned in the job description but not in the resume.
    3. Provide suggestions on how to tailor the resume to fit this specific role.
    4. Provide optimized bullet points rewriting the candidate's existing experience to match the JD keyword requirements better.

    Resume Text:
    ---
    {resume_text}
    ---

    Job Description:
    ---
    {jd_text}
    ---

    Required JSON Output Schema:
    {{
      "match_percentage": 75, // Integer between 0 and 100
      "missing_skills": ["Skill 1", "Skill 2"],
      "suggested_improvements": [
        "Tailoring suggestion 1",
        "Tailoring suggestion 2"
      ],
      "optimized_bullets": [
        "Optimized Experience/Project Bullet 1 (using keywords from JD, e.g., 'Implemented X using Y')",
        "Optimized Experience/Project Bullet 2"
      ]
    }}
    """

    response = openai_client.chat.completions.create(
        model=MODEL_NAME,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": "You are a professional technical recruiter. Compare the resume against the job description and output details in JSON format."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.2
    )
    
    return json.loads(response.choices[0].message.content)

def generate_cover_letter(resume_text: str, jd_text: str, company: str, position: str) -> str:
    """Generate a highly professional cover letter using the resume, JD, company, and position details."""
    openai_client = get_client()
    
    prompt = f"""
    Write a highly professional, compelling cover letter for:
    - Company Name: {company}
    - Position Name: {position}

    Use details from the Candidate's Resume to showcase their fit for the Job Description. The cover letter should be persuasive, well-structured, and address why the candidate is excited about this role and company.
    Do not use generic placeholders where actual resume details can be used. Make sure the tone is confident and professional.

    Candidate's Resume:
    ---
    {resume_text}
    ---

    Job Description:
    ---
    {jd_text}
    ---
    """

    response = openai_client.chat.completions.create(
        model=MODEL_NAME,
        messages=[
            {"role": "system", "content": "You are an expert career coach and cover letter generator. Output only the cover letter text, properly spaced with standard letters formats (Date, Address blocks placeholder, Salutation, Body, Sign-off)."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.4
    )
    
    return response.choices[0].message.content.strip()

def generate_interview_prep(resume_text: str, jd_text: str) -> dict:
    """Generate interview preparation questions and answers based on the resume and job description."""
    openai_client = get_client()
    
    prompt = f"""
    Based on the candidate's resume and the job description, generate tailored interview questions and high-scoring suggested answers.
    Provide 3 questions and suggested answers for each of the following categories:
    1. HR / General Questions
    2. Technical / Role-specific Questions
    3. Behavioral Questions (using the STAR method format)
    4. Project Questions (delving into projects on the resume)
    5. Strength & Weakness Questions

    Candidate's Resume:
    ---
    {resume_text}
    ---

    Job Description:
    ---
    {jd_text}
    ---

    Required JSON Output Schema:
    {{
      "hr": [
        {{
          "question": "Tailored HR question 1",
          "answer": "Suggested answer that highlights the candidate's strengths based on their resume."
        }}
      ],
      "technical": [
        {{
          "question": "Tailored technical question 1 (e.g. coding, architecture, testing, or process)",
          "answer": "Accurate, professional technical answer matching the candidate's background."
        }}
      ],
      "behavioral": [
        {{
          "question": "Behavioral question 1 (STAR format focus)",
          "answer": "STAR-structured response based on the candidate's experience."
        }}
      ],
      "project": [
        {{
          "question": "Question about one of the candidate's projects",
          "answer": "How to explain the project challenge, technology stack, and outcomes."
        }}
      ],
      "strength_weakness": [
        {{
          "question": "Question about a potential gap in candidate background or general strengths",
          "answer": "Suggested strategic response."
        }}
      ]
    }}
    """

    response = openai_client.chat.completions.create(
        model=MODEL_NAME,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": "You are an expert interviewer. Generate tailored questions and suggested answers based on the resume and JD in JSON format."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.3
    )
    
    return json.loads(response.choices[0].message.content)

def generate_section(section_name: str, context_text: str) -> dict:
    """Generate or rewrite a specific resume section based on user context."""
    openai_client = get_client()
    
    prompt = f"""
    Generate a professional resume section for "{section_name}" based on the following raw input/context.
    Make it highly professional, ATS-friendly, and optimized.
    Ensure descriptions use strong action verbs and are formatted with bullets or paragraphs as appropriate for that section.

    Context/Raw Inputs:
    ---
    {context_text}
    ---

    Required JSON Output Schema:
    {{
      "title": "Section Title (e.g. Professional Summary, Skills, Projects)",
      "content": "Formatted text or bullet points representing the section content"
    }}
    """

    response = openai_client.chat.completions.create(
        model=MODEL_NAME,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": "You are a professional resume writer. Generate the section and output as a JSON object."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.3
    )
    
    return json.loads(response.choices[0].message.content)

def edit_resume(resume_data: dict, instruction: str) -> dict:
    """Apply an instruction (e.g. 'improve verbs', 'make more senior') to the parsed resume JSON structure."""
    openai_client = get_client()
    
    prompt = f"""
    You are an expert resume writer. Modify the following structured resume JSON according to the instruction.
    Maintain the same JSON schema format, but rewrite the text contents (like summaries, bullet points, titles) to fulfill the instruction.
    
    Instruction:
    "{instruction}"

    Current Resume JSON:
    ---
    {json.dumps(resume_data, indent=2)}
    ---

    You MUST return the modified JSON with the exact same structure. Do not change the JSON keys, only modify the text values as needed.
    """

    response = openai_client.chat.completions.create(
        model=MODEL_NAME,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": "You are a professional resume editor. Rewrite the resume JSON according to instructions and output the updated JSON."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.3
    )
    
    return json.loads(response.choices[0].message.content)

def stream_chat_response(messages: list):
    """Stream response token-by-token for chatbot integration."""
    openai_client = get_client()
    
    # Prefix system prompt to ensure career coach context
    system_message = {
        "role": "system",
        "content": (
            "You are ResumeAI Assistant, a friendly and highly knowledgeable career coach and ATS expert. "
            "Help the user optimize their resume, explain ATS concepts, suggest keywords, rewrite bullets, "
            "and give general career or interview advice. Be encouraging, concise, and professional. "
            "Provide responses in clear, formatted Markdown."
        )
    }
    
    full_messages = [system_message] + messages
    
    response_stream = openai_client.chat.completions.create(
        model=MODEL_NAME,
        messages=full_messages,
        temperature=0.7,
        stream=True
    )
    
    for chunk in response_stream:
        if chunk.choices and chunk.choices[0].delta.content:
            yield chunk.choices[0].delta.content
