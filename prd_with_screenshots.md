# Product Requirement Document (PRD) with System Screenshots
## Project Name: ResumeAI Pro
**Version**: 1.0.0  
**Author**: Debananda Mahakud  
**Date**: July 16, 2026  
**Status**: Completed & Deployed Live  
**Live URL**: [https://resumeai-pro-cj51.onrender.com](https://resumeai-pro-cj51.onrender.com)  
**Repository**: [https://github.com/heydeba2024-dot/resumeai-pro-](https://github.com/heydeba2024-dot/resumeai-pro-)

---

## 1. Executive Summary
ResumeAI Pro is a modern, responsive, and deployment-ready web application designed to help job candidates optimize their resumes for Applicant Tracking Systems (ATS) and construct high-converting job applications. By combining an intuitive HTML5/CSS3 Single Page Application (SPA) with a high-performance FastAPI Python backend, the app delivers instant parsing, semantic keyword checks, job-specific tailoring, custom cover letters, and live streaming career coaching chat.

---

## 2. Product Objectives
* **Increase Screening Success**: Empower users to identify and resolve layout issues, structural deficits, and keyword gaps that lead to automatic ATS rejection.
* **Reduce Tailoring Effort**: Automate the process of tailoring experience bullet points and summaries for targeted roles in under 2 minutes.
* **Deliver Seamless UI/UX**: Provide an interactive glassmorphic theme supporting dark/light visual modes and mobile-responsive breakpoints.

---

## 3. User Personas
### Primary Persona: "The Active Job Seeker"
* **Need**: Applying to multiple roles and needs a fast, simple way to edit, tailor, and analyze resumes for distinct job descriptions.
* **Goal**: Maximize ATS compatibility scores and automatically generate matching cover letters.

### Secondary Persona: "The Career Switcher"
* **Need**: Moving into a new industry and needs advice on translation of transferable skills.
* **Goal**: Use the AI Career Coach chatbot to rewrite text and identify required industry keywords.

---

## 4. Technical Architecture
* **Frontend**: HTML5, Vanilla CSS3 (dynamic glassmorphism variables, theme management, custom print queries), and Vanilla JS ES6.
* **Backend**: Python 3.11, FastAPI web framework, and Uvicorn.
* **File Service**: PyPDF (PDF raw text extraction), python-docx (DOCX parsing and styling builders), and ReportLab (PDF compiler).
* **AI Router**: OpenAI Python SDK with runtime interceptors to route requests to Groq Cloud (`llama-3.3-70b-versatile`) when key matches `gsk_` format, defaulting otherwise to `gpt-4o-mini`.

---

## 5. System UI Overview

### 5.1. Main Workspace & Resume Editor
When a user launches the workspace, they are presented with a clean, dark-mode first interface. They can drag-and-drop or select PDF, Word, or TXT documents to extract their contents into structured categories.

![Main Workspace and Editor](./images/01_main_interface.png)
*Figure 1: ResumeAI Pro Workspace with Structured Editor and Tab Panels.*

### 5.2. API & Profile Settings Configuration
Users can click the settings icon in the top header to configure their candidate name, view keyboard shortcuts, or input a client-side API key override.

![Application Settings Modal](./images/02_settings_modal.png)
*Figure 2: Application settings configurations panel with client overrides.*

---

## 6. Detailed Feature Breakdown

### 6.1. Smart Resume Editor
* Multi-tab edit layout (Personal, Summary, Skills, Work Experience, Projects, Education, Extras).
* AI Quick Actions: *Grammar Fix*, *Enhance Structure*, *Strengthen Bullets*, and *Verbs Generator*.
* Direct text box inputs with binding listeners to auto-update live template previews.

### 6.2. ATS Analyzer
* Circular SVG rating gauge illustrating the score (0-100%).
* Keyword check comparing resume words with target keywords.
* Actionable improvement suggestions (e.g. alerts on formatting or section length).

### 6.3. Job Matcher & Tailoring Tool
* Target job description text area.
* Role compatibility match percentage.
* Direct AI integration that rewrites experience bullet points to integrate missing keywords dynamically.

### 6.4. Cover Letter Generator
* Inputs for Target Company and Job Title.
* Formats achievements and professional experience into a customized business letter layout.
* One-click copying and TXT exports.

### 6.5. Interview Prep Helper
* Tailored behavioral, technical, and starter questions grouped in accordions.
* Reveal controls to show high-scoring mock answer guides.

### 6.6. AI Chat Assistant
* Floating conversation widget (bottom right corner).
* Server-Sent Events (SSE) streaming for real-time, token-by-token messaging.
* Session logging cached in localStorage.

---

## 7. Cloud Deployment & Dockerization Guide

The system is fully containerized and configured for automatic deployment. Below are the steps and screens from the live hosting process on **Render.com** (utilizing our production `Dockerfile`):

### Step 1: Connecting the GitHub Repository
Log in to Render and link your GitHub account. Select the repository containing your project code.

![Connecting Git Repo on Render](./images/03_render_github.png)
*Figure 3: Connecting the GitHub repository on Render Dashboard.*

### Step 2: Docker Runtime Auto-Detection
Render automatically analyzes the codebase, detects the `Dockerfile`, and configures the environment to build a container.

![Docker Environment Auto-Detected](./images/04_render_docker.png)
*Figure 4: Render automatically configuring build using our custom Dockerfile.*

### Step 3: Free Instance Selection
Select the **Free** instance tier ($0/month) to run the application securely without requiring billing verification.

![Selecting Free Instance Tier](./images/05_render_free_tier.png)
*Figure 5: Selecting the free hobby instance tier.*

### Step 4: Environment Variables Setup
Add your API credentials as secure variables (`OPENAI_API_KEY` for Groq/OpenAI, and `PORT` for binding).

![Adding Environment Variables](./images/06_render_env_vars.png)
*Figure 6: Inputting the Groq API key securely in Render Environment Variables.*

---

## 8. Success Metrics & Roadmap
* **Target Load Time**: Under 1.5 seconds.
* **Stream Latency**: Under 200ms initial character response.
* **Future Upgrades**: Integrate Vector Embeddings (RAG) for matching resumes to live job feeds automatically, and add multi-user database authorization layers.
