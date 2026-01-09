// Student Prep Zone - AI Interview Assistant
document.addEventListener('DOMContentLoaded', function() {
    // Protect the page
    if (!protectPage()) return;
    
    // Initialize AI assistants
    initializeAIAssistants();
    
    // Load recent sessions
    loadRecentSessions();
});

// Authentication and common functions
function protectPage() {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.type !== 'student') {
        window.location.href = 'index.html';
        return false;
    }
    return true;
}

function getCurrentUser() {
    const userStr = sessionStorage.getItem('currentUser');
    return userStr ? JSON.parse(userStr) : null;
}

function logout() {
    sessionStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

function goBack() {
    window.location.href = 'student-dashboard.html';
}

// AI Interview Question Banks
const interviewQuestions = {
    general: [
        "Tell me about yourself.",
        "What are your greatest strengths?",
        "What is your biggest weakness?",
        "Why do you want this job?",
        "Where do you see yourself in 5 years?",
        "Why are you leaving your current job?",
        "What motivates you?",
        "Describe a challenging situation you faced and how you handled it.",
        "What makes you unique?",
        "Do you have any questions for us?"
    ],
    technical: [
        "Explain the difference between a stack and a queue.",
        "What is object-oriented programming?",
        "How do you handle version control in your projects?",
        "What is the time complexity of this algorithm?",
        "Explain REST API principles.",
        "What is the difference between SQL and NoSQL databases?",
        "How do you ensure code quality?",
        "What testing methodologies are you familiar with?",
        "Explain the software development lifecycle.",
        "How do you stay updated with new technologies?"
    ],
    behavioral: [
        "Describe a time when you had to work with a difficult team member.",
        "Tell me about a project you're most proud of.",
        "How do you handle pressure and deadlines?",
        "Describe a time when you made a mistake. How did you handle it?",
        "Tell me about a time you showed leadership.",
        "How do you handle constructive criticism?",
        "Describe a situation where you had to learn something new quickly.",
        "Tell me about a time you disagreed with your manager.",
        "How do you prioritize your tasks?",
        "Describe a time when you went above and beyond."
    ]
};

// AI Response Templates
const aiResponses = {
    feedback: {
        good: [
            "Excellent answer! You provided specific examples and showed clear problem-solving skills.",
            "Great response! Your answer demonstrates strong communication and leadership abilities.",
            "Well done! You structured your answer clearly and highlighted relevant experience.",
            "Impressive! You showed self-awareness and provided concrete examples.",
            "Outstanding! Your answer demonstrates both technical knowledge and soft skills."
        ],
        average: [
            "Good start! Try to be more specific with examples to make your answer stronger.",
            "Nice answer! Consider adding more details about the impact of your actions.",
            "You're on the right track! Try to structure your response using the STAR method.",
            "Decent response! Adding quantifiable results would make it more compelling.",
            "Good effort! Try to connect your answer more directly to the job requirements."
        ],
        needs_improvement: [
            "Your answer needs more structure. Try using the STAR method (Situation, Task, Action, Result).",
            "Consider providing specific examples to support your points.",
            "Try to be more concise while still covering the key points.",
            "Think about how your answer relates to the job you're applying for.",
            "Your response could benefit from more specific details and measurable outcomes."
        ]
    },
    followUp: [
        "Can you provide a specific example from your experience?",
        "How did you measure the success of this approach?",
        "What would you do differently next time?",
        "How does this experience relate to the role you're applying for?",
        "What did you learn from this situation?"
    ]
};

// Global variables
let currentChatSession = null;
let voiceRecognition = null;
let voiceSynthesis = window.speechSynthesis;
let isListening = false;
let currentQuestionIndex = 0;
let currentQuestionType = 'general';
let sessionData = {
    chatSessions: [],
    voiceSessions: []
};

// Initialize AI Assistants
function initializeAIAssistants() {
    // Load session data from localStorage
    const savedSessions = localStorage.getItem('prep_sessions');
    if (savedSessions) {
        sessionData = JSON.parse(savedSessions);
    }
    
    // Initialize speech recognition if available
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        voiceRecognition = new SpeechRecognition();
        voiceRecognition.continuous = false;
        voiceRecognition.interimResults = false;
        voiceRecognition.lang = 'en-US';
        
        voiceRecognition.onresult = handleVoiceResult;
        voiceRecognition.onerror = handleVoiceError;
        voiceRecognition.onend = handleVoiceEnd;
    } else {
        console.warn('Speech recognition not supported in this browser');
    }
}

