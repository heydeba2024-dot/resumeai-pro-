import os
import json
import logging
from typing import List, Dict, Any
from fastapi import FastAPI, File, UploadFile, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from backend.file_service import extract_text, export_docx, export_pdf
from backend.openai_service import (
    parse_resume_to_json,
    analyze_ats,
    compare_jd,
    generate_cover_letter,
    generate_interview_prep,
    generate_section,
    edit_resume,
    stream_chat_response
)

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("ResumeAIApp")

app = FastAPI(
    title="ResumeAI Pro API",
    description="Backend services for the AI-powered Resume Editor & ATS Analyzer",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all origins for production-ready API flexibility
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Max file size limit: 5MB
MAX_FILE_SIZE = 5 * 1024 * 1024
ALLOWED_EXTENSIONS = {'pdf', 'docx', 'doc', 'txt'}

# Pydantic Schemas
class TextRequest(BaseModel):
    text: str

class JDRequest(BaseModel):
    text: str
    jd: str

class CoverLetterRequest(BaseModel):
    text: str
    jd: str
    company: str
    position: str

class SectionRequest(BaseModel):
    section_name: str
    context: str

class EditRequest(BaseModel):
    resume_data: Dict[str, Any]
    instruction: str

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[ChatMessage]

class FeedbackRequest(BaseModel):
    name: str = ""
    email: str = ""
    rating: int = Field(..., ge=1, le=5)
    comments: str = ""

@app.middleware("http")
async def verify_openai_key_middleware(request: Request, call_next):
    """
    Middleware that checks if the OPENAI_API_KEY env variable is set.
    Allows root and frontend static paths to pass through without errors,
    but blocks API calls with a 401 if the key is missing, so users get a clean error.
    """
    path = request.url.path
    if path.startswith("/api/") and path != "/api/feedback":
        if not os.getenv("OPENAI_API_KEY"):
            return JSONResponse(
                status_code=401,
                content={
                    "detail": "OpenAI API Key is missing. Please create a .env file containing 'OPENAI_API_KEY=your_key' in the project root."
                }
            )
    return await call_next(request)

# API Endpoints
@app.post("/api/upload")
async def upload_resume(file: UploadFile = File(...)):
    """Upload a resume file, validate size/type, extract text, and return parsed JSON."""
    filename = file.filename
    ext = filename.lower().split('.')[-1]
    
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400, 
            detail=f"Unsupported file format. Supported formats: {', '.join(ALLOWED_EXTENSIONS)}"
        )
        
    # Read file content with size limitation checks
    contents = await file.read()
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="File is too large. Maximum allowed size is 5MB."
        )
        
    try:
        raw_text = extract_text(filename, contents)
        if not raw_text.strip():
            raise HTTPException(
                status_code=400,
                detail="Could not extract text from the file. Please verify that it contains readable text."
            )
            
        # Parse text into structured resume JSON structure using OpenAI
        parsed_data = parse_resume_to_json(raw_text)
        
        return {
            "filename": filename,
            "raw_text": raw_text,
            "resume_data": parsed_data
        }
    except Exception as e:
        logger.error(f"Error parsing uploaded file: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Error parsing resume file: {str(e)}"
        )

@app.post("/api/analyze-ats")
async def analyze_resume_ats(request: TextRequest):
    """Scan resume text against standard ATS practices."""
    try:
        analysis = analyze_ats(request.text)
        return analysis
    except Exception as e:
        logger.error(f"Error conducting ATS scan: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/compare-jd")
async def compare_resume_vs_jd(request: JDRequest):
    """Compare resume vs job description to find compatibility score, missing skills, and keywords."""
    try:
        comparison = compare_jd(request.text, request.jd)
        return comparison
    except Exception as e:
        logger.error(f"Error comparing JD: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/generate-cover-letter")
async def create_cover_letter(request: CoverLetterRequest):
    """Generate cover letter based on resume text, JD, company, and position title."""
    try:
        letter = generate_cover_letter(request.text, request.jd, request.company, request.position)
        return {"cover_letter": letter}
    except Exception as e:
        logger.error(f"Error generating cover letter: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/generate-interview-prep")
async def generate_prep_questions(request: JDRequest):
    """Generate tailored interview prep Q&A based on background and job description."""
    try:
        prep_data = generate_interview_prep(request.text, request.jd)
        return prep_data
    except Exception as e:
        logger.error(f"Error generating interview questions: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/generate-section")
async def generate_resume_section(request: SectionRequest):
    """Generate a specific resume section from raw input text."""
    try:
        section_data = generate_section(request.section_name, request.context)
        return section_data
    except Exception as e:
        logger.error(f"Error generating section: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/edit-resume")
async def edit_resume_content(request: EditRequest):
    """Modify the resume JSON data according to custom instructions using AI."""
    try:
        updated_data = edit_resume(request.resume_data, request.instruction)
        return updated_data
    except Exception as e:
        logger.error(f"Error performing AI edit on resume: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/chat-stream")
async def chat_assistant_stream(request: ChatRequest):
    """Stream token-by-token OpenAI assistant answers using Server-Sent Events."""
    try:
        formatted_messages = [{"role": msg.role, "content": msg.content} for msg in request.messages]
        
        async def event_generator():
            try:
                # stream_chat_response returns a standard generator yielding strings
                for token in stream_chat_response(formatted_messages):
                    yield f"data: {json.dumps({'content': token})}\n\n"
                yield "data: [DONE]\n\n"
            except Exception as stream_err:
                logger.error(f"Streaming error: {str(stream_err)}")
                yield f"data: {json.dumps({'error': str(stream_err)})}\n\n"
                
        return StreamingResponse(event_generator(), media_type="text/event-stream")
    except Exception as e:
        logger.error(f"Error setting up chatbot streaming: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/export-docx")
async def download_docx(resume_data: Dict[str, Any]):
    """Convert resume JSON into a professionally styled DOCX download."""
    try:
        docx_bytes = export_docx(resume_data)
        return Response(
            content=docx_bytes,
            media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            headers={
                "Content-Disposition": "attachment; filename=resume.docx",
                "Access-Control-Expose-Headers": "Content-Disposition"
            }
        )
    except Exception as e:
        logger.error(f"Error exporting DOCX: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error exporting DOCX: {str(e)}")

@app.post("/api/export-pdf")
async def download_pdf(resume_data: Dict[str, Any]):
    """Convert resume JSON into a styled PDF download using ReportLab."""
    try:
        pdf_bytes = export_pdf(resume_data)
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={
                "Content-Disposition": "attachment; filename=resume.pdf",
                "Access-Control-Expose-Headers": "Content-Disposition"
            }
        )
    except Exception as e:
        logger.error(f"Error exporting PDF: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error exporting PDF: {str(e)}")

@app.post("/api/feedback")
async def submit_feedback(request: FeedbackRequest):
    """Receive user feedback (logs it to console in production-ready mockup)."""
    logger.info(f"Feedback received from {request.email or 'anonymous'}. Rating: {request.rating}/5. Comments: {request.comments}")
    return {"status": "success", "message": "Thank you for your feedback! Your inputs help improve ResumeAI Pro."}

# Mount static files under frontend/ to serve the SPA
# Mount is placed at the end so it doesn't shadow explicit API endpoints
frontend_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend")
if os.path.exists(frontend_dir):
    app.mount("/", StaticFiles(directory=frontend_dir, html=True), name="static")
else:
    logger.warning(f"Frontend directory '{frontend_dir}' was not found. API routes are active, but static files will not be served.")
