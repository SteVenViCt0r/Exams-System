const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const multer = require('multer');  // Fixed: was 'muller'
const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

// Multer setup for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = path.join(__dirname, 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const ext = path.extname(file.originalname);
        cb(null, 'school-logo' + ext);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed'), false);
    }
};

const upload = multer({ 
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Data file path
const DATA_FILE = path.join(__dirname, 'data.json');

// Initialize data
let data = {
    subjects: [],
    questions: [],
    results: [],
    students: [],
    completedExams: {},
    activeExams: {},
    nextId: 1,
    settings: {
        schoolName: 'ICONVILLE MODEL SCHOOL',
        schoolMotto: 'uptrust for excellence',
        theme: 'default',
        defaultTime: 90,
        logo: null
    },
    subjectTimes: {}
};

// Load data from file
function loadData() {
    try {
        if (fs.existsSync(DATA_FILE)) {
            const raw = fs.readFileSync(DATA_FILE, 'utf8');
            const saved = JSON.parse(raw);
            data = saved;
            // Ensure settings exist
            if (!data.settings) {
                data.settings = {
                    schoolName: 'ICONVILLE MODEL SCHOOL',
                    schoolMotto: 'uptrust for excellence',
                    theme: 'default',
                    defaultTime: 90,
                    logo: null
                };
            }
            if (!data.subjectTimes) {
                data.subjectTimes = {};
            }
            if (!data.activeExams) {
                data.activeExams = {};
            }
            console.log('✅ Data loaded successfully');
        } else {
            // Initialize with default data
            initializeDefaultData();
            saveData();
            console.log('✅ Default data initialized');
        }
    } catch (e) {
        console.error('Error loading data:', e);
        initializeDefaultData();
        saveData();
    }
}

// Save data to file
function saveData() {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
        console.log('💾 Data saved');
    } catch (e) {
        console.error('Error saving data:', e);
    }
}

// Initialize default data
function initializeDefaultData() {
    data.subjects = [
        { id: 1, name: 'English Language' },
        { id: 2, name: 'Mathematics' },
        { id: 3, name: 'General Studies' }
    ];
    data.questions = generateDefaultQuestions(data.subjects);
    data.results = [];
    data.students = [];
    data.completedExams = {};
    data.activeExams = {};
    data.nextId = data.questions.length + 1;
    data.settings = {
        schoolName: 'ICONVILLE MODEL SCHOOL',
        schoolMotto: 'uptrust for excellence',
        theme: 'default',
        defaultTime: 90,
        logo: null
    };
    data.subjectTimes = {};
}

// Generate default questions
function generateDefaultQuestions(subjects) {
    const qs = [];
    const engPool = [
        { q: 'What is a noun?', options: ['A describing word', 'A naming word', 'An action word', 'A connecting word'], answer: 'B' },
        { q: 'Which is a pronoun?', options: ['She', 'Run', 'Beautiful', 'And'], answer: 'A' },
        { q: 'What is an adjective?', options: ['A word that modifies a noun', 'A word that shows action', 'A word that connects', 'A word that replaces a noun'], answer: 'A' },
        { q: 'Which is an adverb?', options: ['Quickly', 'Happy', 'Jump', 'I'], answer: 'A' },
        { q: 'What is a verb?', options: ['An action word', 'A naming word', 'A describing word', 'A joining word'], answer: 'A' },
        { q: 'Which is a conjunction?', options: ['But', 'Run', 'Tall', 'She'], answer: 'A' },
        { q: 'What is a preposition?', options: ['Shows position', 'Shows action', 'Shows name', 'Shows description'], answer: 'A' },
        { q: 'Which is an interjection?', options: ['Wow!', 'Slowly', 'And', 'Because'], answer: 'A' },
        { q: 'What is a sentence?', options: ['A group of words expressing a complete thought', 'A single word', 'A paragraph', 'A question'], answer: 'A' },
        { q: 'Which is a capital letter?', options: ['A', 'a', '1', '?'], answer: 'A' }
    ];
    for (let i = 0; i < 20; i++) {
        const src = engPool[i % engPool.length];
        qs.push({ id: data.nextId++, subject: subjects[0].name, q: src.q, options: [...src.options], answer: src.answer });
    }
    
    const mathPool = [
        { q: '2+2=?', options: ['3', '4', '5', '6'], answer: 'B' },
        { q: '3x=9, x=?', options: ['2', '3', '4', '5'], answer: 'B' },
        { q: 'What is 10% of 200?', options: ['10', '20', '30', '40'], answer: 'B' },
        { q: '√16=?', options: ['2', '4', '6', '8'], answer: 'B' },
        { q: 'Area of rectangle 5x4?', options: ['10', '20', '24', '30'], answer: 'B' },
        { q: 'Perimeter of square side 3?', options: ['9', '12', '15', '18'], answer: 'B' },
        { q: 'What is 3/4 as decimal?', options: ['0.25', '0.5', '0.75', '1'], answer: 'C' },
        { q: 'What is 50% of 100?', options: ['25', '40', '50', '75'], answer: 'C' },
        { q: '2^3=?', options: ['4', '6', '8', '10'], answer: 'C' },
        { q: 'What is the next prime after 7?', options: ['9', '10', '11', '13'], answer: 'C' }
    ];
    for (let i = 0; i < 20; i++) {
        const src = mathPool[i % mathPool.length];
        qs.push({ id: data.nextId++, subject: subjects[1].name, q: src.q, options: [...src.options], answer: src.answer });
    }
    
    const gsPool = [
        { q: 'What is photosynthesis?', options: ['Process of making food in plants', 'Process of breathing', 'Process of eating', 'Process of sleeping'], answer: 'A' },
        { q: 'What is the chemical symbol for water?', options: ['H2O', 'CO2', 'NaCl', 'HCl'], answer: 'A' },
        { q: 'What is the capital of Nigeria?', options: ['Lagos', 'Abuja', 'Kano', 'Port Harcourt'], answer: 'B' },
        { q: 'What is democracy?', options: ['Government of the people', 'Government by one person', 'Government by military', 'Government by kings'], answer: 'A' },
        { q: 'What is the full meaning of NAFDAC?', options: ['National Agency for Food and Drug Administration and Control', 'National Association for Food and Drugs', 'Nigerian Food and Drug Agency', 'National Food and Drug Control'], answer: 'A' },
        { q: 'What is the full meaning of INEC?', options: ['Independent National Electoral Commission', 'International National Election Committee', 'Independent Nigerian Electoral Council', 'Internal National Electoral Commission'], answer: 'A' },
        { q: 'What is the full meaning of EFCC?', options: ['Economic and Financial Crimes Commission', 'Economic and Financial Control Commission', 'Environmental and Financial Crimes Commission', 'Economic and Fiscal Crimes Commission'], answer: 'A' },
        { q: 'What is the currency of Nigeria?', options: ['Naira', 'Dollar', 'Cedi', 'Rand'], answer: 'A' },
        { q: 'How many geopolitical zones in Nigeria?', options: ['4', '5', '6', '7'], answer: 'C' },
        { q: 'Which river is the longest in Nigeria?', options: ['Niger', 'Benue', 'Cross River', 'Zambezi'], answer: 'A' }
    ];
    for (let i = 0; i < 20; i++) {
        const src = gsPool[i % gsPool.length];
        qs.push({ id: data.nextId++, subject: subjects[2].name, q: src.q, options: [...src.options], answer: src.answer });
    }
    return qs;
}

// ============ API ROUTES ============

// Upload logo
app.post('/api/upload-logo', upload.single('logo'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }
    const logoUrl = `/uploads/${req.file.filename}`;
    data.settings.logo = logoUrl;
    saveData();
    res.json({ success: true, logoUrl: logoUrl });
});