// Chatbot Functions
function openChatbot() {
    const modal = document.getElementById('chatbot-modal');
    modal.style.display = 'block';
    
    // Initialize new chat session
    currentChatSession = {
        id: Date.now().toString(),
        type: 'chat',
        startTime: new Date().toISOString(),
        messages: [],
        questionsAsked: 0,
        score: 0
    };
    
    // Clear previous messages except the initial one
    const chatMessages = document.getElementById('chat-messages');
    const initialMessage = chatMessages.querySelector('.ai-message');
    chatMessages.innerHTML = '';
    chatMessages.appendChild(initialMessage);
    
    // Focus on input
    document.getElementById('chat-input').focus();
}

function closeChatbot() {
    const modal = document.getElementById('chatbot-modal');
    modal.style.display = 'none';
    
    // Save session if there were interactions
    if (currentChatSession && currentChatSession.messages.length > 0) {
        currentChatSession.endTime = new Date().toISOString();
        sessionData.chatSessions.push(currentChatSession);
        saveSessionData();
        loadRecentSessions();
    }
    
    currentChatSession = null;
}

function handleChatKeyPress(event) {
    if (event.key === 'Enter') {
        sendChatMessage();
    }
}

function sendChatMessage() {
    const input = document.getElementById('chat-input');
    const message = input.value.trim();
    
    if (!message) return;
    
    // Add user message
    addChatMessage(message, 'user');
    input.value = '';
    
    // Record message in session
    if (currentChatSession) {
        currentChatSession.messages.push({
            role: 'user',
            content: message,
            timestamp: new Date().toISOString()
        });
    }
    
    // Generate AI response
    setTimeout(() => {
        generateAIResponse(message);
    }, 1000);
}

