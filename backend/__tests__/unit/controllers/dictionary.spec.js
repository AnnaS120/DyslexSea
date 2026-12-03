jest.mock('../../../models/Dictionary')

const Dictionary = require('../../../models/Dictionary')
const dictionaryController = require('../../../controllers/dictionary')

const mockJson = jest.fn()
const mockStatus = jest.fn(() => ({ json: mockJson }))
const mockRes = { status: mockStatus }

describe('Dictionary controller', () => {
    beforeEach(() => jest.clearAllMocks())
    afterAll(() => jest.resetAllMocks())

    describe('getDefinition', () => {
        it('should return 200 with the extracted definition', async () => {
            const mockReq = { params: { word: 'hello' } }
            const rawData = [{ word: 'hello' }]
            const extracted = {
                word: 'hello',
                definition: 'used as a greeting or to begin a phone conversation.',
                audio: 'https://ssl.gstatic.com/dictionary/static/sounds/20200429/hello--_gb_1.mp3'
            }

            Dictionary.fetchDefinition.mockResolvedValueOnce(rawData)
            Dictionary.extractDefinition.mockReturnValueOnce(extracted)

            await dictionaryController.getDefinition(mockReq, mockRes)

            expect(Dictionary.fetchDefinition).toHaveBeenCalledWith('hello')
            expect(Dictionary.extractDefinition).toHaveBeenCalledWith(rawData)
            expect(mockStatus).toHaveBeenCalledWith(200)
            expect(mockJson).toHaveBeenCalledWith(extracted)
        })

        it('should return 404 if the word is not found', async () => {
            const mockReq = { params: { word: 'asdfghjk' } }

            Dictionary.fetchDefinition.mockResolvedValueOnce(null)

            await dictionaryController.getDefinition(mockReq, mockRes)

            expect(Dictionary.fetchDefinition).toHaveBeenCalledWith('asdfghjk')
            expect(Dictionary.extractDefinition).not.toHaveBeenCalled()
            expect(mockStatus).toHaveBeenCalledWith(404)
            expect(mockJson).toHaveBeenCalledWith({ error: 'Word not found' })
        })

        it('should return 500 if fetching the definition fails', async () => {
            const mockReq = { params: { word: 'hello' } }
            const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {})

            Dictionary.fetchDefinition.mockRejectedValueOnce(new Error('Dictionary API returned 500'))

            await dictionaryController.getDefinition(mockReq, mockRes)

            expect(Dictionary.extractDefinition).not.toHaveBeenCalled()
            expect(mockStatus).toHaveBeenCalledWith(500)
            expect(mockJson).toHaveBeenCalledWith({ error: 'Internal server error' })

            consoleSpy.mockRestore()
        })

        it('should return 500 if extracting the definition throws', async () => {
            const mockReq = { params: { word: 'hello' } }
            const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {})

            Dictionary.fetchDefinition.mockResolvedValueOnce([{ word: 'hello' }])
            Dictionary.extractDefinition.mockImplementationOnce(() => {
                throw new Error('unexpected data shape')
            })

            await dictionaryController.getDefinition(mockReq, mockRes)

            expect(mockStatus).toHaveBeenCalledWith(500)
            expect(mockJson).toHaveBeenCalledWith({ error: 'Internal server error' })

            consoleSpy.mockRestore()
        })
    })
})