// Remove logo
app.post('/api/remove-logo', (req, res) => {
    data.settings.logo = null;
    saveData();
    res.json({ success: true });
});

// Get all data
app.get('/api/data', (req, res) => {
    res.json({
        subjects: data.subjects,
        questions: data.questions,
        results: data.results,
        students: data.students,
        completedExams: data.completedExams,
        settings: data.settings,
        subjectTimes: data.subjectTimes,
        activeExams: data.activeExams
    });
});

// Get settings
app.get('/api/settings', (req, res) => {
    res.json({
        settings: data.settings,
        subjectTimes: data.subjectTimes
    });
});

// Save settings
app.post('/api/settings', (req, res) => {
    const { schoolName, schoolMotto, theme, defaultTime, subjectTimes, logo } = req.body;
    if (!data.settings) {
        data.settings = {
            schoolName: 'ICONVILLE MODEL SCHOOL',
            schoolMotto: 'uptrust for excellence',
            theme: 'default',
            defaultTime: 90,
            logo: null
        };
    }
    if (schoolName) data.settings.schoolName = schoolName;
    if (schoolMotto) data.settings.schoolMotto = schoolMotto;
    if (theme) data.settings.theme = theme;
    if (defaultTime) data.settings.defaultTime = parseInt(defaultTime);
    if (logo !== undefined) data.settings.logo = logo;
    if (subjectTimes) {
        data.subjectTimes = subjectTimes;
    }
    saveData();
    res.json({ success: true, settings: data.settings, subjectTimes: data.subjectTimes });
});

