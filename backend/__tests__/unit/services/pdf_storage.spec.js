const supabase = require('../../../database/supabase')
const { randomUUID } = require('node:crypto')
const { uploadFile } = require('../../../services/pdf_storage')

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

})