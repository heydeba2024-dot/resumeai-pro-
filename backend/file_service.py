import io
import docx
from pypdf import PdfReader
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract text from a PDF file using pypdf."""
    pdf_file = io.BytesIO(file_bytes)
    reader = PdfReader(pdf_file)
    text = ""
    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            text += page_text + "\n"
    return text.strip()

def extract_text_from_docx(file_bytes: bytes) -> str:
    """Extract text from a DOCX file using python-docx."""
    docx_file = io.BytesIO(file_bytes)
    doc = docx.Document(docx_file)
    text = []
    
    # Extract text from paragraphs
    for paragraph in doc.paragraphs:
        if paragraph.text:
            text.append(paragraph.text)
            
    # Extract text from tables if any exist
    for table in doc.tables:
        for row in table.rows:
            row_text = [cell.text for cell in row.cells if cell.text]
            if row_text:
                text.append(" | ".join(row_text))
                
    return "\n".join(text).strip()

def extract_text_from_txt(file_bytes: bytes) -> str:
    """Extract text from a plain text file."""
    for encoding in ('utf-8', 'latin-1', 'utf-16'):
        try:
            return file_bytes.decode(encoding).strip()
        except UnicodeDecodeError:
            continue
    raise ValueError("Could not decode text file with utf-8, latin-1, or utf-16.")

def extract_text(filename: str, file_bytes: bytes) -> str:
    """Route to correct extractor based on extension."""
    ext = filename.lower().split('.')[-1]
    if ext == 'pdf':
        return extract_text_from_pdf(file_bytes)
    elif ext in ('docx', 'doc'):
        return extract_text_from_docx(file_bytes)
    elif ext == 'txt':
        return extract_text_from_txt(file_bytes)
    else:
        raise ValueError(f"Unsupported file format: {ext}")

def export_docx(data: dict) -> bytes:
    """Generate a styled DOCX from resume JSON data."""
    doc = docx.Document()
    
    # Page setup
    sections = doc.sections
    for section in sections:
        section.top_margin = docx.shared.Inches(0.75)
        section.bottom_margin = docx.shared.Inches(0.75)
        section.left_margin = docx.shared.Inches(0.75)
        section.right_margin = docx.shared.Inches(0.75)
        
    # Styles Setup
    styles = doc.styles
    
    # Helper for adding custom headings
    def add_section_heading(text):
        p = doc.add_paragraph()
        run = p.add_run(text.upper())
        run.bold = True
        run.font.size = docx.shared.Pt(13)
        run.font.name = 'Arial'
        run.font.color.rgb = docx.shared.RGBColor(31, 41, 55) # Gray-800
        p.paragraph_format.space_before = docx.shared.Pt(12)
        p.paragraph_format.space_after = docx.shared.Pt(4)
        p.paragraph_format.keep_with_next = True
        
        # Add horizontal bottom border for clean look
        # (docx doesn't easily support bottom borders on paragraphs natively, 
        # so we rely on character underline or just simple text layout, or empty space.
        # Draw a simple line using dashes or underscores is standard, but keeping it clean works best.)
        
    # 1. Contact Information Header
    header_p = doc.add_paragraph()
    header_p.paragraph_format.alignment = docx.enum.text.WD_ALIGN_PARAGRAPH.CENTER
    header_p.paragraph_format.space_after = docx.shared.Pt(10)
    
    name_run = header_p.add_run(f"{data.get('name', 'Your Name')}\n")
    name_run.bold = True
    name_run.font.size = docx.shared.Pt(20)
    name_run.font.name = 'Arial'
    name_run.font.color.rgb = docx.shared.RGBColor(17, 24, 39) # Gray-900
    
    contact_parts = []
    if data.get('email'): contact_parts.append(data['email'])
    if data.get('phone'): contact_parts.append(data['phone'])
    if data.get('location'): contact_parts.append(data['location'])
    if data.get('website'): contact_parts.append(data['website'])
    
    contact_run = header_p.add_run(" | ".join(contact_parts))
    contact_run.font.size = docx.shared.Pt(10)
    contact_run.font.name = 'Arial'
    contact_run.font.color.rgb = docx.shared.RGBColor(75, 85, 99) # Gray-600

    # 2. Professional Summary
    summary = data.get('summary', '')
    if summary:
        add_section_heading("Professional Summary")
        p = doc.add_paragraph(summary)
        p.paragraph_format.space_after = docx.shared.Pt(8)
        p.paragraph_format.line_spacing = 1.15
        
    # 3. Skills
    skills = data.get('skills', {})
    if skills:
        add_section_heading("Skills")
        if isinstance(skills, dict):
            # Render categorized skills
            for category, items in skills.items():
                if items:
                    p = doc.add_paragraph()
                    cat_run = p.add_run(f"{category.title()}: ")
                    cat_run.bold = True
                    cat_run.font.name = 'Arial'
                    
                    if isinstance(items, list):
                        items_str = ", ".join(items)
                    else:
                        items_str = str(items)
                        
                    val_run = p.add_run(items_str)
                    val_run.font.name = 'Arial'
                    p.paragraph_format.space_after = docx.shared.Pt(4)
        elif isinstance(skills, list) and skills:
            p = doc.add_paragraph(", ".join(skills))
            p.paragraph_format.space_after = docx.shared.Pt(6)
            
    # 4. Work Experience
    experience = data.get('experience', [])
    if experience:
        add_section_heading("Work Experience")
        for job in experience:
            # Job Title and Company
            p = doc.add_paragraph()
            title_company_run = p.add_run(f"{job.get('position', 'Position')} - {job.get('company', 'Company')}")
            title_company_run.bold = True
            title_company_run.font.size = docx.shared.Pt(11)
            title_company_run.font.name = 'Arial'
            
            # Duration & Location on the right/same line
            duration = job.get('duration', '')
            location = job.get('location', '')
            meta_str = f" ({duration})" if duration else ""
            if location: meta_str += f" | {location}"
            
            meta_run = p.add_run(meta_str)
            meta_run.font.italic = True
            meta_run.font.size = docx.shared.Pt(10)
            meta_run.font.name = 'Arial'
            p.paragraph_format.space_after = docx.shared.Pt(3)
            p.paragraph_format.keep_with_next = True
            
            # Job Description (Bullets)
            desc = job.get('description', '')
            if desc:
                # Split descriptions by bullet points/newlines
                bullets = [b.strip().lstrip('•-*').strip() for b in desc.split('\n') if b.strip()]
                for bullet in bullets:
                    bullet_p = doc.add_paragraph(style='List Bullet')
                    bullet_run = bullet_p.add_run(bullet)
                    bullet_run.font.name = 'Arial'
                    bullet_run.font.size = docx.shared.Pt(10)
                    bullet_p.paragraph_format.space_after = docx.shared.Pt(2)
            
            # Spacer between jobs
            spacer_p = doc.add_paragraph()
            spacer_p.paragraph_format.space_before = docx.shared.Pt(4)
            spacer_p.paragraph_format.space_after = docx.shared.Pt(4)

    # 5. Projects
    projects = data.get('projects', [])
    if projects:
        add_section_heading("Projects")
        for project in projects:
            p = doc.add_paragraph()
            name_run = p.add_run(project.get('name', 'Project Name'))
            name_run.bold = True
            name_run.font.size = docx.shared.Pt(11)
            name_run.font.name = 'Arial'
            
            tech = project.get('technologies', '')
            if tech:
                tech_run = p.add_run(f" [{tech}]")
                tech_run.font.italic = True
                tech_run.font.size = docx.shared.Pt(10)
                tech_run.font.name = 'Arial'
                
            p.paragraph_format.space_after = docx.shared.Pt(2)
            
            desc = project.get('description', '')
            if desc:
                bullets = [b.strip().lstrip('•-*').strip() for b in desc.split('\n') if b.strip()]
                for bullet in bullets:
                    bullet_p = doc.add_paragraph(style='List Bullet')
                    bullet_run = bullet_p.add_run(bullet)
                    bullet_run.font.name = 'Arial'
                    bullet_run.font.size = docx.shared.Pt(10)
                    bullet_p.paragraph_format.space_after = docx.shared.Pt(2)
            
            # Spacer between projects
            spacer_p = doc.add_paragraph()
            spacer_p.paragraph_format.space_before = docx.shared.Pt(4)
            spacer_p.paragraph_format.space_after = docx.shared.Pt(4)

    # 6. Education
    education = data.get('education', [])
    if education:
        add_section_heading("Education")
        for edu in education:
            p = doc.add_paragraph()
            deg_inst_run = p.add_run(f"{edu.get('degree', 'Degree')} - {edu.get('institution', 'Institution')}")
            deg_inst_run.bold = True
            deg_inst_run.font.size = docx.shared.Pt(11)
            deg_inst_run.font.name = 'Arial'
            
            duration = edu.get('duration', '')
            if duration:
                dur_run = p.add_run(f" ({duration})")
                dur_run.font.italic = True
                dur_run.font.size = docx.shared.Pt(10)
                dur_run.font.name = 'Arial'
                
            p.paragraph_format.space_after = docx.shared.Pt(2)
            
            desc = edu.get('description', '')
            if desc:
                desc_p = doc.add_paragraph(desc)
                desc_p.paragraph_format.space_after = docx.shared.Pt(4)
                
    # 7. Certifications
    certs = data.get('certifications', [])
    if certs:
        add_section_heading("Certifications")
        for cert in certs:
            p = doc.add_paragraph(style='List Bullet')
            run = p.add_run(cert)
            run.font.name = 'Arial'
            run.font.size = docx.shared.Pt(10)
            p.paragraph_format.space_after = docx.shared.Pt(2)

    # 8. Achievements
    achieve = data.get('achievements', [])
    if achieve:
        add_section_heading("Achievements")
        for ach in achieve:
            p = doc.add_paragraph(style='List Bullet')
            run = p.add_run(ach)
            run.font.name = 'Arial'
            run.font.size = docx.shared.Pt(10)
            p.paragraph_format.space_after = docx.shared.Pt(2)

    # Save to BytesIO
    out_io = io.BytesIO()
    doc.save(out_io)
    out_io.seek(0)
    return out_io.getvalue()

def export_pdf(data: dict) -> bytes:
    """Generate a clean, structured PDF from resume JSON data using ReportLab."""
    pdf_buffer = io.BytesIO()
    
    # Establish document template
    doc = SimpleDocTemplate(
        pdf_buffer,
        pagesize=letter,
        leftMargin=54,  # 0.75 in
        rightMargin=54,
        topMargin=54,
        bottomMargin=54
    )
    
    styles = getSampleStyleSheet()
    
    # Custom styles
    style_normal = styles['Normal']
    style_normal.fontName = 'Helvetica'
    style_normal.fontSize = 10
    style_normal.leading = 14
    style_normal.textColor = colors.HexColor('#374151') # Gray-700
    
    title_style = ParagraphStyle(
        'ResumeTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=20,
        leading=24,
        textColor=colors.HexColor('#111827'), # Gray-900
        alignment=1, # Centered
        spaceAfter=6
    )
    
    contact_style = ParagraphStyle(
        'ResumeContact',
        parent=style_normal,
        fontName='Helvetica',
        fontSize=9.5,
        leading=12,
        textColor=colors.HexColor('#4b5563'), # Gray-600
        alignment=1, # Centered
        spaceAfter=15
    )
    
    section_title_style = ParagraphStyle(
        'ResumeSectionTitle',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=16,
        textColor=colors.HexColor('#1f2937'), # Gray-800
        spaceBefore=10,
        spaceAfter=4,
        keepWithNext=True
    )
    
    job_title_style = ParagraphStyle(
        'ResumeJobTitle',
        parent=style_normal,
        fontName='Helvetica-Bold',
        fontSize=10,
        leading=14,
        textColor=colors.HexColor('#111827') # Gray-900
    )
    
    meta_style = ParagraphStyle(
        'ResumeMeta',
        parent=style_normal,
        fontName='Helvetica-Oblique',
        fontSize=9.5,
        leading=14,
        textColor=colors.HexColor('#4b5563'),
        alignment=2 # Right aligned
    )
    
    bullet_style = ParagraphStyle(
        'ResumeBullet',
        parent=style_normal,
        fontName='Helvetica',
        fontSize=9.5,
        leading=13.5,
        leftIndent=15,
        firstLineIndent=-10,
        spaceAfter=3
    )
    
    story = []
    
    # 1. Header
    story.append(Paragraph(data.get('name', 'Your Name'), title_style))
    
    contact_parts = []
    if data.get('email'): contact_parts.append(data['email'])
    if data.get('phone'): contact_parts.append(data['phone'])
    if data.get('location'): contact_parts.append(data['location'])
    if data.get('website'): contact_parts.append(data['website'])
    
    story.append(Paragraph(" | ".join(contact_parts), contact_style))
    
    # Divider line
    story.append(Spacer(1, 2))
    
    # Helper to add section headers with an underline
    def add_section_header(title):
        story.append(Paragraph(title.upper(), section_title_style))
        # Draw a horizontal line using a custom table
        divider = Table([['']], colWidths=[504])
        divider.setStyle(TableStyle([
            ('LINEBELOW', (0,0), (-1,-1), 1, colors.HexColor('#d1d5db')), # gray-300
            ('BOTTOMPADDING', (0,0), (-1,-1), 0),
            ('TOPPADDING', (0,0), (-1,-1), 0),
        ]))
        story.append(divider)
        story.append(Spacer(1, 6))

    # 2. Professional Summary
    summary = data.get('summary', '')
    if summary:
        add_section_header("Professional Summary")
        story.append(Paragraph(summary, style_normal))
        story.append(Spacer(1, 8))
        
    # 3. Skills
    skills = data.get('skills', {})
    if skills:
        add_section_header("Skills")
        if isinstance(skills, dict):
            for category, items in skills.items():
                if items:
                    if isinstance(items, list):
                        items_str = ", ".join(items)
                    else:
                        items_str = str(items)
                    story.append(Paragraph(f"<b>{category.title()}:</b> {items_str}", style_normal))
                    story.append(Spacer(1, 3))
        elif isinstance(skills, list) and skills:
            story.append(Paragraph(", ".join(skills), style_normal))
        story.append(Spacer(1, 6))
            
    # 4. Work Experience
    experience = data.get('experience', [])
    if experience:
        add_section_header("Work Experience")
        for job in experience:
            # Table layout to align Position/Company on left and Duration/Location on right
            title_text = f"<b>{job.get('position', 'Position')}</b> - {job.get('company', 'Company')}"
            
            duration = job.get('duration', '')
            location = job.get('location', '')
            meta_parts = []
            if duration: meta_parts.append(duration)
            if location: meta_parts.append(location)
            meta_text = " | ".join(meta_parts)
            
            job_table = Table(
                [[Paragraph(title_text, job_title_style), Paragraph(meta_text, meta_style)]],
                colWidths=[354, 150]
            )
            job_table.setStyle(TableStyle([
                ('VALIGN', (0,0), (-1,-1), 'TOP'),
                ('BOTTOMPADDING', (0,0), (-1,-1), 2),
                ('TOPPADDING', (0,0), (-1,-1), 2),
                ('LEFTPADDING', (0,0), (-1,-1), 0),
                ('RIGHTPADDING', (0,0), (-1,-1), 0),
            ]))
            story.append(job_table)
            
            desc = job.get('description', '')
            if desc:
                bullets = [b.strip().lstrip('•-*').strip() for b in desc.split('\n') if b.strip()]
                for bullet in bullets:
                    story.append(Paragraph(f"&bull; {bullet}", bullet_style))
            story.append(Spacer(1, 6))
            
    # 5. Projects
    projects = data.get('projects', [])
    if projects:
        add_section_header("Projects")
        for project in projects:
            title_text = f"<b>{project.get('name', 'Project Name')}</b>"
            tech = project.get('technologies', '')
            if tech:
                title_text += f" (<i>{tech}</i>)"
                
            proj_table = Table(
                [[Paragraph(title_text, job_title_style), Paragraph("", meta_style)]],
                colWidths=[354, 150]
            )
            proj_table.setStyle(TableStyle([
                ('VALIGN', (0,0), (-1,-1), 'TOP'),
                ('BOTTOMPADDING', (0,0), (-1,-1), 2),
                ('TOPPADDING', (0,0), (-1,-1), 2),
                ('LEFTPADDING', (0,0), (-1,-1), 0),
                ('RIGHTPADDING', (0,0), (-1,-1), 0),
            ]))
            story.append(proj_table)
            
            desc = project.get('description', '')
            if desc:
                bullets = [b.strip().lstrip('•-*').strip() for b in desc.split('\n') if b.strip()]
                for bullet in bullets:
                    story.append(Paragraph(f"&bull; {bullet}", bullet_style))
            story.append(Spacer(1, 6))
            
    # 6. Education
    education = data.get('education', [])
    if education:
        add_section_header("Education")
        for edu in education:
            title_text = f"<b>{edu.get('degree', 'Degree')}</b> - {edu.get('institution', 'Institution')}"
            duration = edu.get('duration', '')
            
            edu_table = Table(
                [[Paragraph(title_text, job_title_style), Paragraph(duration, meta_style)]],
                colWidths=[404, 100]
            )
            edu_table.setStyle(TableStyle([
                ('VALIGN', (0,0), (-1,-1), 'TOP'),
                ('BOTTOMPADDING', (0,0), (-1,-1), 2),
                ('TOPPADDING', (0,0), (-1,-1), 2),
                ('LEFTPADDING', (0,0), (-1,-1), 0),
                ('RIGHTPADDING', (0,0), (-1,-1), 0),
            ]))
            story.append(edu_table)
            
            desc = edu.get('description', '')
            if desc:
                story.append(Paragraph(desc, style_normal))
            story.append(Spacer(1, 4))

    # 7. Certifications
    certs = data.get('certifications', [])
    if certs:
        add_section_header("Certifications")
        for cert in certs:
            story.append(Paragraph(f"&bull; {cert}", bullet_style))
        story.append(Spacer(1, 4))
            
    # 8. Achievements
    achieve = data.get('achievements', [])
    if achieve:
        add_section_header("Achievements")
        for ach in achieve:
            story.append(Paragraph(f"&bull; {ach}", bullet_style))
            
    # Build Document
    doc.build(story)
    
    pdf_buffer.seek(0)
    return pdf_buffer.getvalue()
