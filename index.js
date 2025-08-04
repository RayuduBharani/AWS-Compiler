const express = require('express');
const cors = require('cors');
const fs = require('fs');
const { spawn } = require('child_process');
const crypto = require('crypto');
const app = express();

// In-memory session store
const sessions = new Map();

app.use(cors({
    origin: ['https://prepflow.vercel.app', 'http://localhost:3000'],
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

app.get('/', (req, res) => {
    res.send("Server is running");
});

// Start Python session
app.post('/start-python-session', (req, res) => {
    const { code } = req.body;
    if (!code) return res.status(400).json({ error: 'No code provided' });

    const sessionId = crypto.randomBytes(16).toString('hex');
    sessions.set(sessionId, {
        code,
        inputs: []
    });

    const firstPrompt = extractFirstPrompt(code);
    return res.status(200).json({ sessionId, prompt: firstPrompt });
});

// Continue session with next input
app.post('/continue-session', (req, res) => {
    const { sessionId, input } = req.body;
    if (!sessionId || !sessions.has(sessionId)) {
        return res.status(400).json({ error: 'Invalid session ID' });
    }

    const session = sessions.get(sessionId);
    session.inputs.push(input);

    const finalCode = injectInputsIntoCode(session.code, session.inputs);
    const filePath = 'temp.py';

    fs.writeFileSync(filePath, finalCode, 'utf8');

    const python = spawn('python', [filePath]);
    let output = '';
    let error = '';
    print(output, error);

    python.stdout.on('data', (data) => {
        output += data.toString();
    });

    python.stderr.on('data', (data) => {
        error += data.toString();
    });

    python.on('close', (code) => {
        if (code !== 0 && error) {
            return res.json({ error: 'Python execution failed', message: error });
        }

        const hasMoreInputs = /input\s*\(/.test(finalCode);
        if (hasMoreInputs) {
            const nextPrompt = extractFirstPrompt(finalCode);
            return res.status(200).json({ prompt: nextPrompt, partialOutput: output });
        } else {
            sessions.delete(sessionId); // Clear session when done
            return res.status(200).json({ output });
        }
    });
});

// Helper to inject inputs into code
function injectInputsIntoCode(code, inputs) {
    let index = 0;
    return code.replace(/input\s*\(.*?\)/g, () => {
        const val = inputs[index++] || '';
        return `"${val}"`;
    });
}

// Extract first prompt string from code
function extractFirstPrompt(code) {
    const match = code.match(/input\s*\(\s*["']([^"']*)["']\s*\)/);
    return match ? match[1] : 'Enter input:';
}

// Original `/run-python` route (optional fallback)
app.post('/run-python', (req, res) => {
    const { code, inputs } = req.body;
    if (!code) return res.status(400).send("No code provided");

    const modifiedCode = modifyCodeToSuppressInputPrompts(code);
    const filePath = 'temp.py';
    fs.writeFileSync(filePath, modifiedCode, 'utf8');

    const python = spawn('python', [filePath]);
    let output = '';
    let error = '';

    if (inputs) {
        python.stdin.write(inputs);
        python.stdin.end();
    }

    python.stdout.on('data', (data) => output += data.toString());
    python.stderr.on('data', (data) => error += data.toString());

    python.on('close', (code) => {
        if (code !== 0) {
            return res.send(`Error executing Python script: ${error}`);
        }
        res.json({ output: filterInputPrompts(output, inputs) });
    });
});

// You can optionally suppress prompts (used only in /run-python)
function modifyCodeToSuppressInputPrompts(code) {
    let modifiedCode = code;
    if (!code.includes('import sys')) {
        modifiedCode = 'import sys\n' + modifiedCode;
    }
    if (!code.includes('import os')) {
        modifiedCode = 'import os\n' + modifiedCode;
    }
    return modifiedCode.replace(/input\s*\(\s*["']([^"']*)["']\s*\)/g,
        (_, prompt) => `(lambda: (sys.stderr.write("${prompt}"), input())[1])()`);
}

function filterInputPrompts(output, inputs) {
    return output;
}

app.listen(8000, () => {
    console.log("Server is running on port 8000");
});
