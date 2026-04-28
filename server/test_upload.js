const fs = require('fs');
const path = require('path');

// Create a dummy pdf
const dummyFilePath = path.join(__dirname, 'dummy.pdf');
fs.writeFileSync(dummyFilePath, 'dummy pdf content %PDF-1.4');

const formData = new FormData();
const fileBlob = new Blob([fs.readFileSync(dummyFilePath)], { type: 'application/pdf' });
formData.append('resume', fileBlob, 'dummy.pdf');

fetch('http://localhost:5000/api/resume/upload', {
  method: 'POST',
  body: formData
})
.then(res => res.json().then(data => ({status: res.status, data})))
.then(console.log)
.catch(console.error);
