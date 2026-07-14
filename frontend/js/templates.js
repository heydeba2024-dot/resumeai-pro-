/* ResumeAI Pro Template Compiler Service */

const Templates = {
    // Main compile dispatcher
    compile(templateName, data) {
        if (!data) return '<p style="text-align:center; padding:40px; color:#666;">No resume data available. Upload a file or fill out the editor tabs.</p>';
        
        switch (templateName.toLowerCase()) {
            case 'modern':
                return this.compileModern(data);
            case 'professional':
                return this.compileProfessional(data);
            case 'creative':
                return this.compileCreative(data);
            case 'minimal':
                return this.compileMinimal(data);
            default:
                return this.compileModern(data);
        }
    },

    // 1. MODERN TEMPLATE
    compileModern(data) {
        const email = data.email ? `<div><span style="font-weight:bold; color:#4338ca;">Email:</span> ${data.email}</div>` : '';
        const phone = data.phone ? `<div><span style="font-weight:bold; color:#4338ca;">Phone:</span> ${data.phone}</div>` : '';
        const location = data.location ? `<div><span style="font-weight:bold; color:#4338ca;">Location:</span> ${data.location}</div>` : '';
        const website = data.website ? `<div><span style="font-weight:bold; color:#4338ca;">Web:</span> ${data.website}</div>` : '';

        // Skills blocks
        let skillsHtml = '';
        if (data.skills) {
            skillsHtml += '<div style="margin-bottom: 25px;">';
            skillsHtml += '<h3 style="font-size: 13pt; text-transform: uppercase; color: #4338ca; border-bottom: 2px solid #e5e7eb; padding-bottom: 5px; margin-bottom: 12px; font-weight:700;">Skills</h3>';
            
            if (data.skills.technical && data.skills.technical.length > 0) {
                skillsHtml += `<div style="margin-bottom: 10px;"><strong style="font-size: 9.5pt; color: #1f2937;">Technical:</strong><div style="font-size: 9pt; color: #4b5563; margin-top: 4px; line-height: 1.4;">${data.skills.technical.join(', ')}</div></div>`;
            }
            if (data.skills.soft && data.skills.soft.length > 0) {
                skillsHtml += `<div><strong style="font-size: 9.5pt; color: #1f2937;">Soft:</strong><div style="font-size: 9pt; color: #4b5563; margin-top: 4px; line-height: 1.4;">${data.skills.soft.join(', ')}</div></div>`;
            }
            skillsHtml += '</div>';
        }

        // Experiences
        let expHtml = '';
        if (data.experience && data.experience.length > 0) {
            expHtml += '<div style="margin-bottom: 25px;">';
            expHtml += '<h3 style="font-size: 14pt; color: #111827; border-bottom: 2px solid #4338ca; padding-bottom: 5px; margin-bottom: 15px; font-weight:700; text-transform: uppercase; letter-spacing:0.03em;">Work Experience</h3>';
            data.experience.forEach(job => {
                const descBullets = job.description ? job.description.split('\n').filter(b => b.trim()) : [];
                let bulletLines = '';
                descBullets.forEach(bullet => {
                    bulletLines += `<li style="margin-bottom: 4px; padding-left: 5px;">${bullet.replace(/^[•\-\*\s]+/, '')}</li>`;
                });
                
                expHtml += `
                    <div style="margin-bottom: 18px;">
                        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 4px;">
                            <strong style="font-size: 11pt; color: #111827;">${job.position || 'Position'}</strong>
                            <span style="font-size: 9pt; color: #6b7280; font-style: italic;">${job.duration || ''}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 6px; font-size: 10pt;">
                            <span style="color: #4f46e5; font-weight: 500;">${job.company || 'Company'}</span>
                            <span style="color: #6b7280; font-size: 9pt;">${job.location || ''}</span>
                        </div>
                        <ul style="margin: 0; padding-left: 15px; font-size: 9.5pt; color: #4b5563; line-height: 1.45; list-style-type: square;">
                            ${bulletLines}
                        </ul>
                    </div>
                `;
            });
            expHtml += '</div>';
        }

        // Projects
        let projHtml = '';
        if (data.projects && data.projects.length > 0) {
            projHtml += '<div style="margin-bottom: 25px;">';
            projHtml += '<h3 style="font-size: 14pt; color: #111827; border-bottom: 2px solid #4338ca; padding-bottom: 5px; margin-bottom: 15px; font-weight:700; text-transform: uppercase; letter-spacing:0.03em;">Key Projects</h3>';
            data.projects.forEach(p => {
                const bullets = p.description ? p.description.split('\n').filter(b => b.trim()) : [];
                let bulletLines = '';
                bullets.forEach(bullet => {
                    bulletLines += `<li style="margin-bottom: 4px; padding-left: 5px;">${bullet.replace(/^[•\-\*\s]+/, '')}</li>`;
                });

                projHtml += `
                    <div style="margin-bottom: 15px;">
                        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 4px;">
                            <strong style="font-size: 11pt; color: #111827;">${p.name || 'Project Name'}</strong>
                            <span style="font-size: 9pt; color: #6b7280; font-style: italic;">${p.technologies || ''}</span>
                        </div>
                        <ul style="margin: 0; padding-left: 15px; font-size: 9.5pt; color: #4b5563; line-height: 1.45; list-style-type: square;">
                            ${bulletLines}
                        </ul>
                    </div>
                `;
            });
            projHtml += '</div>';
        }

        // Education
        let eduHtml = '';
        if (data.education && data.education.length > 0) {
            eduHtml += '<div style="margin-bottom: 20px;">';
            eduHtml += '<h3 style="font-size: 14pt; color: #111827; border-bottom: 2px solid #4338ca; padding-bottom: 5px; margin-bottom: 15px; font-weight:700; text-transform: uppercase; letter-spacing:0.03em;">Education</h3>';
            data.education.forEach(edu => {
                eduHtml += `
                    <div style="margin-bottom: 12px;">
                        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2px;">
                            <strong style="font-size: 11pt; color: #111827;">${edu.degree || 'Degree'}</strong>
                            <span style="font-size: 9pt; color: #6b7280; font-style: italic;">${edu.duration || ''}</span>
                        </div>
                        <div style="font-size: 10pt; color: #4f46e5; font-weight:500; margin-bottom: 4px;">${edu.institution || 'University'}</div>
                        ${edu.description ? `<p style="font-size: 9.5pt; color: #4b5563; margin: 0; line-height:1.4;">${edu.description}</p>` : ''}
                    </div>
                `;
            });
            eduHtml += '</div>';
        }

        // Certs & Achievements (Extras)
        let extrasHtml = '';
        if ((data.certifications && data.certifications.length > 0) || (data.achievements && data.achievements.length > 0)) {
            if (data.certifications && data.certifications.length > 0) {
                extrasHtml += '<div style="margin-bottom: 20px;">';
                extrasHtml += '<h3 style="font-size: 13pt; text-transform: uppercase; color: #4338ca; border-bottom: 2px solid #e5e7eb; padding-bottom: 5px; margin-bottom: 12px; font-weight:700;">Certifications</h3>';
                extrasHtml += '<ul style="margin:0; padding-left: 15px; font-size: 9pt; color: #4b5563; line-height: 1.45;">';
                data.certifications.forEach(c => {
                    extrasHtml += `<li style="margin-bottom: 4px;">${c}</li>`;
                });
                extrasHtml += '</ul></div>';
            }
            if (data.achievements && data.achievements.length > 0) {
                extrasHtml += '<div style="margin-bottom: 20px;">';
                extrasHtml += '<h3 style="font-size: 13pt; text-transform: uppercase; color: #4338ca; border-bottom: 2px solid #e5e7eb; padding-bottom: 5px; margin-bottom: 12px; font-weight:700;">Achievements</h3>';
                extrasHtml += '<ul style="margin:0; padding-left: 15px; font-size: 9pt; color: #4b5563; line-height: 1.45;">';
                data.achievements.forEach(a => {
                    extrasHtml += `<li style="margin-bottom: 4px;">${a}</li>`;
                });
                extrasHtml += '</ul></div>';
            }
        }

        return `
            <div style="display: grid; grid-template-columns: 210px 1fr; gap: 40px; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;">
                <!-- Sidebar -->
                <div style="border-right: 1px solid #e5e7eb; padding-right: 25px; text-align: left;">
                    <div style="margin-bottom: 30px;">
                        <h1 style="font-size: 22pt; font-weight: 800; color: #111827; line-height: 1.1; margin-bottom: 10px; font-family:'Outfit', sans-serif;">${data.name || 'Your Name'}</h1>
                        <div style="font-size: 9pt; color: #4b5563; display: flex; flex-direction: column; gap: 6px;">
                            ${email}
                            ${phone}
                            ${location}
                            ${website}
                        </div>
                    </div>
                    ${skillsHtml}
                    ${extrasHtml}
                </div>
                
                <!-- Main Body -->
                <div style="text-align: left;">
                    ${data.summary ? `
                        <div style="margin-bottom: 25px;">
                            <h3 style="font-size: 14pt; color: #111827; border-bottom: 2px solid #4338ca; padding-bottom: 5px; margin-bottom: 12px; font-weight:700; text-transform: uppercase; letter-spacing:0.03em;">About Me</h3>
                            <p style="font-size: 10pt; color: #374151; margin: 0; line-height: 1.5;">${data.summary}</p>
                        </div>
                    ` : ''}
                    
                    ${expHtml}
                    ${projHtml}
                    ${eduHtml}
                </div>
            </div>
        `;
    },

    // 2. PROFESSIONAL TEMPLATE
    compileProfessional(data) {
        const contactLine = [data.email, data.phone, data.location, data.website].filter(Boolean).join('  |  ');
        
        let summaryHtml = '';
        if (data.summary) {
            summaryHtml = `
                <div style="margin-bottom: 20px;">
                    <h3 style="font-size: 11pt; font-weight: bold; text-transform: uppercase; border-bottom: 1px solid #111827; padding-bottom: 2px; margin-bottom: 8px; color: #111827; font-family: 'Times New Roman', Times, serif;">Summary</h3>
                    <p style="font-size: 10pt; color: #111827; margin: 0; line-height: 1.45; text-align: justify; font-family: 'Times New Roman', Times, serif;">${data.summary}</p>
                </div>
            `;
        }

        let skillsHtml = '';
        if (data.skills) {
            skillsHtml += '<div style="margin-bottom: 20px;">';
            skillsHtml += '<h3 style="font-size: 11pt; font-weight: bold; text-transform: uppercase; border-bottom: 1px solid #111827; padding-bottom: 2px; margin-bottom: 8px; color: #111827; font-family: 'Times New Roman', Times, serif;">Core Skills</h3>';
            
            const tech = data.skills.technical && data.skills.technical.length > 0 ? `<strong>Technical Skills:</strong> ${data.skills.technical.join(', ')}` : '';
            const soft = data.skills.soft && data.skills.soft.length > 0 ? `<strong>Soft Skills:</strong> ${data.skills.soft.join(', ')}` : '';
            
            if (tech) skillsHtml += `<div style="font-size: 10pt; margin-bottom: 4px; font-family: 'Times New Roman', Times, serif;">${tech}</div>`;
            if (soft) skillsHtml += `<div style="font-size: 10pt; font-family: 'Times New Roman', Times, serif;">${soft}</div>`;
            skillsHtml += '</div>';
        }

        let expHtml = '';
        if (data.experience && data.experience.length > 0) {
            expHtml += '<div style="margin-bottom: 20px;">';
            expHtml += '<h3 style="font-size: 11pt; font-weight: bold; text-transform: uppercase; border-bottom: 1px solid #111827; padding-bottom: 2px; margin-bottom: 8px; color: #111827; font-family: 'Times New Roman', Times, serif;">Professional Experience</h3>';
            
            data.experience.forEach(job => {
                const bullets = job.description ? job.description.split('\n').filter(b => b.trim()) : [];
                let bulletHtml = '';
                bullets.forEach(b => {
                    bulletHtml += `<li style="margin-bottom: 3px; font-family: 'Times New Roman', Times, serif;">${b.replace(/^[•\-\*\s]+/, '')}</li>`;
                });

                expHtml += `
                    <div style="margin-bottom: 12px;">
                        <table style="width: 100%; border-collapse: collapse; font-size: 10pt; font-family: 'Times New Roman', Times, serif; font-weight: bold; color: #111827; margin-bottom: 4px;">
                            <tr>
                                <td style="text-align: left;">${job.position || 'Position'}</td>
                                <td style="text-align: right;">${job.duration || ''}</td>
                            </tr>
                            <tr style="font-weight: normal; font-style: italic; color: #4b5563;">
                                <td style="text-align: left;">${job.company || 'Company'}</td>
                                <td style="text-align: right;">${job.location || ''}</td>
                            </tr>
                        </table>
                        <ul style="margin: 0; padding-left: 18px; font-size: 10pt; line-height: 1.4; text-align: justify; list-style-type: disc;">
                            ${bulletHtml}
                        </ul>
                    </div>
                `;
            });
            expHtml += '</div>';
        }

        let projHtml = '';
        if (data.projects && data.projects.length > 0) {
            projHtml += '<div style="margin-bottom: 20px;">';
            projHtml += '<h3 style="font-size: 11pt; font-weight: bold; text-transform: uppercase; border-bottom: 1px solid #111827; padding-bottom: 2px; margin-bottom: 8px; color: #111827; font-family: 'Times New Roman', Times, serif;">Technical Projects</h3>';
            
            data.projects.forEach(p => {
                const bullets = p.description ? p.description.split('\n').filter(b => b.trim()) : [];
                let bulletHtml = '';
                bullets.forEach(b => {
                    bulletHtml += `<li style="margin-bottom: 3px; font-family: 'Times New Roman', Times, serif;">${b.replace(/^[•\-\*\s]+/, '')}</li>`;
                });

                projHtml += `
                    <div style="margin-bottom: 10px;">
                        <table style="width: 100%; border-collapse: collapse; font-size: 10pt; font-family: 'Times New Roman', Times, serif; font-weight: bold; color: #111827; margin-bottom: 2px;">
                            <tr>
                                <td style="text-align: left;">${p.name || 'Project Name'}</td>
                                <td style="text-align: right; font-weight: normal; font-style: italic; color:#4b5563;">${p.technologies || ''}</td>
                            </tr>
                        </table>
                        <ul style="margin: 0; padding-left: 18px; font-size: 10pt; line-height: 1.4; text-align: justify; list-style-type: disc;">
                            ${bulletHtml}
                        </ul>
                    </div>
                `;
            });
            projHtml += '</div>';
        }

        let eduHtml = '';
        if (data.education && data.education.length > 0) {
            eduHtml += '<div style="margin-bottom: 20px;">';
            eduHtml += '<h3 style="font-size: 11pt; font-weight: bold; text-transform: uppercase; border-bottom: 1px solid #111827; padding-bottom: 2px; margin-bottom: 8px; color: #111827; font-family: 'Times New Roman', Times, serif;">Education</h3>';
            
            data.education.forEach(edu => {
                eduHtml += `
                    <div style="margin-bottom: 8px;">
                        <table style="width: 100%; border-collapse: collapse; font-size: 10pt; font-family: 'Times New Roman', Times, serif; font-weight: bold; color: #111827;">
                            <tr>
                                <td style="text-align: left;">${edu.institution || 'University'}</td>
                                <td style="text-align: right;">${edu.duration || ''}</td>
                            </tr>
                            <tr style="font-weight: normal; font-style: italic; color: #4b5563;">
                                <td style="text-align: left;">${edu.degree || 'Degree'}</td>
                                <td style="text-align: right;">${edu.description || ''}</td>
                            </tr>
                        </table>
                    </div>
                `;
            });
            eduHtml += '</div>';
        }

        let extrasHtml = '';
        if ((data.certifications && data.certifications.length > 0) || (data.achievements && data.achievements.length > 0)) {
            extrasHtml += '<div style="margin-bottom: 15px;">';
            extrasHtml += '<h3 style="font-size: 11pt; font-weight: bold; text-transform: uppercase; border-bottom: 1px solid #111827; padding-bottom: 2px; margin-bottom: 8px; color: #111827; font-family: 'Times New Roman', Times, serif;">Certifications & Achievements</h3>';
            extrasHtml += '<ul style="margin: 0; padding-left: 18px; font-size: 10pt; line-height: 1.4; font-family: \'Times New Roman\', Times, serif; list-style-type: square;">';
            
            if (data.certifications) {
                data.certifications.forEach(c => {
                    extrasHtml += `<li style="margin-bottom: 2px;">${c}</li>`;
                });
            }
            if (data.achievements) {
                data.achievements.forEach(a => {
                    extrasHtml += `<li style="margin-bottom: 2px;">${a}</li>`;
                });
            }
            extrasHtml += '</ul></div>';
        }

        return `
            <div style="font-family: 'Times New Roman', Times, serif; text-align: left; line-height: 1.45; padding: 0 10px;">
                <!-- Header -->
                <div style="text-align: center; margin-bottom: 18px;">
                    <h1 style="font-size: 18pt; font-weight: bold; color: #111827; margin-bottom: 6px; font-family: 'Times New Roman', Times, serif;">${data.name || 'Your Name'}</h1>
                    <div style="font-size: 9.5pt; color: #374151; font-family: 'Times New Roman', Times, serif; letter-spacing: 0.02em;">
                        ${contactLine}
                    </div>
                </div>
                
                ${summaryHtml}
                ${skillsHtml}
                ${expHtml}
                ${projHtml}
                ${eduHtml}
                ${extrasHtml}
            </div>
        `;
    },

    // 3. CREATIVE TEMPLATE
    compileCreative(data) {
        // Creative layout uses a top header bar with gradient effect and modern icons
        const email = data.email ? `<span style="margin-right: 15px;"><strong style="color: #a855f7;">✉</strong> ${data.email}</span>` : '';
        const phone = data.phone ? `<span style="margin-right: 15px;"><strong style="color: #a855f7;">📞</strong> ${data.phone}</span>` : '';
        const location = data.location ? `<span style="margin-right: 15px;"><strong style="color: #a855f7;">📍</strong> ${data.location}</span>` : '';
        const website = data.website ? `<span><strong style="color: #a855f7;">🌐</strong> ${data.website}</span>` : '';

        // Skills blocks in structured boxes
        let skillsHtml = '';
        if (data.skills) {
            skillsHtml += '<div style="margin-bottom: 22px;">';
            skillsHtml += '<h3 style="font-size: 12pt; color: #7c3aed; font-family:\'Outfit\', sans-serif; font-weight:700; margin-bottom: 10px; text-transform:uppercase; letter-spacing:0.04em;">Key Expertises</h3>';
            skillsHtml += '<div style="display:flex; flex-direction:column; gap:8px;">';
            
            if (data.skills.technical && data.skills.technical.length > 0) {
                skillsHtml += `<div><span style="font-weight:600; font-size:9.5pt; color:#111827;">Technical Stack:</span> <span style="font-size:9.5pt; color:#4b5563;">${data.skills.technical.join(' • ')}</span></div>`;
            }
            if (data.skills.soft && data.skills.soft.length > 0) {
                skillsHtml += `<div><span style="font-weight:600; font-size:9.5pt; color:#111827;">Soft Capabilities:</span> <span style="font-size:9.5pt; color:#4b5563;">${data.skills.soft.join(' • ')}</span></div>`;
            }
            skillsHtml += '</div></div>';
        }

        // Experiences
        let expHtml = '';
        if (data.experience && data.experience.length > 0) {
            expHtml += '<div style="margin-bottom: 22px;">';
            expHtml += '<h3 style="font-size: 12pt; color: #7c3aed; font-family:\'Outfit\', sans-serif; font-weight:700; margin-bottom: 12px; text-transform:uppercase; letter-spacing:0.04em;">Experience History</h3>';
            
            data.experience.forEach(job => {
                const descBullets = job.description ? job.description.split('\n').filter(b => b.trim()) : [];
                let bulletLines = '';
                descBullets.forEach(bullet => {
                    bulletLines += `<li style="margin-bottom: 4px; position:relative; padding-left:4px;">${bullet.replace(/^[•\-\*\s]+/, '')}</li>`;
                });
                
                expHtml += `
                    <div style="margin-bottom: 15px; border-left: 2px solid #a855f7; padding-left: 12px; margin-left: 4px;">
                        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 3px;">
                            <strong style="font-size: 10.5pt; color: #111827; font-family:\'Outfit\', sans-serif;">${job.position || 'Position'}</strong>
                            <span style="font-size: 8.5pt; color: #7c3aed; font-weight:600; background-color:#faf5ff; border:1px solid #f3e8ff; padding:2px 8px; border-radius:12px;">${job.duration || ''}</span>
                        </div>
                        <div style="font-size: 9.5pt; color: #6b7280; font-weight: 500; margin-bottom: 6px;">${job.company || 'Company'} | ${job.location || ''}</div>
                        <ul style="margin: 0; padding-left: 12px; font-size: 9.5pt; color: #4b5563; line-height: 1.45; list-style-type: circle;">
                            ${bulletLines}
                        </ul>
                    </div>
                `;
            });
            expHtml += '</div>';
        }

        // Projects
        let projHtml = '';
        if (data.projects && data.projects.length > 0) {
            projHtml += '<div style="margin-bottom: 22px;">';
            projHtml += '<h3 style="font-size: 12pt; color: #7c3aed; font-family:\'Outfit\', sans-serif; font-weight:700; margin-bottom: 12px; text-transform:uppercase; letter-spacing:0.04em;">Featured Projects</h3>';
            
            data.projects.forEach(p => {
                const bullets = p.description ? p.description.split('\n').filter(b => b.trim()) : [];
                let bulletLines = '';
                bullets.forEach(bullet => {
                    bulletLines += `<li style="margin-bottom: 4px; padding-left: 4px;">${bullet.replace(/^[•\-\*\s]+/, '')}</li>`;
                });

                projHtml += `
                    <div style="margin-bottom: 12px; border-left: 2px solid #a855f7; padding-left: 12px; margin-left: 4px;">
                        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 3px;">
                            <strong style="font-size: 10.5pt; color: #111827; font-family:\'Outfit\', sans-serif;">${p.name || 'Project Name'}</strong>
                            <span style="font-size: 8.5pt; color: #6b7280; font-style: italic;">${p.technologies || ''}</span>
                        </div>
                        <ul style="margin: 0; padding-left: 12px; font-size: 9.5pt; color: #4b5563; line-height: 1.45; list-style-type: circle;">
                            ${bulletLines}
                        </ul>
                    </div>
                `;
            });
            projHtml += '</div>';
        }

        // Education
        let eduHtml = '';
        if (data.education && data.education.length > 0) {
            eduHtml += '<div style="margin-bottom: 15px;">';
            eduHtml += '<h3 style="font-size: 12pt; color: #7c3aed; font-family:\'Outfit\', sans-serif; font-weight:700; margin-bottom: 12px; text-transform:uppercase; letter-spacing:0.04em;">Academic History</h3>';
            
            data.education.forEach(edu => {
                eduHtml += `
                    <div style="margin-bottom: 10px; border-left: 2px solid #a855f7; padding-left: 12px; margin-left: 4px;">
                        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2px;">
                            <strong style="font-size: 10.5pt; color: #111827; font-family:\'Outfit\', sans-serif;">${edu.degree || 'Degree'}</strong>
                            <span style="font-size: 8.5pt; color: #7c3aed; font-weight:600; background-color:#faf5ff; border:1px solid #f3e8ff; padding:2px 8px; border-radius:12px;">${edu.duration || ''}</span>
                        </div>
                        <div style="font-size: 9.5pt; color: #6b7280; font-weight:500; margin-bottom: 2px;">${edu.institution || 'University'}</div>
                        ${edu.description ? `<p style="font-size: 9pt; color: #4b5563; margin: 0; line-height:1.4;">${edu.description}</p>` : ''}
                    </div>
                `;
            });
            eduHtml += '</div>';
        }

        // Extras (Combined Certs & Achievements in boxes)
        let extrasHtml = '';
        if ((data.certifications && data.certifications.length > 0) || (data.achievements && data.achievements.length > 0)) {
            extrasHtml += '<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 15px;">';
            
            if (data.certifications && data.certifications.length > 0) {
                extrasHtml += `
                    <div style="background-color: #faf5ff; border: 1px solid #f3e8ff; padding: 14px; border-radius: 8px;">
                        <h4 style="font-size: 9.5pt; color: #7c3aed; font-weight: 700; margin-bottom: 8px; text-transform: uppercase;">Certifications</h4>
                        <ul style="margin: 0; padding-left: 12px; font-size: 9pt; color: #4b5563; line-height: 1.4;">
                `;
                data.certifications.forEach(c => {
                    extrasHtml += `<li style="margin-bottom: 3px;">${c}</li>`;
                });
                extrasHtml += '</ul></div>';
            }
            
            if (data.achievements && data.achievements.length > 0) {
                extrasHtml += `
                    <div style="background-color: #faf5ff; border: 1px solid #f3e8ff; padding: 14px; border-radius: 8px;">
                        <h4 style="font-size: 9.5pt; color: #7c3aed; font-weight: 700; margin-bottom: 8px; text-transform: uppercase;">Key Honors</h4>
                        <ul style="margin: 0; padding-left: 12px; font-size: 9pt; color: #4b5563; line-height: 1.4;">
                `;
                data.achievements.forEach(a => {
                    extrasHtml += `<li style="margin-bottom: 3px;">${a}</li>`;
                });
                extrasHtml += '</ul></div>';
            }
            extrasHtml += '</div>';
        }

        return `
            <div style="font-family: 'Outfit', 'Inter', sans-serif; text-align: left; line-height: 1.5;">
                <!-- Header Banner -->
                <div style="background: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%); padding: 30px; border-radius: 12px; color: #ffffff; margin-bottom: 22px; box-shadow: 0 4px 15px rgba(124, 58, 237, 0.15);">
                    <h1 style="font-size: 24pt; font-weight: 800; margin-bottom: 8px; letter-spacing:-0.01em;">${data.name || 'Your Name'}</h1>
                    <div style="font-size: 9.5pt; display: flex; flex-wrap: wrap; gap: 4px; color: rgba(255,255,255,0.9);">
                        ${email}
                        ${phone}
                        ${location}
                        ${website}
                    </div>
                </div>
                
                <!-- Main Body columns -->
                <div style="padding: 0 10px;">
                    ${data.summary ? `
                        <div style="margin-bottom: 22px; background-color:#f9fafb; border:1px solid #f3f4f6; padding:14px; border-radius:8px;">
                            <h3 style="font-size: 11pt; color: #7c3aed; font-weight: 700; margin-bottom: 6px; text-transform: uppercase; letter-spacing:0.04em;">Profile Statement</h3>
                            <p style="font-size: 9.5pt; color: #4b5563; margin: 0; line-height: 1.5;">${data.summary}</p>
                        </div>
                    ` : ''}
                    
                    ${skillsHtml}
                    ${expHtml}
                    ${projHtml}
                    ${eduHtml}
                    ${extrasHtml}
                </div>
            </div>
        `;
    },

    // 4. MINIMAL TEMPLATE
    compileMinimal(data) {
        const contactLine = [data.email, data.phone, data.location, data.website].filter(Boolean).join('  •  ');
        
        let summaryHtml = '';
        if (data.summary) {
            summaryHtml = `
                <div style="margin-bottom: 20px;">
                    <p style="font-size: 9.5pt; color: #374151; margin: 0; line-height: 1.5; text-align: left;">${data.summary}</p>
                </div>
            `;
        }

        let skillsHtml = '';
        if (data.skills) {
            skillsHtml += '<div style="margin-bottom: 20px;">';
            skillsHtml += '<h3 style="font-size: 10pt; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #e5e7eb; padding-bottom: 3px; margin-bottom: 8px; color: #111827;">Skills</h3>';
            
            const tech = data.skills.technical && data.skills.technical.length > 0 ? `<div style="margin-bottom:4px;"><span style="font-weight:600; color:#111827;">Core:</span> ${data.skills.technical.join(', ')}</div>` : '';
            const soft = data.skills.soft && data.skills.soft.length > 0 ? `<div><span style="font-weight:600; color:#111827;">Supporting:</span> ${data.skills.soft.join(', ')}</div>` : '';
            
            skillsHtml += `<div style="font-size: 9.5pt; color: #4b5563;">${tech}${soft}</div>`;
            skillsHtml += '</div>';
        }

        let expHtml = '';
        if (data.experience && data.experience.length > 0) {
            expHtml += '<div style="margin-bottom: 20px;">';
            expHtml += '<h3 style="font-size: 10pt; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #e5e7eb; padding-bottom: 3px; margin-bottom: 8px; color: #111827;">Experience</h3>';
            
            data.experience.forEach(job => {
                const bullets = job.description ? job.description.split('\n').filter(b => b.trim()) : [];
                let bulletHtml = '';
                bullets.forEach(b => {
                    bulletHtml += `<li style="margin-bottom: 3px; padding-left: 2px;">${b.replace(/^[•\-\*\s]+/, '')}</li>`;
                });

                expHtml += `
                    <div style="margin-bottom: 14px;">
                        <div style="display: flex; justify-content: space-between; align-items: baseline; font-size: 9.5pt; margin-bottom: 2px;">
                            <div>
                                <span style="font-weight: 600; color: #111827;">${job.position || 'Position'}</span>
                                <span style="color: #6b7280; font-weight: normal;"> at ${job.company || 'Company'}</span>
                            </div>
                            <span style="font-size: 9pt; color: #9ca3af;">${job.duration || ''}</span>
                        </div>
                        ${job.location ? `<div style="font-size: 8.5pt; color: #9ca3af; margin-bottom: 4px;">${job.location}</div>` : ''}
                        <ul style="margin: 0; padding-left: 12px; font-size: 9.2pt; color: #4b5563; line-height: 1.45; list-style-type: circle;">
                            ${bulletHtml}
                        </ul>
                    </div>
                `;
            });
            expHtml += '</div>';
        }

        let projHtml = '';
        if (data.projects && data.projects.length > 0) {
            projHtml += '<div style="margin-bottom: 20px;">';
            projHtml += '<h3 style="font-size: 10pt; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #e5e7eb; padding-bottom: 3px; margin-bottom: 8px; color: #111827;">Projects</h3>';
            
            data.projects.forEach(p => {
                const bullets = p.description ? p.description.split('\n').filter(b => b.trim()) : [];
                let bulletHtml = '';
                bullets.forEach(b => {
                    bulletHtml += `<li style="margin-bottom: 3px; padding-left: 2px;">${b.replace(/^[•\-\*\s]+/, '')}</li>`;
                });

                projHtml += `
                    <div style="margin-bottom: 12px;">
                        <div style="display: flex; justify-content: space-between; align-items: baseline; font-size: 9.5pt; margin-bottom: 2px;">
                            <div>
                                <strong style="font-weight: 600; color: #111827;">${p.name || 'Project Name'}</strong>
                                <span style="font-size: 8.5pt; color: #9ca3af; font-style: italic;"> (${p.technologies || ''})</span>
                            </div>
                        </div>
                        <ul style="margin: 0; padding-left: 12px; font-size: 9.2pt; color: #4b5563; line-height: 1.45; list-style-type: circle;">
                            ${bulletHtml}
                        </ul>
                    </div>
                `;
            });
            projHtml += '</div>';
        }

        let eduHtml = '';
        if (data.education && data.education.length > 0) {
            eduHtml += '<div style="margin-bottom: 20px;">';
            eduHtml += '<h3 style="font-size: 10pt; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #e5e7eb; padding-bottom: 3px; margin-bottom: 8px; color: #111827;">Education</h3>';
            
            data.education.forEach(edu => {
                eduHtml += `
                    <div style="margin-bottom: 10px;">
                        <div style="display: flex; justify-content: space-between; align-items: baseline; font-size: 9.5pt;">
                            <div>
                                <span style="font-weight: 600; color: #111827;">${edu.degree || 'Degree'}</span>
                                <span style="color:#6b7280;">, ${edu.institution || 'University'}</span>
                            </div>
                            <span style="font-size: 9pt; color: #9ca3af;">${edu.duration || ''}</span>
                        </div>
                        ${edu.description ? `<div style="font-size: 9pt; color: #6b7280; margin-top: 2px;">${edu.description}</div>` : ''}
                    </div>
                `;
            });
            eduHtml += '</div>';
        }

        let extrasHtml = '';
        if ((data.certifications && data.certifications.length > 0) || (data.achievements && data.achievements.length > 0)) {
            extrasHtml += '<div style="margin-bottom: 15px;">';
            extrasHtml += '<h3 style="font-size: 10pt; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #e5e7eb; padding-bottom: 3px; margin-bottom: 8px; color: #111827;">Certifications & Recognition</h3>';
            extrasHtml += '<ul style="margin: 0; padding-left: 12px; font-size: 9.2pt; color: #4b5563; line-height: 1.45; list-style-type: circle;">';
            
            if (data.certifications) {
                data.certifications.forEach(c => {
                    extrasHtml += `<li style="margin-bottom: 2px;">${c}</li>`;
                });
            }
            if (data.achievements) {
                data.achievements.forEach(a => {
                    extrasHtml += `<li style="margin-bottom: 2px;">${a}</li>`;
                });
            }
            extrasHtml += '</ul></div>';
        }

        return `
            <div style="font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; text-align: left; line-height: 1.5; padding: 0 20px;">
                <!-- Header -->
                <div style="border-bottom: 2px solid #111827; padding-bottom: 15px; margin-bottom: 20px;">
                    <h1 style="font-size: 20pt; font-weight: 700; color: #111827; margin-bottom: 6px; letter-spacing: -0.01em;">${data.name || 'Your Name'}</h1>
                    <div style="font-size: 9.2pt; color: #6b7280;">
                        ${contactLine}
                    </div>
                </div>
                
                ${summaryHtml}
                ${skillsHtml}
                ${expHtml}
                ${projHtml}
                ${eduHtml}
                ${extrasHtml}
            </div>
        `;
    }
};