// Save active exam (for resume)
app.post('/api/save-exam', (req, res) => {
    const { regId, examData } = req.body;
    if (!regId || !examData) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    const completed = data.completedExams[regId] || [];
    if (completed.includes(examData.subject)) {
        delete data.activeExams[regId];
        saveData();
        return res.json({ success: true, message: 'Exam already completed' });
    }
    data.activeExams[regId] = {
        ...examData,
        lastSaved: new Date().toISOString()
    };
    saveData();
    res.json({ success: true, message: 'Exam saved successfully' });
});

// Get active exam for resume
app.get('/api/resume-exam/:regId', (req, res) => {
    const regId = req.params.regId;
    const activeExam = data.activeExams[regId] || null;
    if (activeExam) {
        const completed = data.completedExams[regId] || [];
        if (completed.includes(activeExam.subject)) {
            delete data.activeExams[regId];
            saveData();
            return res.json({ active: false, message: 'Exam already completed' });
        }
        const questionIds = activeExam.questions.map(q => q.id);
        const existingQuestions = data.questions.filter(q => questionIds.includes(q.id));
        if (existingQuestions.length !== activeExam.questions.length) {
            delete data.activeExams[regId];
            saveData();
            return res.json({ active: false, message: 'Questions have been modified, please start a new exam' });
        }
        activeExam.questions = activeExam.questions.map(q => {
            const updated = data.questions.find(dq => dq.id === q.id);
            return updated || q;
        });
        saveData();
        res.json({ active: true, exam: activeExam });
    } else {
        res.json({ active: false });
    }
});

// Clear active exam
app.delete('/api/clear-exam/:regId', (req, res) => {
    const regId = req.params.regId;
    delete data.activeExams[regId];
    saveData();
    res.json({ success: true });
});

// Get subject time
app.get('/api/subject-time/:subject', (req, res) => {
    const subject = decodeURIComponent(req.params.subject);
    const time = data.subjectTimes[subject] || data.settings.defaultTime || 90;
    res.json({ subject, time });
});

// Get subjects
app.get('/api/subjects', (req, res) => {
    res.json(data.subjects);
});

// Get questions by subject
app.get('/api/questions/:subject', (req, res) => {
    const subject = decodeURIComponent(req.params.subject);
    const questions = data.questions.filter(q => q.subject === subject);
    res.json(questions);
});

// Get all questions
app.get('/api/questions', (req, res) => {
    res.json(data.questions);
});

