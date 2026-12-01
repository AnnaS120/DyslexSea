const userController = require('../../../controllers/user')
const User = require('../../../models/User')
const bcrypt = require('bcrypt');

jest.mock('../../../models/User');
jest.mock('bcrypt');


const mockSend = jest.fn()
const mockJson = jest.fn()
const mockEnd = jest.fn()

const mockStatus = jest.fn(() => ({
    send: mockSend, 
    json: mockJson, 
    end: mockEnd 
}))

const mockRes = { status: mockStatus}

describe('User controller', () => {
    beforeEach(() => jest.clearAllMocks())
    afterAll(() => jest.resetAllMocks())

    describe('register',() => {
        it('should register a new user', async () => {

            const mockReq = {
                body: {
                    username: 'user1',
                    password: 'password1'
                }
            }
            const hashedPassword = 'hashed_password'

            const mockUser = {
                id: 1,
                username: 'user1',
                password: hashedPassword
            };            
            bcrypt.genSalt.mockResolvedValue('mock_salt');
            bcrypt.hash.mockResolvedValue(hashedPassword);
            User.create.mockResolvedValue(mockUser);
            await userController.register(mockReq, mockRes);

            
            expect(bcrypt.genSalt).toHaveBeenCalled();
            expect(bcrypt.hash).toHaveBeenCalledWith('password1', 'mock_salt');

            expect(User.create).toHaveBeenCalledWith({
                username: 'user1',
                password: hashedPassword
            });

            expect(mockStatus).toHaveBeenCalledWith(201);
            expect(mockSend).toHaveBeenCalledWith(mockUser);
        
        })
        it('should return a 400 error if registration fails', async () => {
            
            const mockReq = {
                body: {
                    username: 'user1',
                    password: 'password1'
                }
            };

            User.create.mockRejectedValue(new Error('Unable to create user'));

            
            await userController.register(mockReq, mockRes);

            
            expect(mockStatus).toHaveBeenCalledWith(400);
            expect(mockJson).toHaveBeenCalledWith({
                error: 'Unable to create user'
            })
        })
    })

    describe('login',() => {
        it('should successfully authenticate a user', async () => {
            const mockReq = {
                body: {
                    username: 'user1',
                    password: 'password1'
                }
            };

            const mockUser = {
                id: 1,
                username: 'user1',
                password: 'hashed_password'
            };

            User.getOneByUsername.mockResolvedValueOnce(mockUser)
            bcrypt.compare.mockResolvedValueOnce(true)

            await userController.login(mockReq,mockRes)

            expect(User.getOneByUsername).toHaveBeenCalledWith('user1')

            expect(bcrypt.compare).toHaveBeenCalledWith('password1','hashed_password')

            expect(mockStatus).toHaveBeenCalledWith(200);
            expect(mockJson).toHaveBeenCalledWith({
                success: true,
                message: 'User login successful'
            });
        })

        it('should return a 401 error if password is incorrect', async () => {
            const mockReq = {
                body: {
                    username: 'user1',
                    password: 'wrongpassword'
                }
            };

            const mockUser = {
                id: 1,
                username: 'user1',
                password: 'hashed_password'
            };

            User.getOneByUsername.mockResolvedValueOnce(mockUser);
            bcrypt.compare.mockResolvedValueOnce(false);

            
            await userController.login(mockReq, mockRes);

            
            expect(User.getOneByUsername).toHaveBeenCalledWith('user1');
            expect(bcrypt.compare).toHaveBeenCalledWith('wrongpassword', 'hashed_password');

            expect(mockStatus).toHaveBeenCalledWith(401);
            expect(mockJson).toHaveBeenCalledWith({
                error: 'Invalid username or password'
            });
        })
        it('should return a 401 error if username does not exist', async () => {
            const mockReq = {
                body: {
                    username: 'unknownuser',
                    password: 'wrongpassword'
                }
            };


            User.getOneByUsername.mockResolvedValueOnce(null);
            

            
            await userController.login(mockReq, mockRes);

            
            expect(User.getOneByUsername).toHaveBeenCalledWith('unknownuser');
            expect(bcrypt.compare).not.toHaveBeenCalledWith();

            expect(mockStatus).toHaveBeenCalledWith(401);
            expect(mockJson).toHaveBeenCalledWith({
                error: 'Invalid username or password'
            });
        })
        it('should return 400 if username is missing', async () => {
            const mockReq = {
                body: {
                    password: 'password123'
                }
            };

            
            await userController.login(mockReq, mockRes)

            
            expect(mockStatus).toHaveBeenCalledWith(400)
            expect(mockJson).toHaveBeenCalledWith({
                error: 'Username and password are required'
            });

            expect(User.getOneByUsername).not.toHaveBeenCalled()

        })
        it('should return 400 if password is missing', async () => {
            const mockReq = {
                body: {
                    username: 'user1'
                }
            };

            
            await userController.login(mockReq, mockRes)

            
            expect(mockStatus).toHaveBeenCalledWith(400)
            expect(mockJson).toHaveBeenCalledWith({
                error: 'Username and password are required'
            });

            expect(User.getOneByUsername).not.toHaveBeenCalled()
            
        })

        it('should return 500 if database query fails', async () => {
            const mockReq = {
                body: {
                    username: 'user1',
                    password: 'password123'
                }
            };

            User.getOneByUsername.mockRejectedValueOnce(
                new Error('Database connection failed')
            );

            
            await userController.login(mockReq, mockRes);

            
            expect(User.getOneByUsername).toHaveBeenCalledWith('user1')

            expect(mockStatus).toHaveBeenCalledWith(500);
            expect(mockJson).toHaveBeenCalledWith({
                error: 'Internal server error'
            });
                    
        })
    })
})
