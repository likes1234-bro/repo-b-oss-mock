#!/usr/bin/env node

/**
 * Claude Sync Script
 * Receives sync tasks and uses Claude API to modify code
 */

const fs = require('fs');
const path = require('path');

async function main() {
  try {
    // Read sync task from environment
    const syncTaskJson = process.env.SYNC_TASK;
    if (!syncTaskJson) {
      throw new Error('SYNC_TASK environment variable not set');
    }

    const syncTask = JSON.parse(syncTaskJson);
    console.log('Received sync task:', JSON.stringify(syncTask, null, 2));

    // Validate API key
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error('ANTHROPIC_API_KEY environment variable not set');
    }

    // Support custom API endpoint and model (for Zhipu AI compatibility)
    const apiBaseUrl = process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com';
    const apiModel = process.env.ANTHROPIC_MODEL || 'claude-3-5-sonnet-20241022';
    console.log(`Using API endpoint: ${apiBaseUrl}`);
    console.log(`Using model: ${apiModel}`);

    // Process each target file
    for (const targetFile of syncTask.target_files) {
      console.log(`\nProcessing file: ${targetFile}`);

      // Read current file content
      const filePath = path.join(process.cwd(), targetFile);
      let currentContent = '';

      if (fs.existsSync(filePath)) {
        currentContent = fs.readFileSync(filePath, 'utf-8');
        console.log(`Current file size: ${currentContent.length} bytes`);
      } else {
        console.log('File does not exist, will create new file');
      }

      // Construct prompt for Claude
      const prompt = buildPrompt(syncTask, currentContent);

      // Call Claude API
      console.log('Calling Claude API...');
      const updatedContent = await callClaudeAPI(apiKey, apiBaseUrl, apiModel, prompt);

      // Write updated content
      fs.writeFileSync(filePath, updatedContent, 'utf-8');
      console.log(`✓ Updated ${targetFile}`);
    }

    console.log('\n✓ Sync completed successfully');
  } catch (error) {
    console.error('Error during sync:', error.message);
    process.exit(1);
  }
}

function buildPrompt(syncTask, currentContent) {
  const testPointsList = syncTask.test_points
    .map((point, idx) => `${idx + 1}. ${point}`)
    .join('\n');

  return `You are helping sync code from a SaaS repository to an open-source repository.

Task: ${syncTask.instruction}

Current file content:
\`\`\`javascript
${currentContent}
\`\`\`

Requirements:
- Only implement the described changes
- Do not include any SaaS-specific logic (no tenant validation, enterprise domain checks, etc.)
- Maintain the existing code style and structure
- Ensure the code is clean and follows best practices
- The updated code should pass all existing tests plus the new test points

Test points to verify:
${testPointsList}

Context:
${syncTask.context.changes_summary}

Please provide the complete updated file content. Return ONLY the JavaScript code without any markdown formatting, explanations, or code block markers.`;
}

async function callClaudeAPI(apiKey, apiBaseUrl, apiModel, prompt) {
  const apiUrl = `${apiBaseUrl}/v1/messages`;

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json'
    },
    body: JSON.stringify({
      model: apiModel,
      max_tokens: 4096,
      messages: [{
        role: 'user',
        content: prompt
      }]
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Claude API error: ${response.status} ${errorText}`);
  }

  const data = await response.json();

  if (!data.content || !data.content[0] || !data.content[0].text) {
    throw new Error('Invalid response from Claude API');
  }

  let content = data.content[0].text;

  // Extract code from markdown code blocks if present
  const codeBlockMatch = content.match(/```(?:javascript|js)?\n([\s\S]*?)\n```/);
  if (codeBlockMatch) {
    content = codeBlockMatch[1];
  }

  return content.trim();
}

main();
