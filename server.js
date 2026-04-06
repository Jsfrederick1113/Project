const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const HOST = process.env.HOST || '0.0.0.0';
const PORT = process.env.PORT || 3000;
const dataDir = path.resolve(process.env.DATA_DIR || path.join(__dirname, 'data'));
const submissionsFile = path.join(dataDir, 'submissions.json');

function ensureDataFile() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (!fs.existsSync(submissionsFile)) {
    fs.writeFileSync(submissionsFile, '[]', 'utf8');
  }
}

function loadSubmissions() {
  try {
    ensureDataFile();
    const raw = fs.readFileSync(submissionsFile, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Failed to load submissions:', error);
    return [];
  }
}

function saveSubmissions(submissions) {
  ensureDataFile();
  fs.writeFileSync(submissionsFile, JSON.stringify(submissions, null, 2), 'utf8');
}

function nextSubmissionId(submissions) {
  return submissions.reduce((maxId, submission) => {
    return Math.max(maxId, Number(submission.id) || 0);
  }, 0) + 1;
}

function sanitizeField(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function validateSubmission(payload) {
  const submission = {
    name: sanitizeField(payload.name),
    email: sanitizeField(payload.email),
    garageSize: sanitizeField(payload.garageSize),
    garageUse: sanitizeField(payload.garageUse),
    projectDate: sanitizeField(payload.projectDate),
    message: sanitizeField(payload.message)
  };

  if (!submission.name || !submission.email || !submission.message) {
    return {
      error: 'Name, email, and message are required.',
      submission: null
    };
  }

  return { error: null, submission };
}

app.use(express.json());
app.use(express.static('public'));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/services', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'services.html'));
});

app.get('/review', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'review.html'));
});

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

app.get('/api/submissions', (req, res) => {
  res.json(loadSubmissions());
});

app.delete('/api/submissions/:id', (req, res) => {
  const submissions = loadSubmissions();
  const submissionId = Number(req.params.id);
  const index = submissions.findIndex((submission) => submission.id === submissionId);

  if (index === -1) {
    return res.status(404).json({ message: 'Submission not found.' });
  }

  submissions.splice(index, 1);
  saveSubmissions(submissions);

  return res.json({ message: 'Submission deleted.' });
});

app.post('/contact', (req, res) => {
  const { error, submission } = validateSubmission(req.body || {});

  if (error) {
    return res.status(400).json({ message: error });
  }

  const submissions = loadSubmissions();

  submissions.unshift({
    id: nextSubmissionId(submissions),
    ...submission,
    submittedAt: new Date().toISOString()
  });
  saveSubmissions(submissions);

  res.json({ message: `Thank you, ${submission.name}! We received your message.` });
});

app.listen(PORT, HOST, () => {
  console.log(`Server running on http://${HOST}:${PORT}`);
  console.log(`Storing submission data in ${submissionsFile}`);
});
