const { PDFParse } = require('pdf-parse')
const { extractText } = require('../../../services/full_text_extractor')

jest.mock('pdf-parse', () => ({
    PDFParse: jest.fn()
}))

describe('extractText', () => {

    const mockGetText = jest.fn()
    const mockDestroy = jest.fn()
    const mockPdf = Buffer.from('Example PDF')

    beforeEach(() => {
        jest.resetAllMocks()

        PDFParse.mockImplementation(() => ({
            getText: mockGetText,
            destroy: mockDestroy
        }))

        mockDestroy.mockResolvedValue(undefined)
    })

    it('should extract text and DOI', async () => {
        const mockText = 'Example\n10.1007/s12035-020-02259-9'

        mockGetText.mockResolvedValueOnce({
        text: mockText
        })

        const result = await extractText(mockPdf)

        expect(result.doi).toBe('10.1007/s12035-020-02259-9')
        expect(result.full_file).toBe('Example 10.1007/s12035-020-02259-9')

        expect(PDFParse).toHaveBeenCalledWith({
            data: mockPdf
        })

        expect(mockGetText).toHaveBeenCalledTimes(1)
    })

    it('should destroy the parser after extraction', async () => {

        mockGetText.mockResolvedValueOnce({ text: 'Example Research Article' })

        await extractText(mockPdf)

        expect(mockDestroy).toHaveBeenCalledTimes(1)

    })
})