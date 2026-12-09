const { spawn } = require('child_process');
const path = require('path');

async function generateSummary(title, full_text) {
    return new Promise((resolve, reject) => {
        const python = spawn('python3', [
            path.join(__dirname, 'rag.py')
        ]);

        let output = '';
        let errors = '';
        let stdinError = null;

        python.stdout.setEncoding('utf8');
        python.stderr.setEncoding('utf8');

        python.stdout.on('data', (data) => {
            output += data;
        });

        python.stderr.on('data', (data) => {
            errors += data;
            console.error("Python error:", data);
        });

        python.on('error', reject);

        python.stdin.on('error', (error) => {
            stdinError = error;
        });

        python.on('close', (code) => {
            if (code !== 0) {
                return reject(
                    new Error(errors || `Python exited with code ${code}`)
                );
            }

            if (stdinError) {
                return reject(stdinError);
            }

            try {
                const result = JSON.parse(output);
                resolve(result.summary);
            } catch (error) {
                reject(error);
            }
        });

        python.stdin.end(JSON.stringify({
            title: title,
            full_text: full_text
        }), 'utf8');
    });
}

module.exports = { generateSummary };