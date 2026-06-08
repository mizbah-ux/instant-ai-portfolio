import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { templateWarehouse } from './templates.js';

/**
 * Client-Side Exporter
 * Bundles the AI-refined portfolio configuration, templates, styles, and README into a downloadable zip file.
 */
export async function exportPortfolioZip(refinedData, selectedTemplate = 'interactive-kinetic') {
  if (!refinedData) {
    throw new Error('No portfolio data available to export.');
  }

  // 1. Resolve template and render standard static HTML page string
  const templateConfig = templateWarehouse[selectedTemplate] || templateWarehouse['interactive-kinetic'];
  const indexHtmlContent = templateConfig.renderer(refinedData);

  // 2. Build README.md file
  const readmeContent = `# ${refinedData.personal.fullName} - Professional Portfolio

This portfolio website was generated dynamically using **Instant AI Portfolio Builder** (powered by Antigravity).

## 🚀 How to Launch Locally
You can view your portfolio instantly without setting up any server:
1. Extract the downloaded \`portfolio.zip\` file.
2. Double-click the \`index.html\` file to launch the website in your web browser.

## 📁 File Structure
- \`index.html\`: Standalone web page containing all structured content (Bio, Projects, Experience, and Skills), layout styling powered by Tailwind CSS via CDN, and responsive styles.
- \`README.md\`: Setup documentation (this file).

## 🌐 Deploying to the Web
To host your portfolio publicly:
1. **GitHub Pages (Free)**:
   - Create a new repository on GitHub.
   - Upload \`index.html\` directly into the repository.
   - Head to **Settings** > **Pages** and configure it to deploy from the \`main\` branch.
2. **Netlify / Vercel (Free)**:
   - Create an account.
   - Drop the extracted folder onto Netlify's upload dashboard to publish instantly.
`;

  // 3. Construct ZIP Archive
  const zip = new JSZip();
  zip.file('index.html', indexHtmlContent);
  zip.file('README.md', readmeContent);

  // 4. Compile and Trigger download
  try {
    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, `portfolio-${refinedData.personal.fullName.toLowerCase().replace(/\s+/g, '-')}.zip`);
    return true;
  } catch (err) {
    console.error('ZIP generation failed:', err);
    throw err;
  }
}
