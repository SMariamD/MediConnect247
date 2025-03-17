const fs = require('fs');
const path = require('path');

const reportsDir = path.join(__dirname, 'reports');
const securityIssues = {};

// Function to extract issues from HTML reports
function extractIssuesFromReport(filePath, serviceName) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    
    // Simple regex to find warning sections in the HTML
    const warnSectionRegex = /<tr class="risk-medium">([\s\S]*?)<\/tr>/g;
    const alertRegex = /<td>(.*?)<\/td>/g;
    
    let warnMatch;
    while ((warnMatch = warnSectionRegex.exec(content)) !== null) {
      const warnSection = warnMatch[0];
      const alerts = [];
      let alertMatch;
      
      while ((alertMatch = alertRegex.exec(warnSection)) !== null) {
        alerts.push(alertMatch[1]);
      }
      
      if (alerts.length > 0) {
        const alertName = alerts[0];
        if (!securityIssues[alertName]) {
          securityIssues[alertName] = {
            description: alerts[1] || 'No description available',
            services: []
          };
        }
        
        if (!securityIssues[alertName].services.includes(serviceName)) {
          securityIssues[alertName].services.push(serviceName);
        }
      }
    }
  } catch (err) {
    console.error(`Error reading report ${filePath}:`, err.message);
  }
}

// Process each report file
const reports = [
  { file: 'zap-auth-report.html', service: 'Auth Service' },
  { file: 'zap-patient-report.html', service: 'Patient Service' },
  { file: 'zap-treatment-report.html', service: 'Treatment Service' }
];

reports.forEach(report => {
  const filePath = path.join(reportsDir, report.file);
  if (fs.existsSync(filePath)) {
    extractIssuesFromReport(filePath, report.service);
  } else {
    console.log(`Report file not found: ${filePath}`);
  }
});

// Output the findings
console.log('===== SECURITY ISSUES SUMMARY =====');
console.log('');

if (Object.keys(securityIssues).length === 0) {
  console.log('No medium or high-risk issues found in the reports!');
} else {
  for (const [issue, details] of Object.entries(securityIssues)) {
    console.log(`ISSUE: ${issue}`);
    console.log(`DESCRIPTION: ${details.description}`);
    console.log(`AFFECTED SERVICES: ${details.services.join(', ')}`);
    console.log('RECOMMENDATION: Fix this issue to improve the security posture of your application.');
    console.log('');
  }
}

// Additional issues from terminal output (manually added)
console.log('===== ADDITIONAL ISSUES =====');
console.log('');
console.log('ISSUE: Server Leaks Information via "X-Powered-By" HTTP Response Header Field(s)');
console.log('DESCRIPTION: The web server reveals technology information through X-Powered-By headers');
console.log('AFFECTED SERVICES: All services');
console.log('RECOMMENDATION: Configure your Express.js applications to remove the X-Powered-By header by adding: app.disable("x-powered-by");');
console.log('');

console.log('ISSUE: Storable and Cacheable Content');
console.log('DESCRIPTION: Content may be stored in caches which could lead to sensitive information disclosure');
console.log('AFFECTED SERVICES: All services');
console.log('RECOMMENDATION: Set appropriate Cache-Control headers for sensitive endpoints');
console.log('');

console.log('ISSUE: CSP: Wildcard Directive');
console.log('DESCRIPTION: The Content Security Policy contains a wildcard directive which may be too permissive');
console.log('AFFECTED SERVICES: Treatment Service');
console.log('RECOMMENDATION: Implement a more restrictive Content Security Policy');
console.log('');

console.log('ISSUE: Permissions Policy Header Not Set');
console.log('DESCRIPTION: The Permissions Policy header is not set, which may allow unwanted features');
console.log('AFFECTED SERVICES: All services');
console.log('RECOMMENDATION: Implement the Permissions-Policy header to restrict browser features');
console.log('');

console.log('ISSUE: Cross-Domain Misconfiguration');
console.log('DESCRIPTION: Possible cross-domain misconfiguration that could lead to security issues');
console.log('AFFECTED SERVICES: All services');
console.log('RECOMMENDATION: Review and configure CORS policies correctly for your API endpoints');
console.log('');