function addChatMessage(message, sender) {
    const chatMessages = document.getElementById('chat-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    
    const avatar = sender === 'ai' ? '🤖' : '👤';
    
    messageDiv.innerHTML = `
        <div class="message-avatar">${avatar}</div>
        <div class="message-content">
            <p>${message}</p>
        </div>
    `;
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function generateAIResponse(userMessage) {
    let response = '';
    let isQuestion = false;
    
    // Determine response type based on user input and conversation context
    if (currentChatSession.messages.length <= 2) {
        // Ask about role type
        const roleKeywords = userMessage.toLowerCase();
        if (roleKeywords.includes('technical') || roleKeywords.includes('software') || roleKeywords.includes('developer')) {
            currentQuestionType = 'technical';
            response = "Great! I'll focus on technical interview questions. Let's start with a fundamental concept: ";
        } else if (roleKeywords.includes('management') || roleKeywords.includes('leadership')) {
            currentQuestionType = 'behavioral';
            response = "Excellent! I'll ask behavioral questions to help you prepare for leadership roles. Here's your first question: ";
        } else {
            response = "Perfect! Let's start with some general interview questions. Here's your first question: ";
        }
        
        // Add a question
        const questions = interviewQuestions[currentQuestionType];
        response += questions[Math.floor(Math.random() * questions.length)];
        isQuestion = true;
    } else {
        // Provide feedback and ask next question
        const feedback = generateFeedback(userMessage);
        const nextQuestion = getNextQuestion();
        response = `${feedback}\n\nNext question: ${nextQuestion}`;
        isQuestion = true;
    }
    
    // Add AI response
    addChatMessage(response, 'ai');
    
    // Record AI message in session
    if (currentChatSession) {
        currentChatSession.messages.push({
            role: 'ai',
            content: response,
            timestamp: new Date().toISOString()
        });
        
        if (isQuestion) {
            currentChatSession.questionsAsked++;
        }
    }
}

function generateFeedback(userMessage) {
    // Simple feedback based on message length and keywords
    const messageLength = userMessage.length;
    const hasExample = userMessage.toLowerCase().includes('example') || 
                      userMessage.toLowerCase().includes('experience') ||
                      userMessage.toLowerCase().includes('project');
    const hasQuantifiableResult = /\d/.test(userMessage);
    
    let score = 0;
    if (messageLength > 100) score += 3;
    else if (messageLength > 50) score += 2;
    else score += 1;
    
    if (hasExample) score += 2;
    if (hasQuantifiableResult) score += 1;
    
    // Update session score
    if (currentChatSession) {
        currentChatSession.score += score;
    }
    
    if (score >= 5) {
        return getRandomResponse(aiResponses.feedback.good);
    } else if (score >= 3) {
        return getRandomResponse(aiResponses.feedback.average);
    } else {
        return getRandomResponse(aiResponses.feedback.needs_improvement);
    }
}

function getNextQuestion() {
    const questions = interviewQuestions[currentQuestionType];
    currentQuestionIndex = (currentQuestionIndex + 1) % questions.length;
    return questions[currentQuestionIndex];
}

function getRandomResponse(responses) {
    return responses[Math.floor(Math.random() * responses.length)];
}

// Voice Assistant Functions
function openVoiceAssistant() {
    const modal = document.getElementById('voice-assistant-modal');
    modal.style.display = 'block';
    
    // Check for speech synthesis support
    if (!voiceSynthesis) {
        alert('Voice synthesis is not supported in your browser. Please use a modern browser like Chrome or Firefox.');
        return;
    }
    
    // Initialize voice session
    currentVoiceSession = {
        id: Date.now().toString(),
        type: 'voice',
        startTime: new Date().toISOString(),
        transcript: [],
        questionsAsked: 0,
        score: 0
    };
    
    updateVoiceStatus('Ready to start your mock interview', 'Click the microphone to begin speaking');
}

function closeVoiceAssistant() {
    const modal = document.getElementById('voice-assistant-modal');
    modal.style.display = 'none';
    
    // Stop any ongoing voice recognition
    if (isListening && voiceRecognition) {
        voiceRecognition.stop();
        isListening = false;
    }
    
    // Save session if there were interactions
    if (currentVoiceSession && currentVoiceSession.transcript.length > 0) {
        currentVoiceSession.endTime = new Date().toISOString();
        sessionData.voiceSessions.push(currentVoiceSession);
        saveSessionData();
        loadRecentSessions();
    }
    
    currentVoiceSession = null;
}

function startVoiceInterview() {
    if (!voiceRecognition) {
        alert('Speech recognition is not supported in your browser. Please use Chrome or Firefox.');
        return;
    }
    
    const startBtn = document.getElementById('start-voice-btn');
    const stopBtn = document.getElementById('stop-voice-btn');
    
    startBtn.style.display = 'none';
    stopBtn.style.display = 'inline-block';
    
    updateVoiceStatus('Listening...', 'Speak your answer clearly');
    
    // Start speech recognition
    isListening = true;
    voiceRecognition.start();
}

function stopVoiceInterview() {
    const startBtn = document.getElementById('start-voice-btn');
    const stopBtn = document.getElementById('stop-voice-btn');
    
    startBtn.style.display = 'inline-block';
    stopBtn.style.display = 'none';
    
    updateVoiceStatus('Processing your response...', 'Please wait while I analyze your answer');
    
    // Stop speech recognition
    if (voiceRecognition && isListening) {
        voiceRecognition.stop();
        isListening = false;
    }
}

function updateVoiceStatus(title, instruction) {
    document.getElementById('voice-status-text').textContent = title;
    document.getElementById('voice-instruction').textContent = instruction;
}

function handleVoiceResult(event) {
    const transcript = event.results[0][0].transcript;
    
    // Add to transcript
    addToTranscript('You', transcript);
    
    // Record in session
    if (currentVoiceSession) {
        currentVoiceSession.transcript.push({
            speaker: 'user',
            text: transcript,
            timestamp: new Date().toISOString()
        });
    }
    
    // Generate AI response
    setTimeout(() => {
        generateVoiceResponse(transcript);
    }, 1500);
    
    updateVoiceStatus('Processing complete', 'Your response has been recorded and analyzed');
}

function handleVoiceError(event) {
    console.error('Speech recognition error:', event.error);
    updateVoiceStatus('Error occurred', 'Please try again');
    
    const startBtn = document.getElementById('start-voice-btn');
    const stopBtn = document.getElementById('stop-voice-btn');
    
    startBtn.style.display = 'inline-block';
    stopBtn.style.display = 'none';
    isListening = false;
}

function handleVoiceEnd() {
    isListening = false;
}

function addToTranscript(speaker, text) {
    const transcriptContent = document.getElementById('transcript-content');
    const transcriptLine = document.createElement('p');
    transcriptLine.className = `transcript-line ${speaker.toLowerCase()}`;
    transcriptLine.innerHTML = `<strong>${speaker}:</strong> ${text}`;
    transcriptContent.appendChild(transcriptLine);
    transcriptContent.scrollTop = transcriptContent.scrollHeight;
}

function generateVoiceResponse(userTranscript) {
    // Generate feedback similar to chat
    const feedback = generateFeedback(userTranscript);
    const nextQuestion = getNextQuestion();
    
    const response = `${feedback} Here's your next question: ${nextQuestion}`;
    
    // Add to transcript
    addToTranscript('AI Coach', response);
    
    // Record in session
    if (currentVoiceSession) {
        currentVoiceSession.transcript.push({
            speaker: 'ai',
            text: response,
            timestamp: new Date().toISOString()
        });
        currentVoiceSession.questionsAsked++;
    }
    
    // Speak the response
    speakText(response);
    
    // Show feedback
    showVoiceFeedback(feedback);
    
    // Reset for next question
    setTimeout(() => {
        updateVoiceStatus('Ready for next question', 'Click the microphone when ready to answer');
        
        const startBtn = document.getElementById('start-voice-btn');
        const stopBtn = document.getElementById('stop-voice-btn');
        
        startBtn.style.display = 'inline-block';
        stopBtn.style.display = 'none';
    }, 3000);
}

function speakText(text) {
    if (voiceSynthesis && voiceSynthesis.getVoices().length > 0) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.8;
        utterance.pitch = 1;
        utterance.volume = 0.8;
        
        // Try to use a professional voice
        const voices = voiceSynthesis.getVoices();
        const preferredVoice = voices.find(voice => 
            voice.name.includes('Karen') || 
            voice.name.includes('Daniel') ||
            voice.name.includes('Samantha')
        );
        
        if (preferredVoice) {
            utterance.voice = preferredVoice;
        }
        
        voiceSynthesis.speak(utterance);
    }
}

function showVoiceFeedback(feedback) {
    const feedbackDiv = document.getElementById('voice-feedback');
    const feedbackContent = document.getElementById('feedback-content');
    
    feedbackContent.innerHTML = `<p>${feedback}</p>`;
    feedbackDiv.style.display = 'block';
}

// Session Management
function saveSessionData() {
    localStorage.setItem('prep_sessions', JSON.stringify(sessionData));
}

function loadRecentSessions() {
    const sessionsList = document.getElementById('sessions-list');
    sessionsList.innerHTML = '';
    
    // Combine and sort all sessions
    const allSessions = [
        ...sessionData.chatSessions.map(s => ({...s, displayType: 'Chat'})),
        ...sessionData.voiceSessions.map(s => ({...s, displayType: 'Voice'}))
    ].sort((a, b) => new Date(b.startTime) - new Date(a.startTime)).slice(0, 5);
    
    if (allSessions.length === 0) {
        sessionsList.innerHTML = `
            <div class="session-item">
                <div class="session-icon">📝</div>
                <div class="session-info">
                    <h4>No practice sessions yet</h4>
                    <p>Start your first AI interview session above!</p>
                </div>
            </div>
        `;
        return;
    }
    
    allSessions.forEach(session => {
        const sessionDiv = document.createElement('div');
        sessionDiv.className = 'session-item';
        
        const icon = session.displayType === 'Chat' ? '💬' : '🎤';
        const questionsText = session.questionsAsked || 0;
        const score = Math.round((session.score / Math.max(session.questionsAsked, 1)) * 20); // Convert to percentage
        const timeAgo = getTimeAgo(session.startTime);
        
        sessionDiv.innerHTML = `
            <div class="session-icon">${icon}</div>
            <div class="session-info">
                <h4>${session.displayType} Interview Practice</h4>
                <p>${questionsText} questions completed</p>
                <small>${timeAgo}</small>
            </div>
            <div class="session-score">Score: ${score}%</div>
        `;
        
        sessionsList.appendChild(sessionDiv);
    });
}

function getTimeAgo(timestamp) {
    const now = new Date();
    const sessionTime = new Date(timestamp);
    const diffMs = now - sessionTime;
    const diffMinutes = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffMinutes < 60) {
        return `${diffMinutes} minutes ago`;
    } else if (diffHours < 24) {
        return `${diffHours} hours ago`;
    } else {
        return `${diffDays} days ago`;
    }
}

// Initialize voices when they load
if (voiceSynthesis) {
    voiceSynthesis.onvoiceschanged = function() {
        console.log('Voices loaded:', voiceSynthesis.getVoices().length);
    };
}

// Close modals when clicking outside
window.onclick = function(event) {
    const chatModal = document.getElementById('chatbot-modal');
    const voiceModal = document.getElementById('voice-assistant-modal');
    
    if (event.target === chatModal) {
        closeChatbot();
    } else if (event.target === voiceModal) {
        closeVoiceAssistant();
    }
}