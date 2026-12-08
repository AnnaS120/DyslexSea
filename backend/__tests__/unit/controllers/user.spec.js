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
                    password: 'password1',
                    email: 'email10@email.com'
                }
            }
            const hashedPassword = 'hashed_password'

            const mockUser = {
                id: 1,
                username: 'user1',
                password: hashedPassword,
                email: 'email10@email.com'
            };            
            bcrypt.genSalt.mockResolvedValue('mock_salt');
            bcrypt.hash.mockResolvedValue(hashedPassword);
            User.create.mockResolvedValue(mockUser);
            await userController.register(mockReq, mockRes);

            
            expect(bcrypt.genSalt).toHaveBeenCalled();
            expect(bcrypt.hash).toHaveBeenCalledWith('password1', 'mock_salt');

            expect(User.create).toHaveBeenCalledWith({
                username: 'user1',
                password: hashedPassword,
                email: 'email10@email.com'
            });

            expect(mockStatus).toHaveBeenCalledWith(201);
            expect(mockSend).toHaveBeenCalledWith(mockUser);
        
        })
        it('should return a 400 error if registration fails', async () => {
            
            const mockReq = {
                body: {
                    username: 'user1',
                    password: 'password1',
                    email: 'email10@email.com'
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
                    password: 'password1',
                    email: 'email10@email.com'
                }
            };

            const mockUser = {
                id: 1,
                username: 'user1',
                password: 'hashed_password',
                email: 'email10@email.com',
                preferences: {
                    font: 'Arial',
                    fontSize: 22,
                    textColour: '#000000',
                    backgroundColour: '#FFFFFF',
                    textWidth: 70,
                    lineSpacing: 1.5
                }
            };

            User.getOneByEmail.mockResolvedValueOnce(mockUser)
            bcrypt.compare.mockResolvedValueOnce(true)

            await userController.login(mockReq,mockRes)

            expect(User.getOneByEmail).toHaveBeenCalledWith('email10@email.com')

            expect(bcrypt.compare).toHaveBeenCalledWith('password1','hashed_password')

            expect(mockStatus).toHaveBeenCalledWith(200);
            expect(mockJson).toHaveBeenCalledWith({
                success: true,
                message: 'User login successful',
                user_id: mockUser.id,
                preferences: mockUser.preferences
            });
        })

        it('should return a 401 error if password is incorrect', async () => {
            const mockReq = {
                body: {
                    password: 'wrongpassword',
                    email: 'email10@email.com'
                }
            };

            const mockUser = {
                id: 1,
                username: 'user1',
                password: 'hashed_password',
                email: 'email10@email.com',
                preferences: {
                    font: 'Arial',
                    fontSize: 22,
                    textColour: '#000000',
                    backgroundColour: '#FFFFFF',
                    textWidth: 70,
                    lineSpacing: 1.5
                }
            };

            User.getOneByEmail.mockResolvedValueOnce(mockUser);
            bcrypt.compare.mockResolvedValueOnce(false);

            
            await userController.login(mockReq, mockRes);

            
            expect(User.getOneByEmail).toHaveBeenCalledWith('email10@email.com');
            expect(bcrypt.compare).toHaveBeenCalledWith('wrongpassword', 'hashed_password');

            expect(mockStatus).toHaveBeenCalledWith(401);
            expect(mockJson).toHaveBeenCalledWith({
                error: 'Invalid email or password'
            });
        })
        it('should return a 401 error if email does not exist', async () => {
            const mockReq = {
                body: {
                    email: 'unknownuser',
                    password: 'wrongpassword'
                }
            };


            User.getOneByEmail.mockResolvedValueOnce(null);
            

            
            await userController.login(mockReq, mockRes);

            
            expect(User.getOneByEmail).toHaveBeenCalledWith('unknownuser');
            expect(bcrypt.compare).not.toHaveBeenCalledWith();

            expect(mockStatus).toHaveBeenCalledWith(401);
            expect(mockJson).toHaveBeenCalledWith({
                error: 'Invalid email or password'
            });
        })
        it('should return 400 if email is missing', async () => {
            const mockReq = {
                body: {
                    password: 'password123'
                }
            };

            
            await userController.login(mockReq, mockRes)

            
            expect(mockStatus).toHaveBeenCalledWith(400)
            expect(mockJson).toHaveBeenCalledWith({
                error: 'E-mail and password are required'
            });

            expect(User.getOneByEmail).not.toHaveBeenCalled()

        })
        it('should return 400 if password is missing', async () => {
            const mockReq = {
                body: {
                    email: 'email10@email.com'
                }
            };

            
            await userController.login(mockReq, mockRes)

            
            expect(mockStatus).toHaveBeenCalledWith(400)
            expect(mockJson).toHaveBeenCalledWith({
                error: 'E-mail and password are required'
            });

            expect(User.getOneByEmail).not.toHaveBeenCalled()
            
        })

        it('should return 500 if database query fails', async () => {
            const mockReq = {
                body: {
                    email: 'email10@email.com',
                    password: 'password123'
                }
            };

            User.getOneByEmail.mockRejectedValueOnce(
                new Error('Database connection failed')
            );

            
            await userController.login(mockReq, mockRes);

            
            expect(User.getOneByEmail).toHaveBeenCalledWith('email10@email.com')

            expect(mockStatus).toHaveBeenCalledWith(500);
            expect(mockJson).toHaveBeenCalledWith({
                error: 'Internal server error'
            });
                    
        })
        describe('updatePreferences', () => {
            const updatedPreferences = {
                font: 'Arial',
                fontSize: 22,
                textColour: '#000000',
                backgroundColour: '#FFFFFF',
                textWidth: 70,
                lineSpacing: 1.5
            };

            it('should successfully update preferences', async () => {
                const mockReq = {
                    params: {
                        user_id: '4'
                    },
                    body: {
                        preferences: updatedPreferences
                    }
                };

                User.updatePreferences.mockResolvedValueOnce({
                    preferences: updatedPreferences
                });

                await userController.updatePreferences(mockReq, mockRes);

                expect(User.updatePreferences).toHaveBeenCalledWith(
                    '4',
                    updatedPreferences
                );

                expect(mockStatus).toHaveBeenCalledWith(200);
                expect(mockJson).toHaveBeenCalledWith({
                    preferences: updatedPreferences
                });
            });

            it('should return 400 if update fails', async () => {
                const mockReq = {
                    params: {
                        user_id: '4'
                    },
                    body: {
                        preferences: updatedPreferences
                    }
                };

                User.updatePreferences.mockRejectedValueOnce(
                    new Error('User not found')
                );

                await userController.updatePreferences(mockReq, mockRes);

                expect(User.updatePreferences).toHaveBeenCalledWith(
                    '4',
                    updatedPreferences
                );

                expect(mockStatus).toHaveBeenCalledWith(400);
                expect(mockJson).toHaveBeenCalledWith({
                    error: 'User not found'
                });
            });
        });



    })
})
