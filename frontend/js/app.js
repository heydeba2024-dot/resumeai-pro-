/* ResumeAI Pro Core Application Logic */

document.addEventListener('DOMContentLoaded', () => {
    // --- Global App State ---
    const state = {
        resumeRawText: '',
        resumeData: null,
        recentFiles: JSON.parse(localStorage.getItem('resumeai_recent_files')) || [],
        chatHistory: JSON.parse(localStorage.getItem('resumeai_chat_history')) || [],
        currentTemplate: 'modern',
        theme: localStorage.getItem('resumeai_theme') || 'dark',
        activeWorkspaceTab: 'upload-editor',
        isEditingBlock: false,
        feedbackRating: 5
    };

    // --- DOM Elements ---
    const els = {
        // Navigation & Layout
        logoBtn: document.getElementById('logo-btn'),
        themeToggle: document.getElementById('theme-toggle'),
        openSettingsBtn: document.getElementById('open-settings-btn'),
        mobileSettingsBtn: document.getElementById('mobile-settings-btn'),
        launchWorkspaceBtn: document.getElementById('launch-workspace-btn'),
        mobileLaunchBtn: document.getElementById('mobile-launch-btn'),
        mobileMenuToggle: document.getElementById('mobile-menu-toggle'),
        mobileMenu: document.getElementById('mobile-menu'),
        backToHomeBtn: document.getElementById('back-to-home-btn'),
        homeView: document.getElementById('home-view'),
        workspaceView: document.getElementById('workspace-view'),
        
        // Modal Dialogs
        settingsModal: document.getElementById('settings-modal'),
        closeSettingsModal: document.getElementById('close-settings-modal'),
        saveSettingsBtn: document.getElementById('save-settings-btn'),
        resetSettingsBtn: document.getElementById('reset-settings-btn'),
        settingsApiKey: document.getElementById('settings-api-key'),
        settingsUsername: document.getElementById('settings-username'),
        
        feedbackModal: document.getElementById('feedback-modal'),
        closeFeedbackModal: document.getElementById('close-feedback-modal'),
        cancelFeedbackBtn: document.getElementById('cancel-feedback-btn'),
        submitFeedbackBtn: document.getElementById('submit-feedback-btn'),
        footerFeedbackLink: document.getElementById('footer-feedback-link'),
        footerShortcutsLink: document.getElementById('footer-shortcuts-link'),
        fbName: document.getElementById('fb-name'),
        fbEmail: document.getElementById('fb-email'),
        fbComments: document.getElementById('fb-comments'),
        starRatings: document.querySelectorAll('.star-rating'),
        fbRatingValue: document.getElementById('fb-rating-value'),

        // Warning Banner
        openaiKeyBanner: document.getElementById('openai-key-banner'),

        // Sidebar Profile & History
        pAvatar: document.getElementById('p-avatar'),
        pName: document.getElementById('p-name'),
        pStatus: document.getElementById('p-status'),
        recentFilesList: document.getElementById('sidebar-recent-files'),
        sidebarItems: document.querySelectorAll('.sidebar-item'),

        // Editor & Upload Elements
        dropzone: document.getElementById('dropzone'),
        fileInput: document.getElementById('file-input'),
        selectFileBtn: document.getElementById('select-file-btn'),
        dropzoneLoader: document.getElementById('dropzone-loader'),
        pasteTextBtn: document.getElementById('paste-text-btn'),
        pasteBlock: document.getElementById('paste-block'),
        pasteTextarea: document.getElementById('paste-textarea'),
        cancelPasteBtn: document.getElementById('cancel-paste-btn'),
        submitPasteBtn: document.getElementById('submit-paste-btn'),
        resumeEditWorkspace: document.getElementById('resume-edit-workspace'),
        editorFormContent: document.getElementById('editor-form-content'),
        editorSkeleton: document.getElementById('editor-skeleton'),
        formTabBtns: document.querySelectorAll('.form-tab-btn'),
        formPanes: document.querySelectorAll('.form-pane'),
        saveLocalBtn: document.getElementById('save-local-btn'),
        analyzeDirectBtn: document.getElementById('analyze-direct-btn'),
        aiQuickActions: document.querySelectorAll('.ai-quick-action'),
        customAiInstruction: document.getElementById('custom-ai-instruction'),
        applyCustomAiBtn: document.getElementById('apply-custom-ai-btn'),

        // ATS Analyzer Elements
        atsLoader: document.getElementById('ats-loader'),
        atsResultsDashboard: document.getElementById('ats-results-dashboard'),
        atsScoreCircle: document.getElementById('ats-score-circle'),
        atsScoreValue: document.getElementById('ats-score-value'),
        atsScoreLabel: document.getElementById('ats-score-label'),
        atsStrengthsSummary: document.getElementById('ats-strengths-summary'),
        atsWeakSectionsList: document.getElementById('ats-weak-sections-list'),
        atsFoundKeywords: document.getElementById('ats-found-keywords'),
        atsMissingKeywords: document.getElementById('ats-missing-keywords'),
        atsSkillsStrengths: document.getElementById('ats-skills-strengths'),
        atsSkillsGaps: document.getElementById('ats-skills-gaps'),
        atsSuggestionsList: document.getElementById('ats-suggestions-list'),
        refreshAtsBtn: document.getElementById('refresh-ats-btn'),

        // JD Matcher Elements
        jdTextarea: document.getElementById('jd-textarea'),
        runJdMatchBtn: document.getElementById('run-jd-match-btn'),
        jdLoader: document.getElementById('jd-loader'),
        jdResults: document.getElementById('jd-results'),
        jdScoreCircle: document.getElementById('jd-score-circle'),
        jdScoreValue: document.getElementById('jd-score-value'),
        jdMissingSkills: document.getElementById('jd-missing-skills'),
        jdSuggestionsList: document.getElementById('jd-suggestions-list'),
        jdBulletsList: document.getElementById('jd-bullets-list'),

        // Cover Letter Elements
        clCompany: document.getElementById('cl-company'),
        clPosition: document.getElementById('cl-position'),
        clJd: document.getElementById('cl-jd'),
        generateClBtn: document.getElementById('generate-cl-btn'),
        clLoader: document.getElementById('cl-loader'),
        clActionsRow: document.getElementById('cl-actions-row'),
        coverLetterOutput: document.getElementById('cover-letter-output'),
        copyClBtn: document.getElementById('copy-cl-btn'),
        downloadClBtn: document.getElementById('download-cl-btn'),

        // Interview Prep Elements
        generatePrepBtn: document.getElementById('generate-prep-btn'),
        interviewLoader: document.getElementById('interview-loader'),
        interviewResults: document.getElementById('interview-results'),
        intTabs: document.querySelectorAll('.int-tab'),
        interviewActiveQaList: document.getElementById('interview-active-qa-list'),
        interviewTriggerCard: document.getElementById('interview-trigger-card'),

        // Section Wizard Elements
        secName: document.getElementById('sec-name'),
        secContext: document.getElementById('sec-context'),
        generateSectionBtn: document.getElementById('generate-section-btn'),
        secLoader: document.getElementById('sec-loader'),
        sectionOutput: document.getElementById('section-output'),
        copySectionBtn: document.getElementById('copy-section-btn'),

        // Templates & Preview Elements
        templateChips: document.querySelectorAll('.chip'),
        exportDocxBtn: document.getElementById('export-docx-btn'),
        exportPdfBtn: document.getElementById('export-pdf-btn'),
        printBrowserBtn: document.getElementById('print-browser-btn'),
        compiledResumePreview: document.getElementById('compiled-resume-preview'),

        // Floating Chat Elements
        chatLauncher: document.getElementById('chat-launcher'),
        chatWindow: document.getElementById('chat-window'),
        chatMessageLog: document.getElementById('chat-message-log'),
        chatInputField: document.getElementById('chat-input-field'),
        chatSendBtn: document.getElementById('chat-send-btn'),
        toastContainer: document.getElementById('toast-container'),

        // Home View Interactive actions
        heroGetStartedBtn: document.getElementById('hero-get-started-btn'),
        heroExploreFeaturesBtn: document.getElementById('hero-explore-features-btn'),
        fCardEditor: document.getElementById('f-card-editor'),
        fCardAts: document.getElementById('f-card-ats'),
        fCardJd: document.getElementById('f-card-jd'),
        fCardCover: document.getElementById('f-card-cover'),
        fCardInterview: document.getElementById('f-card-interview'),
        fCardTemplates: document.getElementById('f-card-templates')
    };

    // --- Initializations ---
    applyTheme(state.theme);
    renderRecentFilesList();
    loadSavedSettings();
    initializeChatLogs();
    lucide.createIcons();

    // Check backend OpenAI key status in background
    checkBackendApiKeyStatus();

    // --- Helper Functions ---

    // Toast Notifications
    function showToast(message, type = 'info', duration = 4000) {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        let iconName = 'info';
        if (type === 'success') iconName = 'check-circle';
        if (type === 'error') iconName = 'alert-octagon';
        if (type === 'warning') iconName = 'alert-triangle';

        toast.innerHTML = `<i data-lucide="${iconName}"></i> <span>${message}</span>`;
        els.toastContainer.appendChild(toast);
        lucide.createIcons({ attrs: { class: 'toast-icon' } });

        setTimeout(() => {
            toast.style.animation = 'fade-in 0.3s ease reverse forwards';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }

    // Apply Light/Dark Theme
    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('resumeai_theme', theme);
        state.theme = theme;
        
        // Update toggle icon details dynamically if icons are loaded
        if (state.theme === 'light') {
            showToast('Light mode active', 'info', 1500);
        } else {
            showToast('Dark mode active', 'info', 1500);
        }
    }

    // Check API Key on Backend
    async function checkBackendApiKeyStatus() {
        try {
            // Check by calling feedback (which is allowed without middleware block)
            // or perform a simple get check. Since we block other paths, 
            // if the user doesn't have an OpenAI key in backend, we display the banner.
            const testResponse = await fetch('/api/feedback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ rating: 5, comments: 'pre-check' })
            });
            
            // To see if OpenAI Key is configured on the backend, we can check a simple mock analysis or read from local config.
            // If the backend has no API key and settings is empty, we show banner.
            const customKey = localStorage.getItem('resumeai_openai_key');
            
            // Let's do a lightweight request to analyze-ats with empty text to see if it blocks with 401
            const checkRes = await fetch('/api/analyze-ats', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: '' })
            });
            
            if (checkRes.status === 401 && !customKey) {
                els.openaiKeyBanner.classList.remove('hidden');
            } else {
                els.openaiKeyBanner.classList.add('hidden');
            }
        } catch (e) {
            console.error("API Key status check failed:", e);
        }
    }

    // Navigation and Tab routers
    function switchView(viewName) {
        if (viewName === 'home') {
            els.homeView.classList.add('active-view');
            els.workspaceView.classList.remove('active-view');
            window.location.hash = '';
        } else if (viewName === 'workspace') {
            els.homeView.classList.remove('active-view');
            els.workspaceView.classList.add('active-view');
            window.location.hash = 'workspace';
            
            // Refresh compiled template preview
            if (state.resumeData) {
                renderCompiledResume();
            }
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function switchWorkspaceTab(tabId) {
        els.sidebarItems.forEach(item => {
            if (item.getAttribute('data-workspace-tab') === tabId) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        // Hide all panes, show target
        const panes = document.querySelectorAll('.tab-pane');
        panes.forEach(pane => {
            if (pane.id === `tab-${tabId}`) {
                pane.classList.add('active-pane');
            } else {
                pane.classList.remove('active-pane');
            }
        });

        state.activeWorkspaceTab = tabId;

        // Perform specific tab actions
        if (tabId === 'preview-export' && state.resumeData) {
            renderCompiledResume();
        }
        if (tabId === 'ats-analyzer' && state.resumeRawText && !els.atsResultsDashboard.classList.contains('hidden') === false) {
            // Proactively prompt user if they haven't scanned yet
            triggerAtsScan();
        }
    }

    // Render Recent Files List in Sidebar
    function renderRecentFilesList() {
        els.recentFilesList.innerHTML = '';
        if (state.recentFiles.length === 0) {
            els.recentFilesList.innerHTML = '<li class="history-empty">No files uploaded yet</li>';
            return;
        }

        state.recentFiles.forEach(file => {
            const li = document.createElement('li');
            li.className = 'history-item';
            li.innerHTML = `<i data-lucide="file-text"></i> <span title="${file.name}">${file.name}</span>`;
            li.addEventListener('click', () => loadSavedFileIntoWorkspace(file));
            els.recentFilesList.appendChild(li);
        });
        lucide.createIcons();
    }

    // Save Settings Form
    function saveSettings() {
        const key = els.settingsApiKey.value.trim();
        const username = els.settingsUsername.value.trim();
        
        if (key) {
            localStorage.setItem('resumeai_openai_key', key);
            showToast('Custom OpenAI API Key saved locally.', 'success');
        } else {
            localStorage.removeItem('resumeai_openai_key');
        }

        if (username) {
            localStorage.setItem('resumeai_username', username);
            updateProfileUI(username);
        }

        els.settingsModal.close();
        checkBackendApiKeyStatus();
    }

    function loadSavedSettings() {
        const key = localStorage.getItem('resumeai_openai_key') || '';
        const username = localStorage.getItem('resumeai_username') || 'Resume Guest';
        
        els.settingsApiKey.value = key;
        els.settingsUsername.value = username;

        updateProfileUI(username);
    }

    function updateProfileUI(name) {
        els.pName.textContent = name;
        els.pAvatar.textContent = name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
        
        const usernameInput = document.getElementById('form-name');
        if (usernameInput && !state.resumeData) {
            usernameInput.value = name;
        }
    }

    // Load file details into Workspace state
    function loadSavedFileIntoWorkspace(file) {
        state.resumeRawText = file.rawText;
        state.resumeData = file.resumeData;
        
        showToast(`Loaded ${file.name} into workspace`, 'success');
        els.pStatus.textContent = 'Resume Active';
        
        // Hide dropzone, show workspace editor
        els.dropzone.classList.add('hidden');
        els.pasteBlock.classList.add('hidden');
        els.resumeEditWorkspace.classList.remove('hidden');
        
        // Populate inputs
        populateEditorFields(file.resumeData);
        switchWorkspaceTab('upload-editor');
        switchView('workspace');
    }

    // Form Field Parsers
    function populateEditorFields(data) {
        if (!data) return;
        
        document.getElementById('form-name').value = data.name || '';
        document.getElementById('form-email').value = data.email || '';
        document.getElementById('form-phone').value = data.phone || '';
        document.getElementById('form-location').value = data.location || '';
        document.getElementById('form-website').value = data.website || '';
        document.getElementById('form-summary').value = data.summary || '';
        
        if (data.skills) {
            document.getElementById('form-skills-technical').value = Array.isArray(data.skills.technical) ? data.skills.technical.join(', ') : (data.skills.technical || '');
            document.getElementById('form-skills-soft').value = Array.isArray(data.skills.soft) ? data.skills.soft.join(', ') : (data.skills.soft || '');
        }
        
        document.getElementById('form-certifications').value = Array.isArray(data.certifications) ? data.certifications.join('\n') : (data.certifications || '');
        document.getElementById('form-achievements').value = Array.isArray(data.achievements) ? data.achievements.join('\n') : (data.achievements || '');

        // Dynamic Experience List
        const expContainer = document.getElementById('experience-list-container');
        expContainer.innerHTML = '';
        if (data.experience && data.experience.length > 0) {
            data.experience.forEach((job, idx) => addExperienceBlock(job, idx));
        }

        // Dynamic Projects List
        const projContainer = document.getElementById('projects-list-container');
        projContainer.innerHTML = '';
        if (data.projects && data.projects.length > 0) {
            data.projects.forEach((proj, idx) => addProjectBlock(proj, idx));
        }

        // Dynamic Education List
        const eduContainer = document.getElementById('education-list-container');
        eduContainer.innerHTML = '';
        if (data.education && data.education.length > 0) {
            data.education.forEach((edu, idx) => addEducationBlock(edu, idx));
        }
        
        lucide.createIcons();
    }

    // Dynamic Experience Builders
    function addExperienceBlock(job = {}, index = null) {
        const container = document.getElementById('experience-list-container');
        const idx = index !== null ? index : container.children.length;
        
        const block = document.createElement('div');
        block.className = 'experience-block';
        block.dataset.index = idx;
        block.innerHTML = `
            <button class="remove-block-btn" aria-label="Remove Experience"><i data-lucide="trash-2"></i></button>
            <div class="grid grid-2">
                <div class="form-group">
                    <label>Job Title / Position</label>
                    <input type="text" class="exp-position" value="${job.position || ''}" placeholder="e.g. Senior Software Engineer">
                </div>
                <div class="form-group">
                    <label>Company Name</label>
                    <input type="text" class="exp-company" value="${job.company || ''}" placeholder="e.g. Tech Corp">
                </div>
                <div class="form-group">
                    <label>Duration / Timeline</label>
                    <input type="text" class="exp-duration" value="${job.duration || ''}" placeholder="e.g. June 2022 - Present">
                </div>
                <div class="form-group">
                    <label>Location</label>
                    <input type="text" class="exp-location" value="${job.location || ''}" placeholder="e.g. New York, NY (Remote)">
                </div>
            </div>
            <div class="form-group mt-3">
                <label>Responsibilities & Achievements (One bullet point per line)</label>
                <textarea class="exp-description" rows="4" placeholder="• Led development of FastAPI service...&#10;• Reduced latency by 20%...">${job.description || ''}</textarea>
            </div>
        `;
        
        block.querySelector('.remove-block-btn').addEventListener('click', () => {
            block.remove();
            harvestEditorFields();
        });
        container.appendChild(block);
        lucide.createIcons();
    }

    // Dynamic Project Builders
    function addProjectBlock(proj = {}, index = null) {
        const container = document.getElementById('projects-list-container');
        const idx = index !== null ? index : container.children.length;

        const block = document.createElement('div');
        block.className = 'project-block';
        block.dataset.index = idx;
        block.innerHTML = `
            <button class="remove-block-btn" aria-label="Remove Project"><i data-lucide="trash-2"></i></button>
            <div class="grid grid-2">
                <div class="form-group">
                    <label>Project Name</label>
                    <input type="text" class="proj-name" value="${proj.name || ''}" placeholder="e.g. ResumeAI Pro">
                </div>
                <div class="form-group">
                    <label>Technologies Used</label>
                    <input type="text" class="proj-tech" value="${proj.technologies || ''}" placeholder="e.g. FastAPI, Python, Docker">
                </div>
            </div>
            <div class="form-group mt-3">
                <label>Description & Core Work</label>
                <textarea class="proj-description" rows="3" placeholder="• Built an AI-powered resume review application...&#10;• Deployed on AWS App Runner...">${proj.description || ''}</textarea>
            </div>
        `;

        block.querySelector('.remove-block-btn').addEventListener('click', () => {
            block.remove();
            harvestEditorFields();
        });
        container.appendChild(block);
        lucide.createIcons();
    }

    // Dynamic Education Builders
    function addEducationBlock(edu = {}, index = null) {
        const container = document.getElementById('education-list-container');
        const idx = index !== null ? index : container.children.length;

        const block = document.createElement('div');
        block.className = 'education-block';
        block.dataset.index = idx;
        block.innerHTML = `
            <button class="remove-block-btn" aria-label="Remove Education"><i data-lucide="trash-2"></i></button>
            <div class="grid grid-2">
                <div class="form-group">
                    <label>Institution / University Name</label>
                    <input type="text" class="edu-institution" value="${edu.institution || ''}" placeholder="e.g. MIT">
                </div>
                <div class="form-group">
                    <label>Degree / Credentials</label>
                    <input type="text" class="edu-degree" value="${edu.degree || ''}" placeholder="e.g. BS in Computer Science">
                </div>
                <div class="form-group">
                    <label>Duration / Dates</label>
                    <input type="text" class="edu-duration" value="${edu.duration || ''}" placeholder="e.g. 2018 - 2022">
                </div>
                <div class="form-group">
                    <label>Additional details (GPA, Honors, etc.)</label>
                    <input type="text" class="edu-description" value="${edu.description || ''}" placeholder="e.g. GPA 3.9/4.0, Dean's List">
                </div>
            </div>
        `;

        block.querySelector('.remove-block-btn').addEventListener('click', () => {
            block.remove();
            harvestEditorFields();
        });
        container.appendChild(block);
        lucide.createIcons();
    }

    // Harvest form data back into state.resumeData
    function harvestEditorFields() {
        const data = {
            name: document.getElementById('form-name').value,
            email: document.getElementById('form-email').value,
            phone: document.getElementById('form-phone').value,
            location: document.getElementById('form-location').value,
            website: document.getElementById('form-website').value,
            summary: document.getElementById('form-summary').value,
            skills: {
                technical: document.getElementById('form-skills-technical').value.split(',').map(s => s.trim()).filter(Boolean),
                soft: document.getElementById('form-skills-soft').value.split(',').map(s => s.trim()).filter(Boolean)
            },
            experience: [],
            projects: [],
            education: [],
            certifications: document.getElementById('form-certifications').value.split('\n').map(s => s.trim()).filter(Boolean),
            achievements: document.getElementById('form-achievements').value.split('\n').map(s => s.trim()).filter(Boolean)
        };

        // Gather Experience
        const expBlocks = document.querySelectorAll('.experience-block');
        expBlocks.forEach(block => {
            data.experience.push({
                position: block.querySelector('.exp-position').value,
                company: block.querySelector('.exp-company').value,
                duration: block.querySelector('.exp-duration').value,
                location: block.querySelector('.exp-location').value,
                description: block.querySelector('.exp-description').value
            });
        });

        // Gather Projects
        const projBlocks = document.querySelectorAll('.project-block');
        projBlocks.forEach(block => {
            data.projects.push({
                name: block.querySelector('.proj-name').value,
                technologies: block.querySelector('.proj-tech').value,
                description: block.querySelector('.proj-description').value
            });
        });

        // Gather Education
        const eduBlocks = document.querySelectorAll('.education-block');
        eduBlocks.forEach(block => {
            data.education.push({
                institution: block.querySelector('.edu-institution').value,
                degree: block.querySelector('.edu-degree').value,
                duration: block.querySelector('.edu-duration').value,
                description: block.querySelector('.edu-description').value
            });
        });

        state.resumeData = data;
        
        // Re-compile raw text representation for ATS analysis and JD compare
        reconstructRawText();
        
        // Save locally to recent history
        updateActiveFileHistory();
    }

    function reconstructRawText() {
        if (!state.resumeData) return;
        const d = state.resumeData;
        let text = `${d.name}\n${d.email} | ${d.phone} | ${d.location} | ${d.website}\n\n`;
        if (d.summary) text += `Summary:\n${d.summary}\n\n`;
        if (d.skills) {
            text += `Skills:\n`;
            if (d.skills.technical) text += `Technical: ${d.skills.technical.join(', ')}\n`;
            if (d.skills.soft) text += `Soft: ${d.skills.soft.join(', ')}\n`;
            text += '\n';
        }
        if (d.experience && d.experience.length > 0) {
            text += `Experience:\n`;
            d.experience.forEach(j => {
                text += `${j.position} - ${j.company} (${j.duration})\n${j.description}\n\n`;
            });
        }
        if (d.projects && d.projects.length > 0) {
            text += `Projects:\n`;
            d.projects.forEach(p => {
                text += `${p.name} (${p.technologies})\n${p.description}\n\n`;
            });
        }
        if (d.education && d.education.length > 0) {
            text += `Education:\n`;
            d.education.forEach(e => {
                text += `${e.degree} - ${e.institution} (${e.duration})\n${e.description || ''}\n\n`;
            });
        }
        if (d.certifications && d.certifications.length > 0) {
            text += `Certifications:\n${d.certifications.join('\n')}\n\n`;
        }
        if (d.achievements && d.achievements.length > 0) {
            text += `Achievements:\n${d.achievements.join('\n')}\n`;
        }
        state.resumeRawText = text;
    }

    function updateActiveFileHistory() {
        if (!state.resumeData) return;
        
        // Match active file name
        const activeName = state.resumeData.name ? `${state.resumeData.name.replace(/\s+/g, '_')}_resume.json` : 'Unnamed_Resume.json';
        
        // Remove from list if already exists, then insert at top
        state.recentFiles = state.recentFiles.filter(f => f.name !== activeName);
        
        state.recentFiles.unshift({
            name: activeName,
            date: new Date().toLocaleDateString(),
            rawText: state.resumeRawText,
            resumeData: state.resumeData
        });

        // Cap size at 5
        if (state.recentFiles.length > 5) {
            state.recentFiles.pop();
        }

        localStorage.setItem('resumeai_recent_files', JSON.stringify(state.recentFiles));
        renderRecentFilesList();
    }

    // File Upload Handler Function
    async function handleFileUpload(file) {
        els.dropzoneLoader.classList.remove('hidden');
        els.selectFileBtn.disabled = true;

        try {
            const result = await API.uploadResume(file);
            
            state.resumeRawText = result.raw_text;
            state.resumeData = result.resume_data;
            
            // Populate fields
            populateEditorFields(result.resume_data);
            
            // Save to recent files list
            const filename = file.name;
            state.recentFiles = state.recentFiles.filter(f => f.name !== filename);
            state.recentFiles.unshift({
                name: filename,
                date: new Date().toLocaleDateString(),
                rawText: result.raw_text,
                resumeData: result.resume_data
            });
            localStorage.setItem('resumeai_recent_files', JSON.stringify(state.recentFiles));
            renderRecentFilesList();

            els.dropzone.classList.add('hidden');
            els.resumeEditWorkspace.classList.remove('hidden');
            els.pStatus.textContent = 'Resume Active';
            showToast('Resume parsed successfully!', 'success');
        } catch (error) {
            console.error(error);
            showToast(error.message || 'Error processing uploaded file', 'error');
        } finally {
            els.dropzoneLoader.classList.add('hidden');
            els.selectFileBtn.disabled = false;
        }
    }

    // --- Tab Processors ---

    // ATS Scan Trigger
    async function triggerAtsScan() {
        if (!state.resumeRawText) {
            showToast('Please upload or enter a resume first.', 'warning');
            switchWorkspaceTab('upload-editor');
            return;
        }

        els.atsLoader.classList.remove('hidden');
        els.atsResultsDashboard.classList.add('hidden');
        
        try {
            const analysis = await API.analyzeATS(state.resumeRawText);
            renderAtsResults(analysis);
            showToast('ATS Scan complete!', 'success');
        } catch (error) {
            showToast(error.message || 'ATS audit failed.', 'error');
        } finally {
            els.atsLoader.classList.add('hidden');
        }
    }

    function renderAtsResults(data) {
        els.atsResultsDashboard.classList.remove('hidden');
        
        // Score
        const score = data.score || 0;
        els.atsScoreValue.textContent = score;
        
        // Progress SVG Ring animation
        const circle = els.atsScoreCircle;
        const radius = circle.r.baseVal.value;
        const circumference = 2 * Math.PI * radius;
        const offset = circumference - (score / 100) * circumference;
        circle.style.strokeDasharray = `${circumference} ${circumference}`;
        circle.style.strokeDashoffset = offset;
        
        // Color coding score
        if (score >= 80) {
            circle.style.stroke = 'var(--success-color)';
            els.atsScoreLabel.textContent = 'Excellent Compatibility';
            els.atsScoreLabel.className = 'score-label mt-4 text-success';
        } else if (score >= 60) {
            circle.style.stroke = 'var(--warning-color)';
            els.atsScoreLabel.textContent = 'Moderate Compatibility';
            els.atsScoreLabel.className = 'score-label mt-4 text-warning';
        } else {
            circle.style.stroke = 'var(--danger-color)';
            els.atsScoreLabel.textContent = 'Critical Action Required';
            els.atsScoreLabel.className = 'score-label mt-4 text-danger';
        }

        // Strengths & Weaknesses
        els.atsStrengthsSummary.textContent = data.resume_strength || 'The resume is readable and clear.';
        
        els.atsWeakSectionsList.innerHTML = '';
        if (data.weak_sections && data.weak_sections.length > 0) {
            data.weak_sections.forEach(w => {
                const li = document.createElement('li');
                li.innerHTML = `<strong>${w.section}:</strong> ${w.reason}`;
                els.atsWeakSectionsList.appendChild(li);
            });
        } else {
            els.atsWeakSectionsList.innerHTML = '<li style="color:var(--success-color);">✓ No critical weaknesses identified!</li>';
        }

        // Keywords
        els.atsFoundKeywords.innerHTML = '';
        if (data.keyword_analysis && data.keyword_analysis.identified && data.keyword_analysis.identified.length > 0) {
            data.keyword_analysis.identified.forEach(kw => {
                const span = document.createElement('span');
                span.className = 'keyword-tag success';
                span.textContent = kw;
                els.atsFoundKeywords.appendChild(span);
            });
        } else {
            els.atsFoundKeywords.innerHTML = '<span class="text-secondary">No key keywords detected.</span>';
        }

        els.atsMissingKeywords.innerHTML = '';
        if (data.keyword_analysis && data.keyword_analysis.missing && data.keyword_analysis.missing.length > 0) {
            data.keyword_analysis.missing.forEach(kw => {
                const span = document.createElement('span');
                span.className = 'keyword-tag danger';
                span.textContent = kw;
                els.atsMissingKeywords.appendChild(span);
            });
        } else {
            els.atsMissingKeywords.innerHTML = '<span class="text-secondary">No missing keywords recommended.</span>';
        }

        // Skills Analysis
        els.atsSkillsStrengths.innerHTML = '';
        if (data.skills_analysis && data.skills_analysis.strengths && data.skills_analysis.strengths.length > 0) {
            data.skills_analysis.strengths.forEach(s => {
                const li = document.createElement('li');
                li.textContent = s;
                els.atsSkillsStrengths.appendChild(li);
            });
        }

        els.atsSkillsGaps.innerHTML = '';
        if (data.skills_analysis && data.skills_analysis.gaps && data.skills_analysis.gaps.length > 0) {
            data.skills_analysis.gaps.forEach(g => {
                const li = document.createElement('li');
                li.textContent = g;
                els.atsSkillsGaps.appendChild(li);
            });
        }

        // Suggestions List
        els.atsSuggestionsList.innerHTML = '';
        if (data.suggestions && data.suggestions.length > 0) {
            data.suggestions.forEach(s => {
                const li = document.createElement('li');
                li.textContent = s;
                els.atsSuggestionsList.appendChild(li);
            });
        }
    }

    // JD Matcher Trigger
    async function triggerJdMatch() {
        const jd = els.jdTextarea.value.trim();
        if (!state.resumeRawText) {
            showToast('Please upload or enter a resume first.', 'warning');
            switchWorkspaceTab('upload-editor');
            return;
        }
        if (!jd) {
            showToast('Please paste a Job Description to compare.', 'warning');
            els.jdTextarea.focus();
            return;
        }

        els.jdLoader.classList.remove('hidden');
        els.jdResults.classList.add('hidden');

        try {
            const comparison = await API.compareJD(state.resumeRawText, jd);
            renderJdResults(comparison);
            showToast('Job comparison complete!', 'success');
        } catch (error) {
            showToast(error.message || 'Job match analysis failed.', 'error');
        } finally {
            els.jdLoader.classList.add('hidden');
        }
    }

    function renderJdResults(data) {
        els.jdResults.classList.remove('hidden');

        // Score
        const pct = data.match_percentage || 0;
        els.jdScoreValue.textContent = pct;
        
        const circle = els.jdScoreCircle;
        const radius = circle.r.baseVal.value;
        const circumference = 2 * Math.PI * radius;
        const offset = circumference - (pct / 100) * circumference;
        circle.style.strokeDasharray = `${circumference} ${circumference}`;
        circle.style.strokeDashoffset = offset;

        if (pct >= 75) {
            circle.style.stroke = 'var(--success-color)';
        } else if (pct >= 50) {
            circle.style.stroke = 'var(--warning-color)';
        } else {
            circle.style.stroke = 'var(--danger-color)';
        }

        // Missing Skills
        els.jdMissingSkills.innerHTML = '';
        if (data.missing_skills && data.missing_skills.length > 0) {
            data.missing_skills.forEach(skill => {
                const span = document.createElement('span');
                span.className = 'keyword-tag danger';
                span.textContent = skill;
                els.jdMissingSkills.appendChild(span);
            });
        } else {
            els.jdMissingSkills.innerHTML = '<span class="text-success">✓ Perfect skills match for this role!</span>';
        }

        // Suggestions
        els.jdSuggestionsList.innerHTML = '';
        if (data.suggested_improvements && data.suggested_improvements.length > 0) {
            data.suggested_improvements.forEach(s => {
                const li = document.createElement('li');
                li.textContent = s;
                els.jdSuggestionsList.appendChild(li);
            });
        }

        // Optimized Bullets
        els.jdBulletsList.innerHTML = '';
        if (data.optimized_bullets && data.optimized_bullets.length > 0) {
            data.optimized_bullets.forEach(b => {
                const li = document.createElement('li');
                li.textContent = b;
                els.jdBulletsList.appendChild(li);
            });
        }
    }

    // Cover Letter Generator
    async function triggerCoverLetterGen() {
        const comp = els.clCompany.value.trim();
        const pos = els.clPosition.value.trim();
        let jd = els.clJd.value.trim();

        if (!state.resumeRawText) {
            showToast('Please upload or enter a resume first.', 'warning');
            switchWorkspaceTab('upload-editor');
            return;
        }
        if (!comp || !pos) {
            showToast('Please specify the Company Name and Position.', 'warning');
            return;
        }

        // Fall back to JD Matcher text if empty
        if (!jd) {
            jd = els.jdTextarea.value.trim();
            els.clJd.value = jd;
        }
        if (!jd) {
            showToast('Please paste a Job Description details.', 'warning');
            els.clJd.focus();
            return;
        }

        els.clLoader.classList.remove('hidden');
        els.coverLetterOutput.value = '';
        els.clActionsRow.classList.add('hidden');

        try {
            const result = await API.generateCoverLetter(state.resumeRawText, jd, comp, pos);
            els.coverLetterOutput.value = result.cover_letter;
            els.clActionsRow.classList.remove('hidden');
            showToast('Cover Letter drafted successfully!', 'success');
        } catch (error) {
            showToast(error.message || 'Failed to draft Cover Letter.', 'error');
        } finally {
            els.clLoader.classList.add('hidden');
        }
    }

    // Interview Prep Sheet Generator
    async function triggerInterviewPrepGen() {
        let jd = els.jdTextarea.value.trim();
        if (!state.resumeRawText) {
            showToast('Please upload or enter a resume first.', 'warning');
            switchWorkspaceTab('upload-editor');
            return;
        }
        if (!jd) {
            showToast('Please paste a target Job Description in the Job Matcher first.', 'warning');
            switchWorkspaceTab('jd-compare');
            return;
        }

        els.interviewLoader.classList.remove('hidden');
        els.interviewResults.classList.add('hidden');
        
        try {
            const data = await API.generateInterviewPrep(state.resumeRawText, jd);
            
            // Store results on triggers elements
            els.interviewResults.dataset.prepData = JSON.stringify(data);
            
            // Set active category tab to HR
            els.intTabs.forEach(t => t.classList.remove('active'));
            document.querySelector('[data-int-tab="int-hr"]').classList.add('active');
            
            renderInterviewCategory('hr', data.hr);
            els.interviewResults.classList.remove('hidden');
            els.interviewTriggerCard.classList.add('hidden');
            showToast('Interview Q&As generated successfully!', 'success');
        } catch (error) {
            showToast(error.message || 'Interview prep failed.', 'error');
        } finally {
            els.interviewLoader.classList.add('hidden');
        }
    }

    function renderInterviewCategory(categoryKey, qaList) {
        els.interviewActiveQaList.innerHTML = '';
        if (!qaList || qaList.length === 0) {
            els.interviewActiveQaList.innerHTML = '<p class="text-secondary">No questions found in this category.</p>';
            return;
        }

        qaList.forEach((qa, idx) => {
            const item = document.createElement('div');
            item.className = 'accordion-item';
            item.innerHTML = `
                <div class="accordion-header">
                    <span class="accordion-title">${qa.question}</span>
                    <span class="accordion-icon"><i data-lucide="chevron-down"></i></span>
                </div>
                <div class="accordion-body">
                    <div class="answer-label">Suggested Strategy & Answer:</div>
                    <div class="answer-text">${qa.answer}</div>
                </div>
            `;
            
            const header = item.querySelector('.accordion-header');
            const body = item.querySelector('.accordion-body');
            header.addEventListener('click', () => {
                const isActive = item.classList.contains('active');
                
                // Close others
                document.querySelectorAll('.accordion-item').forEach(el => {
                    el.classList.remove('active');
                    el.querySelector('.accordion-body').style.display = 'none';
                });
                
                if (!isActive) {
                    item.classList.add('active');
                    body.style.display = 'block';
                }
            });
            
            els.interviewActiveQaList.appendChild(item);
        });
        
        lucide.createIcons();
    }

    // Custom Section Generator
    async function triggerSectionGen() {
        const sec = els.secName.value;
        const context = els.secContext.value.trim();

        if (!context) {
            showToast('Please enter some raw details or bullet points to expand.', 'warning');
            els.secContext.focus();
            return;
        }

        els.secLoader.classList.remove('hidden');
        els.sectionOutput.value = '';

        try {
            const result = await API.generateSection(sec, context);
            els.sectionOutput.value = result.content;
            showToast(`${sec} section generated!`, 'success');
        } catch (error) {
            showToast(error.message || 'Failed to generate section.', 'error');
        } finally {
            els.secLoader.classList.add('hidden');
        }
    }

    // AI Custom Edit Actions
    async function triggerAiEdit(instruction) {
        if (!state.resumeData) {
            showToast('Please upload or parse a resume first.', 'warning');
            return;
        }

        els.editorSkeleton.classList.remove('hidden');
        els.editorFormContent.classList.add('hidden');

        try {
            const updated = await API.editResume(state.resumeData, instruction);
            state.resumeData = updated;
            populateEditorFields(updated);
            reconstructRawText();
            showToast('AI modification completed!', 'success');
        } catch (error) {
            showToast(error.message || 'AI Edit request failed.', 'error');
        } finally {
            els.editorSkeleton.classList.add('hidden');
            els.editorFormContent.classList.remove('hidden');
        }
    }

    // Render Live Preview Compile
    function renderCompiledResume() {
        const html = Templates.compile(state.currentTemplate, state.resumeData);
        els.compiledResumePreview.innerHTML = html;
        
        // Apply specific styles if needed based on templates names
        const frame = els.compiledResumePreview;
        
        // We override family styles based on template chips
        if (state.currentTemplate === 'professional') {
            frame.style.fontFamily = "'Times New Roman', Times, serif";
            frame.style.fontSize = "10.5pt";
        } else if (state.currentTemplate === 'minimal') {
            frame.style.fontFamily = "'Inter', sans-serif";
            frame.style.fontSize = "9.5pt";
        } else {
            frame.style.fontFamily = "Arial, Helvetica, sans-serif";
            frame.style.fontSize = "10pt";
        }
    }

    // Trigger Docx Export
    async function triggerDocxExport() {
        if (!state.resumeData) {
            showToast('No resume data to export.', 'warning');
            return;
        }
        showToast('Preparing Word document...', 'info', 1500);
        try {
            await API.exportDOCX(state.resumeData);
            showToast('Word export downloaded!', 'success');
        } catch (error) {
            showToast(error.message || 'Failed to download Word document.', 'error');
        }
    }

    // Trigger PDF Export
    async function triggerPdfExport() {
        if (!state.resumeData) {
            showToast('No resume data to export.', 'warning');
            return;
        }
        showToast('Generating PDF document...', 'info', 1500);
        try {
            await API.exportPDF(state.resumeData);
            showToast('PDF download started!', 'success');
        } catch (error) {
            showToast(error.message || 'Failed to download PDF document.', 'error');
        }
    }

    // --- Floating Career Coach Chatbox ---

    function initializeChatLogs() {
        if (state.chatHistory.length === 0) {
            return; // keep welcome prompt
        }
        
        // Remove welcome prompt and render history
        els.chatMessageLog.innerHTML = '';
        state.chatHistory.forEach(msg => {
            appendChatMessage(msg.role, msg.content);
        });
    }

    function appendChatMessage(role, content) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message ${role === 'user' ? 'user' : 'system'}`;
        
        // Format basic Markdown headers or links manually
        let formattedText = content
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/`([^`]+)`/g, '<code>$1</code>')
            .replace(/\n/g, '<br>');
            
        messageDiv.innerHTML = `<div class="chat-bubble">${formattedText}</div>`;
        els.chatMessageLog.appendChild(messageDiv);
        els.chatMessageLog.scrollTop = els.chatMessageLog.scrollHeight;
        return messageDiv;
    }

    async function sendChatMessage() {
        const text = els.chatInputField.value.trim();
        if (!text) return;

        // Append User text
        appendChatMessage('user', text);
        els.chatInputField.value = '';
        
        // Append Empty assistant message for streaming
        const botMessage = appendChatMessage('assistant', '');
        const bubble = botMessage.querySelector('.chat-bubble');
        
        // Add loading spinner
        bubble.innerHTML = '<div class="spinner" style="width:20px; height:20px; border-width:2px; margin: 0 auto;"></div>';

        // Prepare History Payload (include last 6 messages to save context size)
        state.chatHistory.push({ role: 'user', content: text });
        const recentHistory = state.chatHistory.slice(-8);

        let botReplyBuffer = '';

        await API.streamChat(
            recentHistory,
            // onToken
            (token) => {
                if (botReplyBuffer === '') {
                    bubble.innerHTML = ''; // clear loader
                }
                botReplyBuffer += token;
                
                // Format Markdown helper
                let formattedText = botReplyBuffer
                    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                    .replace(/\*(.*?)\*/g, '<em>$1</em>')
                    .replace(/`([^`]+)`/g, '<code>$1</code>')
                    .replace(/\n/g, '<br>');
                
                bubble.innerHTML = formattedText;
                els.chatMessageLog.scrollTop = els.chatMessageLog.scrollHeight;
            },
            // onComplete
            () => {
                state.chatHistory.push({ role: 'assistant', content: botReplyBuffer });
                localStorage.setItem('resumeai_chat_history', JSON.stringify(state.chatHistory));
            },
            // onError
            (err) => {
                bubble.innerHTML = `<span style="color:var(--danger-color); font-weight:bold;">Error: ${err.message}</span>`;
            }
        );
    }

    // Star rating handler in feedback
    function setFeedbackStarRating(val) {
        state.feedbackRating = val;
        els.fbRatingValue.value = val;
        els.starRatings.forEach(star => {
            const starVal = parseInt(star.getAttribute('data-value'));
            if (starVal <= val) {
                star.classList.add('active');
            } else {
                star.classList.remove('active');
            }
        });
    }

    // Submit platform feedback
    async function submitFeedbackForm() {
        const payload = {
            name: els.fbName.value.trim(),
            email: els.fbEmail.value.trim(),
            rating: parseInt(els.fbRatingValue.value),
            comments: els.fbComments.value.trim()
        };

        try {
            await API.submitFeedback(payload);
            showToast('Feedback submitted successfully! Thank you.', 'success');
            
            // Reset fields
            els.fbName.value = '';
            els.fbEmail.value = '';
            els.fbComments.value = '';
            setFeedbackStarRating(5);
            
            els.feedbackModal.close();
        } catch (error) {
            showToast('Failed to submit feedback.', 'error');
        }
    }

    // --- EVENT LISTENERS ---

    // Navigation and Routing Event handlers
    els.logoBtn.addEventListener('click', (e) => { e.preventDefault(); switchView('home'); });
    els.backToHomeBtn.addEventListener('click', () => switchView('home'));
    els.launchWorkspaceBtn.addEventListener('click', () => switchView('workspace'));
    els.mobileLaunchBtn.addEventListener('click', () => { els.mobileMenu.style.display = 'none'; switchView('workspace'); });
    els.heroGetStartedBtn.addEventListener('click', () => switchView('workspace'));
    els.heroExploreFeaturesBtn.addEventListener('click', () => {
        document.getElementById('features').scrollIntoView({ behavior: 'smooth' });
    });

    // Landing Features quick actions
    els.fCardEditor.addEventListener('click', () => { switchView('workspace'); switchWorkspaceTab('upload-editor'); });
    els.fCardAts.addEventListener('click', () => { switchView('workspace'); switchWorkspaceTab('ats-analyzer'); });
    els.fCardJd.addEventListener('click', () => { switchView('workspace'); switchWorkspaceTab('jd-compare'); });
    els.fCardCover.addEventListener('click', () => { switchView('workspace'); switchWorkspaceTab('cover-letter'); });
    els.fCardInterview.addEventListener('click', () => { switchView('workspace'); switchWorkspaceTab('interview-prep'); });
    els.fCardTemplates.addEventListener('click', () => { switchView('workspace'); switchWorkspaceTab('preview-export'); });

    // Header Mobile Menu dropdown toggle
    els.mobileMenuToggle.addEventListener('click', () => {
        const isVisible = els.mobileMenu.style.display === 'flex';
        els.mobileMenu.style.display = isVisible ? 'none' : 'flex';
    });

    // Theme Toggle Handler
    els.themeToggle.addEventListener('click', () => {
        const newTheme = state.theme === 'dark' ? 'light' : 'dark';
        applyTheme(newTheme);
    });

    // Modals buttons mapping
    els.openSettingsBtn.addEventListener('click', () => els.settingsModal.showModal());
    els.mobileSettingsBtn.addEventListener('click', () => { els.mobileMenu.style.display = 'none'; els.settingsModal.showModal(); });
    els.closeSettingsModal.addEventListener('click', () => els.settingsModal.close());
    els.saveSettingsBtn.addEventListener('click', saveSettings);
    els.resetSettingsBtn.addEventListener('click', () => {
        localStorage.removeItem('resumeai_openai_key');
        localStorage.removeItem('resumeai_username');
        els.settingsApiKey.value = '';
        els.settingsUsername.value = 'Resume Guest';
        updateProfileUI('Resume Guest');
        showToast('Settings reset to defaults', 'info');
        els.settingsModal.close();
        checkBackendApiKeyStatus();
    });

    els.footerFeedbackLink.addEventListener('click', (e) => { e.preventDefault(); els.feedbackModal.showModal(); });
    els.closeFeedbackModal.addEventListener('click', () => els.feedbackModal.close());
    els.cancelFeedbackBtn.addEventListener('click', () => els.feedbackModal.close());
    els.submitFeedbackBtn.addEventListener('click', submitFeedbackForm);

    els.footerShortcutsLink.addEventListener('click', (e) => {
        e.preventDefault();
        showToast('Keyboard Shortcuts: Ctrl+Alt+W (Workspace), Ctrl+Alt+S (Scan), Ctrl+Alt+C (Chat)', 'info', 6000);
    });

    els.starRatings.forEach(star => {
        star.addEventListener('click', () => {
            const val = parseInt(star.getAttribute('data-value'));
            setFeedbackStarRating(val);
        });
    });

    // Sidebar items switching
    els.sidebarItems.forEach(item => {
        item.addEventListener('click', () => {
            const tabId = item.getAttribute('data-workspace-tab');
            switchWorkspaceTab(tabId);
        });
    });

    // Upload & Drag Drop handlers
    els.selectFileBtn.addEventListener('click', () => els.fileInput.click());
    els.fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFileUpload(e.target.files[0]);
        }
    });

    els.dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        els.dropzone.style.borderColor = 'var(--primary-color)';
        els.dropzone.style.backgroundColor = 'var(--primary-glow)';
    });

    els.dropzone.addEventListener('dragleave', () => {
        els.dropzone.style.borderColor = 'var(--border-color)';
        els.dropzone.style.backgroundColor = 'rgba(255, 255, 255, 0.01)';
    });

    els.dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        els.dropzone.style.borderColor = 'var(--border-color)';
        els.dropzone.style.backgroundColor = 'rgba(255, 255, 255, 0.01)';
        
        if (e.dataTransfer.files.length > 0) {
            handleFileUpload(e.dataTransfer.files[0]);
        }
    });

    // Paste Text handlers
    els.pasteTextBtn.addEventListener('click', () => {
        els.dropzone.classList.add('hidden');
        els.pasteBlock.classList.remove('hidden');
    });

    els.cancelPasteBtn.addEventListener('click', () => {
        els.pasteBlock.classList.add('hidden');
        els.dropzone.classList.remove('hidden');
    });

    els.submitPasteBtn.addEventListener('click', async () => {
        const text = els.pasteTextarea.value.trim();
        if (!text) {
            showToast('Please enter resume text to parse.', 'warning');
            return;
        }

        els.submitPasteBtn.disabled = true;
        els.submitPasteBtn.innerHTML = 'Parsing... <div class="spinner" style="width:14px; height:14px; border-width:2px; display:inline-block; margin-left:4px;"></div>';

        try {
            // Since we don't have a binary file, mock a standard File object or directly invoke parser.
            // In API we just send a mock payload or use a mock filename.
            const rawResponse = await fetch('/api/upload', {
                method: 'POST',
                body: (() => {
                    const fd = new FormData();
                    const blob = new Blob([text], { type: 'text/plain' });
                    fd.append('file', blob, 'resume_paste.txt');
                    return fd;
                })()
            });

            if (!rawResponse.ok) {
                const err = await rawResponse.json();
                throw new Error(err.detail || 'Parser error');
            }

            const result = await rawResponse.json();
            state.resumeRawText = result.raw_text;
            state.resumeData = result.resume_data;

            populateEditorFields(result.resume_data);
            
            // Save to file history
            state.recentFiles = state.recentFiles.filter(f => f.name !== 'Pasted_Resume.txt');
            state.recentFiles.unshift({
                name: 'Pasted_Resume.txt',
                date: new Date().toLocaleDateString(),
                rawText: result.raw_text,
                resumeData: result.resume_data
            });
            localStorage.setItem('resumeai_recent_files', JSON.stringify(state.recentFiles));
            renderRecentFilesList();

            els.pasteBlock.classList.add('hidden');
            els.resumeEditWorkspace.classList.remove('hidden');
            els.pStatus.textContent = 'Resume Active';
            showToast('Resume parsed successfully!', 'success');
        } catch (error) {
            showToast(error.message || 'Parsing failed', 'error');
        } finally {
            els.submitPasteBtn.disabled = false;
            els.submitPasteBtn.innerHTML = 'Parse Resume <i data-lucide="sparkles"></i>';
            lucide.createIcons();
        }
    });

    // Editor tab switches (Personal, summary, skills...)
    els.formTabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            els.formTabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const tabPaneId = btn.getAttribute('data-form-tab');
            els.formPanes.forEach(pane => {
                if (pane.id === tabPaneId) {
                    pane.classList.add('active');
                } else {
                    pane.classList.remove('active');
                }
            });
        });
    });

    // Adding dynamic items in editor
    document.getElementById('add-experience-btn').addEventListener('click', () => addExperienceBlock());
    document.getElementById('add-project-btn').addEventListener('click', () => addProjectBlock());
    document.getElementById('add-education-btn').addEventListener('click', () => addEducationBlock());

    // Save changes
    els.saveLocalBtn.addEventListener('click', () => {
        harvestEditorFields();
        showToast('Changes saved locally and preview updated!', 'success');
    });

    els.analyzeDirectBtn.addEventListener('click', () => {
        harvestEditorFields();
        switchWorkspaceTab('ats-analyzer');
    });

    // AI Actions in Editor
    els.aiQuickActions.forEach(btn => {
        btn.addEventListener('click', () => {
            const act = btn.getAttribute('data-action');
            harvestEditorFields();
            triggerAiEdit(act);
        });
    });

    els.applyCustomAiBtn.addEventListener('click', () => {
        const inst = els.customAiInstruction.value.trim();
        if (!inst) {
            showToast('Please type some instruction first.', 'warning');
            els.customAiInstruction.focus();
            return;
        }
        harvestEditorFields();
        triggerAiEdit(inst);
        els.customAiInstruction.value = '';
    });

    // ATS Results Actions
    els.refreshAtsBtn.addEventListener('click', triggerAtsScan);

    // Job Description Matcher Actions
    els.runJdMatchBtn.addEventListener('click', triggerJdMatch);

    // Cover Letter actions
    els.generateClBtn.addEventListener('click', triggerCoverLetterGen);
    els.copyClBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(els.coverLetterOutput.value);
        showToast('Cover Letter copied to clipboard!', 'success');
    });
    els.downloadClBtn.addEventListener('click', () => {
        const text = els.coverLetterOutput.value;
        const blob = new Blob([text], { type: 'text/plain' });
        API.triggerFileDownload(blob, 'cover_letter.txt');
        showToast('Downloading cover letter text...', 'success');
    });

    // Interview Prep actions
    els.generatePrepBtn.addEventListener('click', triggerInterviewPrepGen);
    els.intTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            els.intTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            const rawData = els.interviewResults.dataset.prepData;
            if (!rawData) return;
            
            const data = JSON.parse(rawData);
            const categoryKey = tab.getAttribute('data-int-tab');
            
            if (categoryKey === 'int-hr') renderInterviewCategory('hr', data.hr);
            if (categoryKey === 'int-tech') renderInterviewCategory('technical', data.technical);
            if (categoryKey === 'int-beh') renderInterviewCategory('behavioral', data.behavioral);
            if (categoryKey === 'int-proj') renderInterviewCategory('project', data.project);
            if (categoryKey === 'int-sw') renderInterviewCategory('strength_weakness', data.strength_weakness);
        });
    });

    // Section Wizard actions
    els.generateSectionBtn.addEventListener('click', triggerSectionGen);
    els.copySectionBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(els.sectionOutput.value);
        showToast('Section content copied to clipboard!', 'success');
    });

    // Template selection actions
    els.templateChips.forEach(chip => {
        chip.addEventListener('click', () => {
            els.templateChips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            state.currentTemplate = chip.getAttribute('data-template');
            renderCompiledResume();
        });
    });

    // Export PDF/DOCX
    els.exportDocxBtn.addEventListener('click', triggerDocxExport);
    els.exportPdfBtn.addEventListener('click', triggerPdfExport);
    els.printBrowserBtn.addEventListener('click', () => {
        window.print();
    });

    // Floating Chat Assistant controls
    els.chatLauncher.addEventListener('click', () => {
        const isHidden = els.chatWindow.classList.contains('hidden');
        if (isHidden) {
            els.chatWindow.classList.remove('hidden');
            els.chatLauncher.querySelector('.chat-icon-open').classList.add('hidden');
            els.chatLauncher.querySelector('.chat-icon-close').classList.remove('hidden');
            els.chatLauncher.querySelector('.chat-badge').style.display = 'none'; // hide notification badge
        } else {
            els.chatWindow.classList.add('hidden');
            els.chatLauncher.querySelector('.chat-icon-open').classList.remove('hidden');
            els.chatLauncher.querySelector('.chat-icon-close').classList.add('hidden');
        }
    });

    els.chatHeaderClose.addEventListener('click', () => {
        els.chatWindow.classList.add('hidden');
        els.chatLauncher.querySelector('.chat-icon-open').classList.remove('hidden');
        els.chatLauncher.querySelector('.chat-icon-close').classList.add('hidden');
    });

    els.chatSendBtn.addEventListener('click', sendChatMessage);
    els.chatInputField.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendChatMessage();
        }
    });

    // Keyboard Shortcuts Listener
    window.addEventListener('keydown', (e) => {
        // Ctrl+Alt+W : Switch/Launch Workspace
        if (e.ctrlKey && e.altKey && e.key.toLowerCase() === 'w') {
            e.preventDefault();
            switchView('workspace');
            showToast('Workspace launched via shortcut', 'info', 1500);
        }
        
        // Ctrl+Alt+S : Run ATS Scan
        if (e.ctrlKey && e.altKey && e.key.toLowerCase() === 's') {
            e.preventDefault();
            switchView('workspace');
            switchWorkspaceTab('ats-analyzer');
            showToast('Triggered ATS Scan via shortcut', 'info', 1500);
        }

        // Ctrl+Alt+C : Toggle Chatbox
        if (e.ctrlKey && e.altKey && e.key.toLowerCase() === 'c') {
            e.preventDefault();
            els.chatLauncher.click();
        }
    });
});
