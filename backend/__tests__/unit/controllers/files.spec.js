jest.mock('../../../models/Files')

const File = require('../../../models/Files')
const fileController = require('../../../controllers/files')

const { extractText } = require('../../../services/full_text_extractor')
const { fetchDoiData, filterDoi } = require('../../../services/doi_extractor')
const { uploadFile, getPdfUrl } = require('../../../services/pdf_storage')


jest.mock('../../../services/full_text_extractor')
jest.mock('../../../services/doi_extractor')
jest.mock('../../../services/pdf_storage', () => ({
    uploadFile: jest.fn(),
    getPdfUrl: jest.fn()
}))

jest.mock('../../../AI/ai', () => ({
    generateSummary: jest.fn().mockResolvedValue(null)
}))

// const mockJson = jest.fn()
// const mockStatus = jest.fn(() => ({ json: mockJson }))
// const mockRes = { status: mockStatus }

// Mocking response methods
const mockSend = jest.fn()
const mockJson = jest.fn()
const mockEnd = jest.fn()

// we are mocking .send(), .json() and .end()
const mockStatus = jest.fn(() => ({ 
  send: mockSend, 
  json: mockJson, 
  end: mockEnd 
}));

const mockFiles = {
            file_id: 1,
            user_id: 1,
            doi: '10.1007/s12035-020-02259-9',
            title: 'Example Research Article',
            abstract: 'Example abstract',
            authors: 'Altin Kocinaj',
            journal_name: 'Molecular Neurobiology',
            publisher: 'Springer',
            publication_date: '2021-01-02',
            article_url: 'https://doi.org/10.1007/s12035-020-02259-9',
            full_text: 'Example extracted PDF text',
            summary: null,
            color: null,
            pdf_path: '1/example-uuid.pdf'
}


const mockRes = { status: mockStatus, json: mockJson };


