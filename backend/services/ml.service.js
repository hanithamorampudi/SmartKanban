const http = require('http')

function predictDelay(task) {
    return new Promise((resolve, reject) => {
        const data = JSON.stringify(task)

        const options = {
            hostname: '127.0.0.1',
            port: 5000,
            path: '/predict',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(data)
            }
        }

        const req = http.request(options, res => {
            let body = ''

            res.on('data', chunk => {
                body += chunk
            })

            res.on('end', () => {
                try {
                    const result = JSON.parse(body)

                    if (res.statusCode >= 400) {
                        reject(new Error(result.error || 'ML prediction failed'))
                        return
                    }

                    resolve(result)
                } catch (err) {
                    reject(err)
                }
            })
        })

        req.on('error', reject)

        req.write(data)
        req.end()
    })
}

module.exports = {
    predictDelay
}