// Add question
app.post('/api/questions', (req, res) => {
    const { subject, q, options, answer } = req.body;
    if (!subject || !q || !options || !answer) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    const question = { id: data.nextId++, subject, q, options, answer };
    data.questions.push(question);
    saveData();
    res.json({ success: true, question });
});

// Update question
app.put('/api/questions/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const { subject, q, options, answer } = req.body;
    const index = data.questions.findIndex(qs => qs.id === id);
    if (index === -1) {
        return res.status(404).json({ error: 'Question not found' });
    }
    data.questions[index] = { id, subject, q, options, answer };
    saveData();
    res.json({ success: true, question: data.questions[index] });
});

// Delete question
app.delete('/api/questions/:id', (req, res) => {
    const id = parseInt(req.params.id);
    data.questions = data.questions.filter(q => q.id !== id);
    saveData();
    res.json({ success: true });
});

// Bulk delete questions by subject
app.delete('/api/questions/subject/:subject', (req, res) => {
    const subject = decodeURIComponent(req.params.subject);
    const count = data.questions.filter(q => q.subject === subject).length;
    data.questions = data.questions.filter(q => q.subject !== subject);
    saveData();
    res.json({ success: true, deleted: count });
});

// Add subject
app.post('/api/subjects', (req, res) => {
    const { name } = req.body;
    if (!name) {
        return res.status(400).json({ error: 'Subject name required' });
    }
    if (data.subjects.find(s => s.name.toLowerCase() === name.toLowerCase())) {
        return res.status(400).json({ error: 'Subject already exists' });
    }
    const subject = { id: data.nextId++, name };
    data.subjects.push(subject);
    saveData();
    res.json({ success: true, subject });
});

// Delete subject
app.delete('/api/subjects/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const subject = data.subjects.find(s => s.id === id);
    if (!subject) {
        return res.status(404).json({ error: 'Subject not found' });
    }
    data.questions = data.questions.filter(q => q.subject !== subject.name);
    data.subjects = data.subjects.filter(s => s.id !== id);
    delete data.subjectTimes[subject.name];
    saveData();
    res.json({ success: true });
});

// Student login
app.post('/api/login', (req, res) => {
    const { name, regId } = req.body;
    if (!name || !regId) {
        return res.status(400).json({ error: 'Name and registration ID required' });
    }
    let student = data.students.find(s => s.regId === regId);
    if (!student) {
        student = { name, regId };
        data.students.push(student);
        saveData();
    } else {
        student.name = name;
        saveData();
    }
    const completed = data.completedExams[regId] || [];
    const activeExam = data.activeExams[regId] || null;
    res.json({ 
        success: true, 
        student: { name: student.name, regId: student.regId },
        completedExams: completed,
        settings: data.settings,
        subjectTimes: data.subjectTimes,
        activeExam: activeExam
    });
});

// Submit exam result
app.post('/api/results', (req, res) => {
    const { regId, name, subject, score, total, answers } = req.body;
    if (!regId || !subject || score === undefined) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const result = {
        regId,
        name: name || 'Unknown',
        subject,
        score,
        total: total || 0,
        date: new Date().toISOString(),
        answers: answers || {}
    };
    
    data.results.push(result);
    
    if (!data.completedExams[regId]) {
        data.completedExams[regId] = [];
    }
    if (!data.completedExams[regId].includes(subject)) {
        data.completedExams[regId].push(subject);
    }
    
    delete data.activeExams[regId];
    
    saveData();
    res.json({ success: true, result });
});

// Get results for a student
app.get('/api/results/:regId', (req, res) => {
    const regId = req.params.regId;
    const results = data.results.filter(r => r.regId === regId);
    res.json(results);
});

// Get all results
app.get('/api/results', (req, res) => {
    res.json(data.results);
});

// Get completed exams
app.get('/api/completed/:regId', (req, res) => {
    const regId = req.params.regId;
    const completed = data.completedExams[regId] || [];
    res.json(completed);
});