describe('File controller', () => {
    beforeEach(() => jest.clearAllMocks())
    afterAll(() => jest.resetAllMocks())

    describe('index', () => {
        it('should return files with a status code 200', async () => {
            const mockReq = {
                query: {
                    user_id: '1'
                }
            }

            const mockFile = {
                ...mockFiles,
                pdf_path: '1/example.pdf'
            }

            const mockUrl = 'https://example.com/paper.pdf'

            File.getAll.mockResolvedValueOnce([mockFile])
            getPdfUrl.mockResolvedValueOnce(mockUrl)

            await fileController.index(mockReq, mockRes)

            expect(File.getAll).toHaveBeenCalledTimes(1)
            expect(getPdfUrl).toHaveBeenCalledWith('1/example.pdf')
            expect(mockStatus).toHaveBeenCalledWith(200)
            expect(mockJson).toHaveBeenCalledWith([
                {
                    ...mockFile,
                    pdf_url: mockUrl
                }
            ])
        })

        it('should return 400 if user_id is missing', async () => {
             const mockReq = {query: {}}

            await fileController.index(mockReq, mockRes)

            expect(mockStatus).toHaveBeenCalledWith(400)
            expect(mockJson).toHaveBeenCalledWith({error: 'User ID is required'})

            expect(File.getAll).not.toHaveBeenCalled()
        })

        it('should return an error upon failure', async () => {

        const mockReq = {
            query: {
                user_id: '1'
            }
        }
        jest.spyOn(File, 'getAll').mockRejectedValueOnce(new Error('Something happened to your db'))

        await fileController.index(mockReq, mockRes)
        
        expect(File.getAll).toHaveBeenCalledTimes(1)
        expect(mockStatus).toHaveBeenCalledWith(500)
        expect(mockJson).toHaveBeenCalledWith({ error: 'Something happened to your db' })
        })
    })

    describe ('show', () => {
        let mockReq;

        beforeEach(() => {
        const mockFiles = [{
                file_id: 1,
                user_id: 1,
                doi: '10.1007/s12035-020-02259-9',
                title: 'Example Research Article',
                abstract: 'Example abstract',
                authors: 'Altin Kocinaj',
                journal_name: 'Molecular Neurobiology',
                publisher: 'Springer',
                publication_date: '2021-01-02',
                article_url: 'https://doi.org/10.1007/s12035-020-02259-9',
                full_text: 'Example extracted PDF text',
                summary: null,
                color: null
        }]

        mockReq = { params: { title: 'Example Research Article' } }
        });

        it('should return a file with a 200 status code', async () => {
        jest.spyOn(File, 'getOneByFileTitle').mockResolvedValueOnce(mockFiles)

        await fileController.show(mockReq, mockRes);
        
        expect(File.getOneByFileTitle).toHaveBeenCalledWith(mockFiles.title);
        expect(mockStatus).toHaveBeenCalledWith(200);
        expect(mockJson).toHaveBeenCalledWith(mockFiles)
        })

        it('should return an error if the goat is not found', async () => {
        jest.spyOn(File, 'getOneByFileTitle').mockRejectedValue(new Error('oh no'))

        await fileController.show(mockReq, mockRes)
        
        expect(File.getOneByFileTitle).toHaveBeenCalledTimes(1)
        expect(mockStatus).toHaveBeenCalledWith(404)
        expect(mockJson).toHaveBeenCalledWith({ error: 'oh no' })
        })
    })

      describe ('createFileRecord', () => {
        it('should return a new file with a 201 status code', async () => {
        const mockReq = {
            body: {
                user_id: 1
            },
            file: {
                buffer: Buffer.from('Example PDF'),
                originalname: 'example.pdf'
            }
        }

        extractText.mockResolvedValueOnce({
            doi: mockFiles.doi,
            full_file: mockFiles.full_text
        })

        fetchDoiData.mockResolvedValueOnce({
            message: mockFiles
        })

        filterDoi.mockResolvedValueOnce(mockFiles)

        uploadFile.mockResolvedValueOnce('1/example-uuid.pdf')

        jest.spyOn(File, 'sendAll').mockResolvedValueOnce(mockFiles)

        await fileController.createFileRecord(mockReq, mockRes)
        
        expect(extractText).toHaveBeenCalledWith(mockReq.file.buffer)

        expect(fetchDoiData).toHaveBeenCalledWith(mockFiles.doi)

        expect(filterDoi).toHaveBeenCalledWith({
            message: mockFiles
        })

        expect(File.sendAll).toHaveBeenCalledWith(
            1,
            mockFiles,
            mockFiles.full_text,
            '1/example-uuid.pdf',
            'example.pdf',
            null
        )

        expect(mockStatus).toHaveBeenCalledWith(201)
        expect(mockJson).toHaveBeenCalledWith(mockFiles)
        })


        it('should return an error if creation fails', async () => {
        const mockReq = {
            body: { user_id: 1 },
            file: {
            buffer: Buffer.from('Example PDF'),
            originalname: 'example.pdf'
            }
        }

        extractText.mockResolvedValueOnce({
            doi: mockFiles.doi,
            full_file: mockFiles.full_text
        })

        fetchDoiData.mockResolvedValueOnce({
            message: mockFiles
        })

        filterDoi.mockResolvedValueOnce(mockFiles)

        jest.spyOn(File, 'sendAll').mockRejectedValueOnce(new Error('oh no'))

        await fileController.createFileRecord(mockReq, mockRes)

        expect(File.sendAll).toHaveBeenCalledTimes(1)
        expect(mockStatus).toHaveBeenCalledWith(400)
        expect(mockJson).toHaveBeenCalledWith({ error: 'oh no' })
        })

    describe ('destroy', () => {
        it('should return a 204 status code on successful deletion', async () => {
        
        const mockReq = { params: { title: 'Example Research Article' } }
        const mockFile = new File(mockFiles)

        jest.spyOn(File, 'getOneByFileTitle').mockResolvedValueOnce(mockFile)
        jest.spyOn(File.prototype, 'destroy').mockResolvedValue();

        await fileController.destroy(mockReq, mockRes);

        expect(File.getOneByFileTitle).toHaveBeenCalledWith('Example Research Article');
        expect(File.prototype.destroy).toHaveBeenCalledTimes(1);
        expect(mockStatus).toHaveBeenCalledWith(204);
        expect(mockEnd).toHaveBeenCalled();
        });

        it('should return an error if the file is not found', async () => {
        const mockReq = { params: { title: 'Example Research Article' } }

        jest.spyOn(File, 'getOneByFileTitle').mockRejectedValue(new Error('oh no'))

        await fileController.destroy(mockReq, mockRes);

        expect(File.getOneByFileTitle).toHaveBeenCalledWith('Example Research Article');
        expect(mockStatus).toHaveBeenCalledWith(404); 
        expect(mockJson).toHaveBeenCalledWith({error: 'oh no'});
        });
    })

    describe('updateColor', () => {
        it('should return a 200 status code and the updated file for a valid colour', async () => {
        const mockReq = { params: { file_id: '1' }, body: { user_id: '1', color: 'peach' } }
        const updatedFile = new File({ ...mockFiles, color: 'peach' })

        jest.spyOn(File, 'updateColor').mockResolvedValueOnce(updatedFile)

        await fileController.updateColor(mockReq, mockRes)

        expect(File.updateColor).toHaveBeenCalledWith('1', '1', 'peach')
        expect(mockStatus).toHaveBeenCalledWith(200)
        expect(mockJson).toHaveBeenCalledWith(updatedFile)
        })

        it('should allow null to clear the colour', async () => {
        const mockReq = { params: { file_id: '1' }, body: { user_id: '1', color: null } }
        const updatedFile = new File(mockFiles)

        jest.spyOn(File, 'updateColor').mockResolvedValueOnce(updatedFile)

        await fileController.updateColor(mockReq, mockRes)

        expect(File.updateColor).toHaveBeenCalledWith('1', '1', null)
        expect(mockStatus).toHaveBeenCalledWith(200)
        })

        it('should return a 400 status code for an invalid colour', async () => {
        const mockReq = { params: { file_id: '1' }, body: { user_id: '1', color: 'purple' } }

        jest.spyOn(File, 'updateColor')

        await fileController.updateColor(mockReq, mockRes)

        expect(File.updateColor).not.toHaveBeenCalled()
        expect(mockStatus).toHaveBeenCalledWith(400)
        expect(mockJson).toHaveBeenCalledWith({ error: 'Invalid colour' })
        })

        it('should return a 400 status code if the user ID is missing', async () => {
        const mockReq = { params: { file_id: '1' }, body: { color: 'peach' } }

        jest.spyOn(File, 'updateColor')

        await fileController.updateColor(mockReq, mockRes)

        expect(File.updateColor).not.toHaveBeenCalled()
        expect(mockStatus).toHaveBeenCalledWith(400)
        expect(mockJson).toHaveBeenCalledWith({ error: 'User ID is required' })
        })

        it('should return a 404 status code if the file is not found', async () => {
        const mockReq = { params: { file_id: '99' }, body: { user_id: '1', color: 'peach' } }

        jest.spyOn(File, 'updateColor').mockRejectedValueOnce(new Error('Unable to locate paper'))

        await fileController.updateColor(mockReq, mockRes)

        expect(mockStatus).toHaveBeenCalledWith(404)
        expect(mockJson).toHaveBeenCalledWith({ error: 'Unable to locate paper' })
        })
    })

    describe('updatePreferences', () => {
        const preferences = { font: 'Arial', fontSize: 18, lineSpacing: 1.5 }

        it('should return a 200 status code and the saved preferences', async () => {
        const mockReq = { params: { file_id: '1' }, body: { user_id: '1', preferences } }

        jest.spyOn(File, 'updatePreferences').mockResolvedValueOnce({ ...mockFiles, preferences })

        await fileController.updatePreferences(mockReq, mockRes)

        expect(File.updatePreferences).toHaveBeenCalledWith('1', '1', preferences)
        expect(mockStatus).toHaveBeenCalledWith(200)
        expect(mockJson).toHaveBeenCalledWith({ preferences })
        })

        it('should return a 400 status code if the user ID is missing', async () => {
        const mockReq = { params: { file_id: '1' }, body: { preferences } }

        jest.spyOn(File, 'updatePreferences')

        await fileController.updatePreferences(mockReq, mockRes)

        expect(File.updatePreferences).not.toHaveBeenCalled()
        expect(mockStatus).toHaveBeenCalledWith(400)
        expect(mockJson).toHaveBeenCalledWith({ error: 'User ID is required' })
        })

        it.each([
            ['missing', undefined],
            ['null', null],
            ['a string', 'Arial'],
            ['an array', ['Arial']],
        ])('should return a 400 status code if preferences are %s', async (_label, value) => {
        const mockReq = { params: { file_id: '1' }, body: { user_id: '1', preferences: value } }

        jest.spyOn(File, 'updatePreferences')

        await fileController.updatePreferences(mockReq, mockRes)

        expect(File.updatePreferences).not.toHaveBeenCalled()
        expect(mockStatus).toHaveBeenCalledWith(400)
        expect(mockJson).toHaveBeenCalledWith({ error: 'Valid preferences are required' })
        })

        it('should return a 404 status code if the file is not found', async () => {
        const mockReq = { params: { file_id: '99' }, body: { user_id: '1', preferences } }

        jest.spyOn(File, 'updatePreferences').mockRejectedValueOnce(new Error('Unable to locate paper'))

        await fileController.updatePreferences(mockReq, mockRes)

        expect(mockStatus).toHaveBeenCalledWith(404)
        expect(mockJson).toHaveBeenCalledWith({ error: 'Unable to locate paper' })
        })
    })
})

    describe('update', () => {
        const existingDetails = {
            uer_id: 4,
            file_id: 3,
            title: 'bitch',
            color: '#8C92AC'
        }
        
        const updatedDetails = {
            user_id: 4,
            file_id: 3,
            title: 'update title',
            color: '#000000'
        }

        const mockReq = {
            params: {user_id: 4, file_id: 3},
            body: {title: 'updated title', color: '#000000'}
        }

        it('should successfully update title and color', async () => {
            const updatedDetails = {
                title: 'Updated paper title',
                color: '#FF0000'
            };

            const mockReq = {
                params: {
                    user_id: '4',
                    file_id: '1'
                },
                body: {
                    title: updatedDetails.title,
                    color: updatedDetails.color
                }
            };

            File.updateDetails.mockResolvedValueOnce(updatedDetails);

            await fileController.update(mockReq, mockRes);

            expect(File.updateDetails).toHaveBeenCalledWith(
                '4',
                '1',
                updatedDetails.title,
                updatedDetails.color
            );

            expect(mockStatus).toHaveBeenCalledWith(200);
            expect(mockJson).toHaveBeenCalledWith(updatedDetails);
        });

        it('should return 400 if update fails',  async () => {
            const mockReq = {
                params: {
                    user_id: '4',
                    file_id: '1'
                },
                body: {
                    title: 'update title',
                    color: '#FF0000'
                }
            }
            File.updateDetails.mockRejectedValueOnce(new Error('file not found'));

            await fileController.update(mockReq, mockRes);

            expect(File.updateDetails).toHaveBeenCalledWith(
                '4',
                '1',
                'update title',
                '#FF0000'

            );

            expect(mockStatus).toHaveBeenCalledWith(400);
            expect(mockJson).toHaveBeenCalledWith({ error: 'file not found' });
        })
    })

})