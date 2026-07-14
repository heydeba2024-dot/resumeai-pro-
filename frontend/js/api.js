/* ResumeAI Pro API Service Class */

const API = {
    // Helper to get custom API key from local storage if set
    getCustomApiKey() {
        return localStorage.getItem('resumeai_openai_key') || '';
    },

    // Helper for fetch requests
    async request(endpoint, options = {}) {
        const url = endpoint;
        const customKey = this.getCustomApiKey();
        
        // Setup headers
        const headers = options.headers || {};
        if (customKey && !endpoint.includes('/upload')) {
            // If the user entered their own API key in the settings UI,
            // we can pass it as a custom header, or let the backend handle it.
            // For security and ease, we'll write standard backend calls,
            // but we can pass it to backend if backend supports custom keys.
            // In our current backend app.py, we rely on the backend .env,
            // so we will show a toast message if backend returns 401.
        }

        const config = {
            ...options,
            headers: {
                'Accept': 'application/json',
                ...headers
            }
        };

        try {
            const response = await fetch(url, config);
            
            if (response.status === 401) {
                const errData = await response.json().catch(() => ({}));
                throw new Error(errData.detail || "Authentication error: OpenAI API Key is missing. Please add it to your backend settings.");
            }
            
            if (!response.ok) {
                const errData = await response.json().catch(() => ({}));
                throw new Error(errData.detail || `Server error (Status ${response.status})`);
            }
            
            return response;
        } catch (error) {
            console.error(`API Request Error on ${endpoint}:`, error);
            throw error;
        }
    },

    // 1. Upload resume file
    async uploadResume(file) {
        const formData = new FormData();
        formData.append('file', file);

        const response = await this.request('/api/upload', {
            method: 'POST',
            body: formData
            // Note: Don't set Content-Type header, fetch sets it automatically with boundary
        });
        
        return await response.json();
    },

    // 2. Perform ATS analysis
    async analyzeATS(resumeText) {
        const response = await this.request('/api/analyze-ats', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: resumeText })
        });
        
        return await response.json();
    },

    // 3. Compare resume with job description
    async compareJD(resumeText, jdText) {
        const response = await this.request('/api/compare-jd', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: resumeText, jd: jdText })
        });
        
        return await response.json();
    },

    // 4. Generate cover letter
    async generateCoverLetter(resumeText, jdText, company, position) {
        const response = await this.request('/api/generate-cover-letter', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                text: resumeText,
                jd: jdText,
                company: company,
                position: position
            })
        });
        
        return await response.json();
    },

    // 5. Generate interview preparation questions
    async generateInterviewPrep(resumeText, jdText) {
        const response = await this.request('/api/generate-interview-prep', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: resumeText, jd: jdText })
        });
        
        return await response.json();
    },

    // 6. Generate a specific resume section
    async generateSection(sectionName, contextText) {
        const response = await this.request('/api/generate-section', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ section_name: sectionName, context: contextText })
        });
        
        return await response.json();
    },

    // 7. Edit resume structure with AI prompt instruction
    async editResume(resumeData, instruction) {
        const response = await this.request('/api/edit-resume', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ resume_data: resumeData, instruction: instruction })
        });
        
        return await response.json();
    },

    // 8. Submit platform feedback
    async submitFeedback(feedbackData) {
        const response = await this.request('/api/feedback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(feedbackData)
        });
        
        return await response.json();
    },

    // 9. Export Word DOCX (Handles trigger download)
    async exportDOCX(resumeData) {
        const response = await this.request('/api/export-docx', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(resumeData)
        });
        
        const blob = await response.blob();
        this.triggerFileDownload(blob, `${resumeData.name ? resumeData.name.replace(/\s+/g, '_') : 'resume'}_optimized.docx`);
    },

    // 10. Export PDF (Handles trigger download)
    async exportPDF(resumeData) {
        const response = await this.request('/api/export-pdf', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(resumeData)
        });
        
        const blob = await response.blob();
        this.triggerFileDownload(blob, `${resumeData.name ? resumeData.name.replace(/\s+/g, '_') : 'resume'}_optimized.pdf`);
    },

    // Helper to download binary blob response as a file in browser
    triggerFileDownload(blob, defaultFilename) {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = defaultFilename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
    },

    // 11. Stream OpenAI chatbot replies with SSE
    async streamChat(messages, onToken, onComplete, onError) {
        try {
            // Validate API key middleware before fetch
            const response = await fetch('/api/chat-stream', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ messages })
            });

            if (response.status === 401) {
                const errData = await response.json().catch(() => ({}));
                throw new Error(errData.detail || "OpenAI API Key is missing. Please check your config.");
            }

            if (!response.ok) {
                const errData = await response.json().catch(() => ({}));
                throw new Error(errData.detail || "Server error initiating stream");
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder('utf-8');
            let buffer = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) {
                    break;
                }

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                
                // Keep the last element in buffer since it might be incomplete
                buffer = lines.pop();

                for (const line of lines) {
                    const cleaned = line.trim();
                    if (!cleaned || !cleaned.startsWith('data: ')) {
                        continue;
                    }

                    const jsonStr = cleaned.slice(6);
                    if (jsonStr === '[DONE]') {
                        onComplete();
                        return;
                    }

                    try {
                        const parsed = JSON.parse(jsonStr);
                        if (parsed.error) {
                            throw new Error(parsed.error);
                        }
                        if (parsed.content) {
                            onToken(parsed.content);
                        }
                    } catch (err) {
                        console.error("JSON parsing error on chat stream line:", cleaned, err);
                    }
                }
            }
            
            // Handle any remaining text in buffer
            if (buffer && buffer.trim().startsWith('data: ')) {
                const jsonStr = buffer.trim().slice(6);
                if (jsonStr !== '[DONE]') {
                    try {
                        const parsed = JSON.parse(jsonStr);
                        if (parsed.content) {
                            onToken(parsed.content);
                        }
                    } catch (err) {
                        // ignore
                    }
                }
            }
            
            onComplete();
        } catch (error) {
            console.error("Error streaming chatbot:", error);
            onError(error);
        }
    }
};
