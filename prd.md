# Product Requirement Document (PRD)
## Project Name: ResumeAI Pro
**Version**: 1.0.0  
**Author**: Debananda Mahakud  
**Date**: July 14, 2026  
**Status**: Ready for Production / Deployed

---

## 1. Executive Summary
ResumeAI Pro is a next-generation, cloud-ready AI-powered career toolkit. The platform addresses a common pain point for job seekers: optimizing resumes for Applicant Tracking Systems (ATS) and tailoring applications for specific job roles. 

By integrating modern AI models (compatible with OpenAI and Groq APIs) with a responsive single-page web interface, ResumeAI Pro enables users to edit, analyze, and format their resumes in real-time, generate custom cover letters, and prepare for interviews based on target job descriptions.

---

## 2. Product Objectives
* **Increase ATS Scores**: Help candidates identify missing keywords and skills gaps to bypass automated recruitment filters.
* **Streamline Job Applications**: Automate the generation of tailored cover letters and resume summaries.
* **Enhance Interview Readiness**: Build customized mock interview question sheets based on candidate experience and target job postings.
* **Provide Professional Formatting**: Deliver beautiful, clean, and ATS-friendly resume templates that are ready to download in multiple formats (PDF, DOCX).

---

## 3. User Personas
### 3.1. The Active Job Seeker (Primary)
* **Goal**: Wants to apply to multiple roles quickly while ensuring each application is customized.
* **Need**: Needs immediate feedback on resume alignment and instant cover letters.
* **Behavior**: Uploads existing resumes, copies job descriptions, and edits bullet points online.

### 3.2. The Career Transitioner (Secondary)
* **Goal**: Transition from one industry or role to another (e.g., QA Tester to Developer).
* **Need**: Needs help translating transferable skills and writing summaries that highlight relevant capabilities.

---

## 4. Functional Requirements & Feature Breakdown

### 4.1. Modern User Dashboard
* **Hero Section**: Sleek landing section introducing the core value proposition.
* **Interactive Widgets**: Visual showcase cards and progress bar mockups demonstrating the capabilities.
* **Core Navigation**: Easy routing between Landing Page, Workspaces, Settings, and Feedback.
* **Theme Manager**: Instant toggle between high-contrast dark and light modes.

### 4.2. Smart Resume Editor
* **File Upload**: Supports drag-and-drop or browsing for `.pdf`, `.docx`, `.doc`, and `.txt` files.
* **Text Extraction**: Automatic back-end extraction of raw file text using `pypdf` and `python-docx`.
* **Structured UI Editor**: Parsed resume data is mapped to form tabs (Personal, Summary, Skills, Experience, Projects, Education, Extras) allowing direct modifications.
* **AI Quick Actions**: One-click modifications to improve grammar, strengthen weak bullet points, convert to professional tone, or improve general readability.
* **Custom AI Prompting**: Text area for user-written styling commands (e.g., *"Make this experience sound more leadership-oriented"*).

### 4.3. ATS Resume Analyzer
* **Score Ring**: Animated circular SVG progress bar showing a rating out of 100.
* **Keyword Audit**: Side-by-side display of Identified Keywords vs Recommended Missing Keywords.
* **Skills Assessment**: Categorized list of candidates' Strengths and Gaps.
* **Weak Sections Critiques**: Specific warnings for weak blocks (e.g., warning if summary is too generic).
* **Improvement Suggestions**: Actionable recommendations list.

### 4.4. Job Description Matcher
* **JD Input**: Area to paste the target job posting description.
* **Match Percentage**: Live calculation of resume-to-role compatibility (0-100%).
* **Missing Skills List**: Highlight critical skills mentioned in the JD but absent in the resume.
* **AI-Optimized Bullets**: Automatically rewrites candidate experience bullet points using keywords from the JD.

### 4.5. Cover Letter Generator
* **Metadata Fields**: Company name and Position title entry inputs.
* **AI Letter Drafts**: Combines candidate achievements with job post specifics in a structured corporate letter format.
* **Actions**: Click-to-copy and direct TXT download triggers.

### 4.6. Interview Preparation Assistant
* **Grouped Q&As**: Tailored HR, Technical, Behavioral (STAR format), Project, and Strengths/Gaps questions.
* **Interactive Accordion**: Accordion elements allowing users to toggle and reveal suggested high-scoring answers.

### 4.7. Live Templates Preview & Export
* **Templates**: Choose from **Modern** (indigo sidebar accents), **Professional** (Times serif traditional layout), **Creative** (violet gradient headers), and **Minimal** (clean spacing).
* **Live Compile**: Real-time rendering of the resume inside a letter-sized frame.
* **Format Exports**: 
  - **PDF**: Generated on the backend via ReportLab or printed via custom browser print layouts (`@media print` rules).
  - **DOCX**: Styled Word document generated on the backend using `python-docx`.

### 4.8. AI Chat Assistant
* **Floating Widget**: Accessible bubble at the bottom right.
* **SSE Chat Streaming**: Token-by-token text streaming from the server using Server-Sent Events (SSE).
* **Chat Log Retention**: Automatically saves chat history in browser local storage.

---

## 5. Technical Specifications

### 5.1. Tech Stack
* **Frontend**: HTML5, CSS3 (Vanilla glassmorphism style sheet), JavaScript (Vanilla ES6).
* **Backend**: Python 3.11, FastAPI (Routing and SSE), Uvicorn (Server).
* **Libraries**: `openai`, `pypdf`, `python-docx`, `python-dotenv`, `reportlab`, `python-multipart`.

### 5.2. Integration & Compatibility
* **Groq SDK Routing**: Automatic endpoint override to `https://api.groq.com/openai/v1` and model override to `llama-3.3-70b-versatile` if the API key begins with `gsk_`.
* **OpenAI SDK Routing**: Standard fallback to OpenAI endpoint and `gpt-4o-mini` if using standard `sk-` keys.

---

## 6. Non-Functional Requirements

### 6.1. Security & Safety
* **CORS Enabled**: Configured on backend to control cross-origin requests.
* **API Key Safety**: API keys are handled securely on the backend (loaded via `.env`) and never exposed to the client-side network inspect console.
* **Size Validation**: Restricts uploads to a maximum of 5MB.
* **Sanitized Inputs**: Strict validations on JSON payloads and text parsers.

### 6.2. Performance & Responsiveness
* **SSE Latency**: Stream responses must render character-by-character with less than 150ms initial latency.
* **Responsive Breakpoints**: Layout must remain fully functional and elegant on mobile devices (collapsing sidebar, scrollable tables).

---

## 7. Future Product Roadmap
* **Multi-User authentication**: Integrate Firebase Auth or OAuth2 (Google/LinkedIn) to handle private user sessions.
* **Vector Embeddings (RAG)**: Use vector databases to query similar resumes or suggest jobs matching the user profile.
* **PDF Exporter Upgrades**: Implement direct PDF downloads using headless chromium to match CSS template previews exactly on the backend.
