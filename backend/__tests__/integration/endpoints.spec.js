const request = require('supertest')
const app = require('../../app')
const { resetTestDB } = require('./config')
//const expectCookies = require('supertest/lib/cookies')

describe('User endpoints', () => {
    let api

    beforeEach(async () => {
        await resetTestDB()     
    })    

    beforeAll(() => {
        api = app.listen(3000, () => {
            console.log('Test server running on the port 3000')
        })      
    })
    afterAll((done) => {
        console.log('Gracefully stopping the test server')
        api.close(done)
    })     

    // test if user exists 
    describe('GET /:username', () => {
        it('should return a specific user', async () => {
            const username = 'username1'
            const response = await request(api).get(`/users/${username}`)

            expect(response.status).toBe(200)
            expect(response.body).toHaveProperty('user_id', 1)
        });
        it('should return a 404 if user is not found', async () => {
            const noUsernameExists = 'no_user';
            const response = await request(api).get(`/users/${noUsernameExists}`);

            expect(response.status).toBe(404);
            expect(response.body.error).toBe('Unable to locate user.');
        });
    })

    // test if user is added - register
    describe ('POST /register', () => {
        it('should respond to POST /register with a new user profile using a username and password', async() => {
            const newUser = {
                username: "user5",
                password: "password5"
            }
            const response = await request(api)
                .post(`/users/register`)
                .send(newUser)

            console.log(response.body)

            expect(response.status).toBe(201)
            expect(response.body).toHaveProperty('username', 'user5')
            expect(response.body).toHaveProperty('password')

        })  

        it('should return a 400 status code if the username OR password is missing', async () => {
            const incompleteRegistration = {
                username: 'user5'
            }
            const response = await request(api)
                .post(`/users/register`)
                .send(incompleteRegistration)

            expect(response.status).toBe(400)
        })
    })

    // test login
    describe ('GET /: username', () => {
        it('should respond to GET /: username with the user successfully logged into the account and in the homepage', async () => {
            const username = 'username1'
            const response = await request(api).get(`/users/${username}`)

            expect(response.status).toBe(200)
            expect(response.body).toHaveProperty('user_id', 1)
        })
        
        it('should return a 404 status if username was not found', async () => {
            const notUsername = 'noUsername200'
            const response = await request(api).get(`/users/${notUsername}`)

            expect(response.status).toBe(404)
            expect(response.body.error).toBe('Unable to locate user.')
        })
    })

})