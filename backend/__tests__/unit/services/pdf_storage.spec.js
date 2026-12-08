const supabase = require('../../../database/supabase')
const { randomUUID } = require('node:crypto')
const { uploadFile, getPdfUrl } = require('../../../services/pdf_storage')

jest.mock('../../../database/supabase', () => ({
    storage: {
        from: jest.fn()
    }
}))

jest.mock('node:crypto', () => ({
    randomUUID: jest.fn()
}))

describe('uploadFile', () => {

    const mockUpload = jest.fn()

    const mockFile = {
        buffer: Buffer.from('Example PDF'),
        originalname: 'example.pdf'
    }

    const mockPath = '1/example-uuid.pdf'

    beforeEach(() => {
        jest.resetAllMocks()

        randomUUID.mockReturnValue('example-uuid')

        supabase.storage.from.mockReturnValue({
            upload: mockUpload
        })
    })

    it('should successfully upload a PDF', async () => {
            mockUpload.mockResolvedValueOnce({
        data: {
            path: mockPath
        },
        error: null
    })
    const result = await uploadFile(1, mockFile)

    expect(result).toBe(mockPath)

    expect(mockUpload).toHaveBeenCalledWith(
        mockPath,
        mockFile.buffer,
        {
            contentType: 'application/pdf',
            upsert: false
        })
    })
    it('should throw an error if the upload fails', async () => {
        mockUpload.mockResolvedValueOnce({
            data: null,
            error: {
                message: 'Unable to upload PDF'
            }
        })

        await expect(
            uploadFile(1, mockFile)
        ).rejects.toThrow('Unable to upload PDF')
    })

})

describe('getPdfUrl', () => {

    const mockCreateSignedUrl = jest.fn()

    const mockPath = '1/example-uuid.pdf'

    const mockUrl = 'https://example.com/paper.pdf'

    beforeEach(() => {
        jest.resetAllMocks()

        supabase.storage.from.mockReturnValue({
            createSignedUrl: mockCreateSignedUrl
        })
    })

    it('should successfully return a PDF URL', async () => {
        mockCreateSignedUrl.mockResolvedValueOnce({
            data: {
                signedUrl: mockUrl
            },
            error: null
        })

        const result = await getPdfUrl(mockPath)

        expect(result).toBe(mockUrl)

        expect(supabase.storage.from).toHaveBeenCalledWith(
            'original_pdf'
        )

        expect(mockCreateSignedUrl).toHaveBeenCalledWith(
            mockPath,
            60 * 60
        )
    })

    it('should throw an error if generating the URL fails', async () => {
        mockCreateSignedUrl.mockResolvedValueOnce({
            data: null,
            error: {
                message: 'Unable to generate PDF URL'
            }
        })

        await expect(
            getPdfUrl(mockPath)
        ).rejects.toThrow('Unable to generate PDF URL')
    })

    it('should return null if no PDF path is provided', async () => {
        const result = await getPdfUrl(null)

        expect(result).toBeNull()

        expect(supabase.storage.from).not.toHaveBeenCalled()
    })
})