// Reset to default questions
app.post('/api/reset', (req, res) => {
    const { password } = req.body;
    if (password !== 'admin123') {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    data.subjects = [
        { id: 1, name: 'English Language' },
        { id: 2, name: 'Mathematics' },
        { id: 3, name: 'General Studies' }
    ];
    data.questions = generateDefaultQuestions(data.subjects);
    data.nextId = data.questions.length + 1;
    data.subjectTimes = {};
    saveData();
    res.json({ success: true });
});

// Upload questions
app.post('/api/upload', (req, res) => {
    const { password, questions } = req.body;
    if (password !== 'admin123') {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    if (!Array.isArray(questions) || questions.length === 0) {
        return res.status(400).json({ error: 'Invalid questions array' });
    }
    for (const q of questions) {
        if (!q.subject || !q.q || !Array.isArray(q.options) || q.options.length !== 4 || !q.answer) {
            return res.status(400).json({ error: 'Invalid question format' });
        }
    }
    data.questions = questions.map(q => ({ ...q, id: data.nextId++ }));
    saveData();
    res.json({ success: true, count: data.questions.length });
});

// Clear all results
app.delete('/api/results', (req, res) => {
    const { password } = req.body;
    if (password !== 'admin123') {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    data.results = [];
    data.completedExams = {};
    saveData();
    res.json({ success: true });
});

// Delete a specific result
app.delete('/api/results/:regId/:date', (req, res) => {
    const { regId, date } = req.params;
    const decodedDate = decodeURIComponent(date);
    data.results = data.results.filter(r => !(r.regId === regId && r.date === decodedDate));
    saveData();
    res.json({ success: true });
});

// Get statistics
app.get('/api/stats', (req, res) => {
    const totalExams = data.results.length;
    const uniqueStudents = new Set(data.results.map(r => r.regId)).size;
    const subjectStats = {};
    data.subjects.forEach(s => {
        const count = data.questions.filter(q => q.subject === s.name).length;
        const examCount = data.results.filter(r => r.subject === s.name).length;
        subjectStats[s.name] = { questions: count, exams: examCount };
    });
    res.json({
        totalExams,
        uniqueStudents,
        totalQuestions: data.questions.length,
        totalSubjects: data.subjects.length,
        subjectStats,
        settings: data.settings,
        subjectTimes: data.subjectTimes
    });
});

// ============ SERVE CLIENT ============
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ============ START SERVER ============
loadData();

app.listen(PORT, '0.0.0.0', () => {
    console.log('\n' + '='.repeat(60));
    console.log('🏫 ICONVILLE CBT PLATFORM');
    console.log('='.repeat(60));
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📡 Access from other devices: http://YOUR_IP:${PORT}`);
    console.log(`🔑 Admin password: admin123`);
    console.log(`📁 Data file: ${DATA_FILE}`);
    console.log('='.repeat(60));
    console.log(`📊 Subjects: ${data.subjects.length}`);
    console.log(`📝 Questions: ${data.questions.length}`);
    console.log(`📋 Results: ${data.results.length}`);
    console.log(`👥 Students: ${data.students.length}`);
    console.log(`⏰ Default Time: ${data.settings.defaultTime || 90} minutes`);
    console.log(`🖼️ Logo: ${data.settings.logo || 'Default icon'}`);
    if (Object.keys(data.subjectTimes).length > 0) {
        console.log('📌 Subject Times:');
        for (const [subject, time] of Object.entries(data.subjectTimes)) {
            console.log(`   - ${subject}: ${time} minutes`);
        }
    }
    if (Object.keys(data.activeExams).length > 0) {
        console.log('📌 Active Exams:');
        for (const [regId, exam] of Object.entries(data.activeExams)) {
            console.log(`   - ${regId}: ${exam.subject} (${Object.keys(exam.answers || {}).length}/${exam.questions?.length || 0} answered)`);
        }
    }
    console.log('='.repeat(60) + '\n');
});