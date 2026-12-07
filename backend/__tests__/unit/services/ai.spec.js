const { spawn } = require('child_process');
const {generateSummary} = require('../../../AI/ai.js')

jest.mock('child_process', () => ({
    spawn: jest.fn()
}));

describe('generateSummary', () => {
    let mockPython;

    beforeEach(() => {
        mockPython = {
            stdout: {
                setEncoding: jest.fn(),
                on: jest.fn()
            },
            stderr: {
                setEncoding: jest.fn(),
                on: jest.fn()
            },
            stdin: {
                on: jest.fn(),
                end: jest.fn()
            },
            on: jest.fn()
        };

        spawn.mockReturnValue(mockPython);
    });

    it('should return a summary', async () => {
        const promise = generateSummary('Test', 'Article');

        const stdoutCallback = mockPython.stdout.on.mock.calls[0][1];

        const closeCallback = mockPython.on.mock.calls.find(
            call => call[0] === 'close'
        )[1];

        stdoutCallback(JSON.stringify({
            summary: 'Test summary'
        }));

        closeCallback(0);

        await expect(promise).resolves.toBe('Test summary');
    });
    it('should reject if Python exits with an error', async () => {
        const promise = generateSummary('Test', 'Article');

        const closeCallback = mockPython.on.mock.calls.find(
            call => call[0] === 'close'
        )[1];

        closeCallback(1);

        await expect(promise).rejects.toThrow();
    });

    it('should reject if Python returns invalid JSON', async () => {
        const promise = generateSummary('Test', 'Article');

        const stdoutCallback = mockPython.stdout.on.mock.calls[0][1];
        const closeCallback = mockPython.on.mock.calls.find(
            call => call[0] === 'close'
        )[1];

        stdoutCallback('invalid JSON');
        closeCallback(0);

        await expect(promise).rejects.toThrow();
    });
});
