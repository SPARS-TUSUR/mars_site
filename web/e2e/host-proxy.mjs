import http from 'node:http'
import https from 'node:https'

const target = process.env.PLAYWRIGHT_PROXY_TARGET || '141.8.192.217'
const host = process.env.PLAYWRIGHT_PROXY_HOST || 'se-mars.ru'
const port = Number(process.env.PLAYWRIGHT_PROXY_PORT || 4174)
const targetPort = Number(process.env.PLAYWRIGHT_PROXY_TARGET_PORT || 443)
const agent = new https.Agent({ keepAlive: true, maxSockets: 2 })

http.createServer((request, response) => {
  const upstream = https.request({ hostname: target, port: targetPort, path: request.url, method: request.method, rejectUnauthorized: false, servername: host, agent, headers: { ...request.headers, host, connection: 'close', 'accept-encoding': 'identity', 'user-agent': 'MARS-QA/1.0' } }, (remote) => {
    const headers = { ...remote.headers }
    delete headers.connection
    delete headers['transfer-encoding']
    if (headers.location) headers.location = headers.location.replace(new RegExp(`https?://${host}`, 'i'), `http://127.0.0.1:${port}`)
    response.writeHead(remote.statusCode || 502, headers)
    remote.pipe(response)
  })
  upstream.on('error', (error) => { response.writeHead(502); response.end(error.message) })
  request.pipe(upstream)
}).listen(port, '127.0.0.1', () => console.info(`Host proxy listening on ${port}`))
