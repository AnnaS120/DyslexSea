const supabase = require('../database/supabase')
const { randomUUID } = require('node:crypto')

async function uploadFile(user_id, file) {

    const filePath = `${user_id}/${randomUUID()}.pdf`

    const { data, error } = await supabase.storage
        .from('original_pdf')
        .upload(filePath, file.buffer, {
            contentType: 'application/pdf',
            upsert: false
        })

    if (error) {
        throw new Error(error.message)
    }

    return data.path
}

module.exports = { uploadFile }