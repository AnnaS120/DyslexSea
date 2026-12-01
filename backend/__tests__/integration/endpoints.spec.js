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
        it('should return a 404 if goat is not found', async () => {
            const noUsernameExists = 'no_user';
            const response = await request(api).get(`/users/${noUsernameExists}`);

            expect(response.status).toBe(404);
            expect(response.body.error).toBe('This user does not exist!');
        });
    })

    // test if user is added - register


    // test login
    describe ('GET /: username', () => {
        it('should respond to GET /: username with the user successfully logged into the account and in the homepage', async () => {
            const username = 'username'
            const response = await request(api).get('/users/${username}')

            expect(response.status).toBe(200)
            expect(response.body).toHaveProperty('user_id', 1)
        })
        
        it('should return a 404 status if username was not found', async () => {
            const notUsername = 'noUsername200'
            const response = await request(api).get('/users/${notUsername}')

            expect(response.status).toBe(404)
            expect(response.body.error).toBe('Unable to locate user.')
        })
    })

    // test if error is thrown 

    

})