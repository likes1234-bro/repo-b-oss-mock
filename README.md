# repo-b-oss-mock

Open-source repository mock for testing cross-repository code synchronization.

## Overview

This repository simulates an open-source codebase that receives automated code syncs from a SaaS repository. It contains only generic, reusable validation logic without any SaaS-specific features.

## Structure

```
repo-b-oss-mock/
├── src/
│   └── validators/
│       └── username.js          # Pure generic validation logic
├── tests/
│   └── validators/
│       └── username.test.js
├── scripts/
│   └── claude-sync.js           # Claude API integration script
└── .github/workflows/
    └── sync-receiver.yml        # Receives sync from repo-a
```

## Usage

### Running Tests

```bash
npm install
npm test
```

### Receiving Syncs

This repository automatically receives sync requests from `repo-a-saas-mock` via GitHub's `repository_dispatch` mechanism. When a sync is triggered:

1. A new branch is created: `sync/from-repo-a-pr-{number}`
2. Claude API analyzes the sync task and modifies the code
3. Tests are run automatically
4. A pull request is created for review

## How It Works

1. **repo-a** triggers a sync with a structured task JSON
2. **sync-receiver.yml** workflow is triggered via `repository_dispatch`
3. **claude-sync.js** script:
   - Reads the sync task
   - Reads current file content
   - Constructs a prompt for Claude API
   - Calls Claude API to generate updated code
   - Writes the updated code to files
4. Tests run to verify the changes
5. PR is automatically created

## Configuration

Required GitHub Secrets:
- `ANTHROPIC_API_KEY` - API key for Claude API
- `GITHUB_TOKEN` - Automatically provided by GitHub Actions

## Features

- Automated code synchronization using AI
- Intelligent filtering of SaaS-specific logic
- Automatic test execution
- Automatic PR creation with detailed context
