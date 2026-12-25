const http = require('http');

const port = Number(process.env.PORT || 3000);
const appVersion = process.env.APP_VERSION || 'v1.0.0';

let totalRequests = 0;
let totalDurationSec = 0;
const items = [
  { id: 1, title: 'Init cluster kind' },
  { id: 2, title: 'Deploy API & Postgres' }
];

const server = http.createServer((req, res) => {
  const start = process.hrtime.bigint();
  totalRequests += 1;

  res.on('finish', () => {
    const elapsedSec = Number(process.hrtime.bigint() - start) / 1e9;
    totalDurationSec += elapsedSec;
  });

  if (req.url === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', version: appVersion }));
    return;
  }

  if (req.url === '/items') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ version: appVersion, items }));
    return;
  }

  if (req.url === '/metrics') {
    const rssBytes = process.memoryUsage().rss;
    const avgSec = totalRequests ? totalDurationSec / totalRequests : 0;
    const body = [
      '# HELP http_requests_total Total des requetes HTTP recues',
      '# TYPE http_requests_total counter',
      `http_requests_total ${totalRequests}`,
      '# HELP http_request_duration_seconds_avg Latence moyenne en secondes',
      '# TYPE http_request_duration_seconds_avg gauge',
      `http_request_duration_seconds_avg ${avgSec.toFixed(6)}`,
      '# HELP process_resident_memory_bytes Memoire residente du process',
      '# TYPE process_resident_memory_bytes gauge',
      `process_resident_memory_bytes ${rssBytes}`,
      ''
    ].join('\n');
    res.writeHead(200, { 'Content-Type': 'text/plain; version=0.0.4' });
    res.end(body);
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'not_found' }));
});

server.listen(port, () => {
  console.log(`API listening on :${port} (${appVersion})`);
});
