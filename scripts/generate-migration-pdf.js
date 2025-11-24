#!/usr/bin/env node

/**
 * TruDat Migration Strategy PDF Generator
 * 
 * This script converts the migration strategy markdown document
 * into a well-structured PDF with proper formatting, styling, and layout.
 */

const fs = require('fs').promises;
const path = require('path');
const { exec } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

// Configuration
const SCRIPT_DIR = __dirname;
const PROJECT_ROOT = path.dirname(SCRIPT_DIR);
const MIGRATION_DOC = path.join(PROJECT_ROOT, 'docs', 'DYNAMODB-MIGRATION-STRATEGY.md');
const OUTPUT_DIR = path.join(PROJECT_ROOT, 'docs', 'pdf');
const OUTPUT_FILE = path.join(OUTPUT_DIR, 'TruDat-DynamoDB-Migration-Strategy.pdf');

// HTML template for PDF generation
const HTML_TEMPLATE = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>TruDat DynamoDB Migration Strategy</title>
    <style>
        @page {
            size: A4;
            margin: 2cm;
            @top-center {
                content: "TruDat DynamoDB Migration Strategy";
                font-size: 10pt;
                color: #666;
            }
            @bottom-center {
                content: "Page " counter(page) " of " counter(pages);
                font-size: 10pt;
                color: #666;
            }
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 100%;
            margin: 0;
            padding: 0;
        }
        
        .header {
            text-align: center;
            margin-bottom: 3rem;
            padding: 2rem 0;
            border-bottom: 3px solid #2563eb;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border-radius: 8px;
        }
        
        .header h1 {
            font-size: 2.5rem;
            margin: 0;
            font-weight: 700;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
        }
        
        .header .subtitle {
            font-size: 1.2rem;
            margin-top: 0.5rem;
            opacity: 0.9;
        }
        
        .toc {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 2rem;
            margin: 2rem 0;
            page-break-inside: avoid;
        }
        
        .toc h2 {
            color: #1e40af;
            margin-top: 0;
            border-bottom: 2px solid #3b82f6;
            padding-bottom: 0.5rem;
        }
        
        .toc ul {
            list-style: none;
            padding-left: 0;
        }
        
        .toc li {
            margin: 0.5rem 0;
            padding-left: 1rem;
            position: relative;
        }
        
        .toc li::before {
            content: "▶";
            color: #3b82f6;
            position: absolute;
            left: 0;
        }
        
        .toc a {
            color: #1e40af;
            text-decoration: none;
            font-weight: 500;
        }
        
        .toc a:hover {
            text-decoration: underline;
        }
        
        h1 {
            color: #1e40af;
            font-size: 2rem;
            margin: 3rem 0 1.5rem 0;
            padding-bottom: 0.5rem;
            border-bottom: 3px solid #3b82f6;
            page-break-after: avoid;
        }
        
        h2 {
            color: #1e40af;
            font-size: 1.5rem;
            margin: 2.5rem 0 1rem 0;
            padding-left: 1rem;
            border-left: 4px solid #3b82f6;
            page-break-after: avoid;
        }
        
        h3 {
            color: #374151;
            font-size: 1.25rem;
            margin: 2rem 0 1rem 0;
            page-break-after: avoid;
        }
        
        h4 {
            color: #4b5563;
            font-size: 1.1rem;
            margin: 1.5rem 0 0.5rem 0;
            page-break-after: avoid;
        }
        
        p {
            margin: 1rem 0;
            text-align: justify;
        }
        
        .highlight-box {
            background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
            border: 1px solid #3b82f6;
            border-radius: 8px;
            padding: 1.5rem;
            margin: 1.5rem 0;
            page-break-inside: avoid;
        }
        
        .highlight-box h3 {
            margin-top: 0;
            color: #1e40af;
        }
        
        .success-box {
            background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%);
            border: 1px solid #22c55e;
            border-radius: 8px;
            padding: 1.5rem;
            margin: 1.5rem 0;
            page-break-inside: avoid;
        }
        
        .warning-box {
            background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
            border: 1px solid #f59e0b;
            border-radius: 8px;
            padding: 1.5rem;
            margin: 1.5rem 0;
            page-break-inside: avoid;
        }
        
        .error-box {
            background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
            border: 1px solid #ef4444;
            border-radius: 8px;
            padding: 1.5rem;
            margin: 1.5rem 0;
            page-break-inside: avoid;
        }
        
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 1.5rem 0;
            page-break-inside: avoid;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
            border-radius: 8px;
            overflow: hidden;
        }
        
        th {
            background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%);
            color: white;
            padding: 1rem;
            text-align: left;
            font-weight: 600;
            font-size: 0.9rem;
            text-transform: uppercase;
            letter-spacing: 0.05em;
        }
        
        td {
            padding: 1rem;
            border-bottom: 1px solid #e5e7eb;
            vertical-align: top;
        }
        
        tr:nth-child(even) {
            background-color: #f9fafb;
        }
        
        tr:hover {
            background-color: #f3f4f6;
        }
        
        code {
            background: #f1f5f9;
            border: 1px solid #e2e8f0;
            border-radius: 4px;
            padding: 0.2rem 0.4rem;
            font-family: 'Courier New', monospace;
            font-size: 0.9em;
            color: #e11d48;
        }
        
        pre {
            background: #1e293b;
            color: #e2e8f0;
            padding: 1.5rem;
            border-radius: 8px;
            overflow-x: auto;
            margin: 1.5rem 0;
            page-break-inside: avoid;
            border: 1px solid #334155;
        }
        
        pre code {
            background: none;
            border: none;
            padding: 0;
            color: inherit;
            font-size: 0.9rem;
        }
        
        ul, ol {
            margin: 1rem 0;
            padding-left: 2rem;
        }
        
        li {
            margin: 0.5rem 0;
        }
        
        .checklist {
            background: #f0fdf4;
            border: 1px solid #22c55e;
            border-radius: 8px;
            padding: 1.5rem;
            margin: 1.5rem 0;
            page-break-inside: avoid;
        }
        
        .checklist h3 {
            color: #16a34a;
            margin-top: 0;
        }
        
        .checklist ul {
            list-style: none;
            padding-left: 0;
        }
        
        .checklist li {
            margin: 0.5rem 0;
            padding-left: 2rem;
            position: relative;
        }
        
        .checklist li::before {
            content: "☐";
            color: #22c55e;
            font-weight: bold;
            position: absolute;
            left: 0;
        }
        
        .timeline {
            background: #fefce8;
            border: 1px solid #eab308;
            border-radius: 8px;
            padding: 1.5rem;
            margin: 1.5rem 0;
            page-break-inside: avoid;
        }
        
        .timeline h3 {
            color: #a16207;
            margin-top: 0;
        }
        
        .phase {
            background: white;
            border: 1px solid #e5e7eb;
            border-radius: 6px;
            padding: 1rem;
            margin: 1rem 0;
            border-left: 4px solid #3b82f6;
        }
        
        .phase h4 {
            color: #1e40af;
            margin-top: 0;
            display: flex;
            align-items: center;
        }
        
        .phase-number {
            background: #3b82f6;
            color: white;
            border-radius: 50%;
            width: 2rem;
            height: 2rem;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-right: 1rem;
            font-weight: bold;
            font-size: 0.9rem;
        }
        
        .architecture-diagram {
            text-align: center;
            margin: 2rem 0;
            page-break-inside: avoid;
        }
        
        .architecture-diagram pre {
            background: #f8fafc;
            color: #334155;
            border: 1px solid #e2e8f0;
            font-family: 'Courier New', monospace;
            font-size: 0.8rem;
            line-height: 1.4;
        }
        
        .footer {
            margin-top: 3rem;
            padding-top: 2rem;
            border-top: 2px solid #e5e7eb;
            text-align: center;
            color: #6b7280;
            font-size: 0.9rem;
        }
        
        .emoji {
            font-size: 1.2em;
            margin-right: 0.5rem;
        }
        
        .badge {
            display: inline-block;
            background: #3b82f6;
            color: white;
            padding: 0.25rem 0.75rem;
            border-radius: 9999px;
            font-size: 0.75rem;
            font-weight: 600;
            margin: 0.25rem;
        }
        
        .badge.success {
            background: #22c55e;
        }
        
        .badge.warning {
            background: #f59e0b;
        }
        
        .badge.error {
            background: #ef4444;
        }
        
        @media print {
            .header {
                background: #3b82f6 !important;
                -webkit-print-color-adjust: exact;
                color-adjust: exact;
            }
            
            th {
                background: #1e40af !important;
                -webkit-print-color-adjust: exact;
                color-adjust: exact;
            }
            
            .highlight-box, .success-box, .warning-box, .error-box {
                -webkit-print-color-adjust: exact;
                color-adjust: exact;
            }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>🚀 TruDat DynamoDB Migration Strategy</h1>
        <div class="subtitle">Comprehensive Guide for MongoDB to DynamoDB Production Migration</div>
    </div>
    
    <div class="toc">
        <h2>📋 Table of Contents</h2>
        <ul>
            <li><a href="#overview">Overview</a></li>
            <li><a href="#migration-goals">Migration Goals</a></li>
            <li><a href="#architecture-comparison">Architecture Comparison</a></li>
            <li><a href="#schema-mapping">Schema Mapping</a></li>
            <li><a href="#migration-phases">Migration Phases</a></li>
            <li><a href="#risk-mitigation">Risk Mitigation</a></li>
            <li><a href="#testing-strategy">Testing Strategy</a></li>
            <li><a href="#monitoring-alerting">Monitoring and Alerting</a></li>
            <li><a href="#cost-analysis">Cost Analysis</a></li>
            <li><a href="#timeline-summary">Timeline Summary</a></li>
            <li><a href="#success-criteria">Success Criteria</a></li>
            <li><a href="#next-steps">Next Steps</a></li>
        </ul>
    </div>
    
    {CONTENT}
    
    <div class="footer">
        <p><strong>TruDat DynamoDB Migration Strategy</strong></p>
        <p>Generated on: {GENERATION_DATE}</p>
        <p>Document Version: 1.0 | Status: Ready for Implementation</p>
    </div>
</body>
</html>
`;

// Function to convert markdown to HTML
function markdownToHtml(markdown) {
    let html = markdown;
    
    // Convert headers
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
    
    // Convert code blocks
    html = html.replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>');
    
    // Convert inline code
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
    
    // Convert bold text
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Convert italic text
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    
    // Convert lists
    html = html.replace(/^- (.*$)/gim, '<li>$1</li>');
    html = html.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
    
    // Convert numbered lists
    html = html.replace(/^\d+\. (.*$)/gim, '<li>$1</li>');
    
    // Convert tables
    html = html.replace(/\|(.+)\|/g, (match, content) => {
        const cells = content.split('|').map(cell => cell.trim());
        return '<tr>' + cells.map(cell => `<td>${cell}</td>`).join('') + '</tr>';
    });
    
    // Convert paragraphs
    html = html.replace(/^(?!<[h1-6]|<ul|<ol|<li|<table|<tr|<td|<th|<pre|<code)(.+)$/gim, '<p>$1</p>');
    
    // Convert line breaks
    html = html.replace(/\n\n/g, '</p><p>');
    
    // Clean up empty paragraphs
    html = html.replace(/<p><\/p>/g, '');
    
    return html;
}

// Function to enhance HTML with special formatting
function enhanceHtml(html) {
    // Add emojis and styling to specific sections
    html = html.replace(/<h1>Overview<\/h1>/g, '<h1><span class="emoji">📖</span>Overview</h1>');
    html = html.replace(/<h1>Migration Goals<\/h1>/g, '<h1><span class="emoji">🎯</span>Migration Goals</h1>');
    html = html.replace(/<h1>Architecture Comparison<\/h1>/g, '<h1><span class="emoji">🏗️</span>Architecture Comparison</h1>');
    html = html.replace(/<h1>Schema Mapping<\/h1>/g, '<h1><span class="emoji">🗺️</span>Schema Mapping</h1>');
    html = html.replace(/<h1>Migration Phases<\/h1>/g, '<h1><span class="emoji">📅</span>Migration Phases</h1>');
    html = html.replace(/<h1>Risk Mitigation<\/h1>/g, '<h1><span class="emoji">🛡️</span>Risk Mitigation</h1>');
    html = html.replace(/<h1>Testing Strategy<\/h1>/g, '<h1><span class="emoji">🧪</span>Testing Strategy</h1>');
    html = html.replace(/<h1>Monitoring and Alerting<\/h1>/g, '<h1><span class="emoji">📊</span>Monitoring and Alerting</h1>');
    html = html.replace(/<h1>Cost Analysis<\/h1>/g, '<h1><span class="emoji">💰</span>Cost Analysis</h1>');
    html = html.replace(/<h1>Timeline Summary<\/h1>/g, '<h1><span class="emoji">⏰</span>Timeline Summary</h1>');
    html = html.replace(/<h1>Success Criteria<\/h1>/g, '<h1><span class="emoji">✅</span>Success Criteria</h1>');
    html = html.replace(/<h1>Next Steps<\/h1>/g, '<h1><span class="emoji">🚀</span>Next Steps</h1>');
    
    // Add special formatting to checkboxes
    html = html.replace(/- \[ \]/g, '<span class="badge">☐</span>');
    html = html.replace(/- \[x\]/g, '<span class="badge success">☑</span>');
    
    // Add special formatting to success indicators
    html = html.replace(/✅/g, '<span class="badge success">✅</span>');
    html = html.replace(/⚠️/g, '<span class="badge warning">⚠️</span>');
    html = html.replace(/❌/g, '<span class="badge error">❌</span>');
    
    return html;
}

// Main function to generate PDF
async function generatePDF() {
    try {
        console.log('🚀 Starting PDF generation...');
        
        // Create output directory
        await fs.mkdir(OUTPUT_DIR, { recursive: true });
        console.log('📁 Created output directory');
        
        // Read the markdown file
        const markdownContent = await fs.readFile(MIGRATION_DOC, 'utf8');
        console.log('📄 Read migration strategy document');
        
        // Convert markdown to HTML
        let htmlContent = markdownToHtml(markdownContent);
        htmlContent = enhanceHtml(htmlContent);
        
        // Insert content into template
        const fullHtml = HTML_TEMPLATE
            .replace('{CONTENT}', htmlContent)
            .replace('{GENERATION_DATE}', new Date().toLocaleDateString());
        
        // Write HTML file
        const htmlFile = path.join(OUTPUT_DIR, 'migration-strategy.html');
        await fs.writeFile(htmlFile, fullHtml);
        console.log('📝 Generated HTML file');
        
        // Check if puppeteer is available
        try {
            const puppeteer = require('puppeteer');
            console.log('🎭 Using Puppeteer for PDF generation...');
            
            // Generate PDF using Puppeteer
            const browser = await puppeteer.launch();
            const page = await browser.newPage();
            await page.goto(`file://${htmlFile}`, { waitUntil: 'networkidle0' });
            await page.pdf({
                path: OUTPUT_FILE,
                format: 'A4',
                printBackground: true,
                margin: {
                    top: '2cm',
                    right: '2cm',
                    bottom: '2cm',
                    left: '2cm'
                }
            });
            await browser.close();
            console.log('PDF generated successfully!');
            
        } catch (error) {
            console.log('⚠️  Puppeteer not available, trying alternative method...');
            
            // Try using wkhtmltopdf if available
            try {
                await execAsync('which wkhtmltopdf');
                console.log('🖨️  Using wkhtmltopdf for PDF generation...');
                
                await execAsync(`wkhtmltopdf --page-size A4 --margin-top 2cm --margin-right 2cm --margin-bottom 2cm --margin-left 2cm --print-media-type "${htmlFile}" "${OUTPUT_FILE}"`);
                
            } catch (error2) {
                console.log('⚠️  wkhtmltopdf not available, trying Chrome headless...');
                
                // Try using Chrome headless
                try {
                    await execAsync('which google-chrome');
                    await execAsync(`google-chrome --headless --disable-gpu --print-to-pdf="${OUTPUT_FILE}" "${htmlFile}"`);
                } catch (error3) {
                    console.log('⚠️  Chrome not available, trying Chromium...');
                    
                    try {
                        await execAsync('which chromium-browser');
                        await execAsync(`chromium-browser --headless --disable-gpu --print-to-pdf="${OUTPUT_FILE}" "${htmlFile}"`);
                    } catch (error4) {
                        console.log('❌ No PDF generation tools available. HTML file created at:', htmlFile);
                        console.log('💡 You can open this HTML file in a browser and print to PDF manually.');
                        return;
                    }
                }
            }
        }
        
        console.log('✅ PDF generated successfully!');
        console.log('📄 Output file:', OUTPUT_FILE);
        console.log('📊 File size:', (await fs.stat(OUTPUT_FILE)).size, 'bytes');
        
        // Clean up HTML file
        await fs.unlink(htmlFile);
        console.log('🧹 Cleaned up temporary files');
        
    } catch (error) {
        console.error('❌ Error generating PDF:', error.message);
        process.exit(1);
    }
}

// Run the script
if (require.main === module) {
    generatePDF().catch(error => {
        console.error('❌ Fatal error:', error);
        process.exit(1);
    });
}

module.exports = { generatePDF };
