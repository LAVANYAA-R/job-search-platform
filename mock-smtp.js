const net = require('net');
const fs = require('fs');
const path = require('path');

const PORT = 1025;
const LOG_FILE = path.join(__dirname, 'mock-emails.log');

console.log(`Starting Mock SMTP Server on port ${PORT}...`);
console.log(`Emails will be appended to: ${LOG_FILE}`);

const server = net.createServer((socket) => {
  console.log(`New SMTP connection from ${socket.remoteAddress}:${socket.remotePort}`);
  
  let state = 'INIT';
  let emailData = '';
  
  socket.write('220 localhost Mock SMTP Server Ready\r\n');
  
  socket.on('data', (chunk) => {
    const dataStr = chunk.toString();
    
    if (state === 'DATA') {
      emailData += dataStr;
      if (emailData.endsWith('\r\n.\r\n') || emailData.includes('\r\n.\r\n')) {
        // Save and print email
        const cleanEmail = emailData.replace(/\r\n\.\r\n$/, '');
        const timestamp = new Date().toISOString();
        const logEntry = `\n==================================================\nTIMESTAMP: ${timestamp}\n${cleanEmail}\n==================================================\n`;
        
        fs.appendFileSync(LOG_FILE, logEntry);
        console.log(`[SERVER]: Email received and logged to file!`);
        console.log(logEntry);
        
        state = 'INIT';
        emailData = '';
        socket.write('250 OK Message accepted for delivery\r\n');
      }
      return;
    }
    
    const line = dataStr.trim().toUpperCase();
    if (line.startsWith('EHLO') || line.startsWith('HELO')) {
      socket.write('250-localhost\r\n250-SIZE 20480000\r\n250 OK\r\n');
    } else if (line.startsWith('MAIL FROM:')) {
      socket.write('250 OK\r\n');
    } else if (line.startsWith('RCPT TO:')) {
      socket.write('250 OK\r\n');
    } else if (line.startsWith('DATA')) {
      state = 'DATA';
      socket.write('354 Start mail input; end with <CR><LF>.<CR><LF>\r\n');
    } else if (line.startsWith('QUIT')) {
      socket.write('221 localhost Service closing transmission channel\r\n');
      socket.end();
    } else if (line.startsWith('RSET')) {
      state = 'INIT';
      emailData = '';
      socket.write('250 OK\r\n');
    } else if (line.startsWith('NOOP')) {
      socket.write('250 OK\r\n');
    } else {
      socket.write('500 Command not recognized\r\n');
    }
  });
  
  socket.on('error', (err) => {
    console.error(`Socket error: ${err.message}`);
  });
  
  socket.on('close', () => {
    console.log(`Connection closed`);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Mock SMTP Server is listening on port ${PORT}`);
});
