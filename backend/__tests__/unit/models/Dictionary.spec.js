const Dictionary = require('../../../models/Dictionary')
const db = require('../../../database/connect')


describe ('Dictionary', () => {
    beforeEach(() => jest.clearAllMocks())
    afterAll(() => jest.resetAllMocks())

        describe('fetchDefinition', () => {
        it('should return a JSON object for a specific word', async () => {
            const mockDictionary = {}

            jest.spyOn(db, 'query').mockResolvedValueOnce({rows:[mockDictionary]})

            const definitions = await Dictionary.fetchDefinition

            expect(definitions).toBeInstanceOf(definitions)
            expect(definitions).toBe(JSON)
            expect(users.name).toBe()
            expect(users.id).toBe(1)
        })

        it('should throw an Error when user is not found', async () => {
            jest.spyOn(db, 'query').mockResolvedValueOnce({rows: []})
            await expect(User.getOneByID(500)).rejects.toThrow('Unable to locate user.')
        })
    })


})