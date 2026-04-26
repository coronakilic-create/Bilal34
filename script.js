// DOM Elements
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const cameraBtn = document.getElementById('cameraBtn');
const fileBtn = document.getElementById('fileBtn');
const cameraInput = document.getElementById('cameraInput');
const fileInput = document.getElementById('fileInput');
const messagesContainer = document.getElementById('messages');
const filePreview = document.getElementById('filePreview');
const menuToggle = document.querySelector('.menu-toggle');
const sidebar = document.querySelector('.sidebar');
const menuItems = document.querySelectorAll('.menu-item');
const chatContainer = document.getElementById('chatContainer');

let selectedFiles = [];
let currentFeature = 'chat';

// Event Listeners
sendBtn.addEventListener('click', sendMessage);
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

cameraBtn.addEventListener('click', () => cameraInput.click());
fileBtn.addEventListener('click', () => fileInput.click());
cameraInput.addEventListener('change', handleFileSelect);
fileInput.addEventListener('change', handleFileSelect);
menuToggle.addEventListener('click', toggleSidebar);

menuItems.forEach(item => {
    item.addEventListener('click', () => {
        menuItems.forEach(m => m.classList.remove('active'));
        item.classList.add('active');
        currentFeature = item.getAttribute('data-feature');
        updateChatMode();
    });
});

// Auto resize textarea
userInput.addEventListener('input', () => {
    userInput.style.height = 'auto';
    userInput.style.height = Math.min(userInput.scrollHeight, 120) + 'px';
});

// File Handling
function handleFileSelect(e) {
    const files = Array.from(e.target.files);
    files.forEach(file => {
        const fileObj = {
            name: file.name,
            type: file.type,
            size: file.size,
            file: file
        };
        selectedFiles.push(fileObj);
        displayFilePreview(fileObj);
    });
    e.target.value = '';
}

function displayFilePreview(fileObj) {
    const fileItem = document.createElement('div');
    fileItem.className = 'file-item';
    
    const icon = fileObj.type.startsWith('image/') ? '🖼️' : '📄';
    const fileName = fileObj.name.length > 20 ? fileObj.name.substring(0, 17) + '...' : fileObj.name;
    
    fileItem.innerHTML = `
        ${icon} ${fileName}
        <button class="remove-btn" onclick="removeFile('${fileObj.name}')">✕</button>
    `;
    
    filePreview.appendChild(fileItem);
}

function removeFile(fileName) {
    selectedFiles = selectedFiles.filter(f => f.name !== fileName);
    filePreview.innerHTML = '';
    selectedFiles.forEach(displayFilePreview);
}

// Message Handling
function sendMessage() {
    const message = userInput.value.trim();
    
    if (!message && selectedFiles.length === 0) return;
    
    // Display user message
    if (message) {
        displayMessage(message, 'user');
    }
    
    if (selectedFiles.length > 0) {
        const fileInfo = selectedFiles.map(f => `📎 ${f.name} (${formatFileSize(f.size)})`).join('\n');
        displayMessage(`Dosyalar Eklendi:\n${fileInfo}`, 'user');
        selectedFiles = [];
        filePreview.innerHTML = '';
    }
    
    userInput.value = '';
    userInput.style.height = 'auto';
    
    // Simulate AI response
    showTyping();
    setTimeout(() => {
        hideTyping();
        generateAIResponse(message);
    }, 1000 + Math.random() * 1000);
}

function displayMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}`;
    
    const avatar = sender === 'user' ? '👤' : '🤖';
    
    messageDiv.innerHTML = `
        <div class="message-avatar">${avatar}</div>
        <div class="message-content">${escapeHtml(text)}</div>
    `;
    
    messagesContainer.appendChild(messageDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function showTyping() {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message assistant';
    messageDiv.id = 'typing-message';
    
    messageDiv.innerHTML = `
        <div class="message-avatar">🤖</div>
        <div class="message-content">
            <div class="typing-indicator">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        </div>
    `;
    
    messagesContainer.appendChild(messageDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function hideTyping() {
    const typingMessage = document.getElementById('typing-message');
    if (typingMessage) typingMessage.remove();
}

// AI Response Generator
function generateAIResponse(userMessage) {
    const responses = {
        chat: [
            `Merhaba! Çok güzel bir soru sordunuz. Size daha detaylı bilgi vermek için, lütfen sorununuzu açıklayabilir misiniz?`,
            `Bu konuda size yardımcı olmaktan mutluluk duyarım. ${userMessage.includes('?') ? 'Sorularınız çok önemli.' : 'Devam etmek için hazırım.'}`,
            `Harika bir düşünce! 💡 Bunu genişletmek ve daha iyi bir çözüm bulmak için beraber çalışabiliriz.`,
            `Anladım. Şu anda size en iyi şekilde yardımcı olmaya çalışıyorum. Başka bir şey merak ediyor musunuz?`
        ],
        image: [
            `🎨 Görsel üretme modu aktif! Sanal olarak şu şekilde bir görsel oluşturacağım: ${userMessage}`,
            `📸 Harika bir görsel fikri! Bunu modelimle işliyorum... (Demo modunda görseller simüle edilmektedir)`,
            `✨ Görsel yaratılıyor: "${userMessage}" konulu bir resim hazırlıyorum...`
        ],
        code: [
            `💻 Code modu aktif! ${userMessage} için kod yazabilirim:\n\n\`\`\`javascript\n// Örnek kod\nconsole.log('Merhaba Dünya!');\n\`\`\``,
            `🛠️ Yazılım geliştirme konusunda yardımcı olabilirim. ${userMessage} hakkında detaylı açıklama yapıyorum...`,
            `⚙️ Teknik soru: ${userMessage}\n\nBunun en iyi uygulamalarından bahsedebilirim.`
        ],
        analyze: [
            `📊 Analiz modunda: "${userMessage}" konusunu derinlemesine inceliyorum...`,
            `🔍 Verileriniz analiz ediliyor. Temel bulguları sizinle paylaşacağım...`,
            `📈 İstatistiksel analiz başladı: ${userMessage} konusu için rapor hazırlıyorum...`
        ]
    };
    
    const responseList = responses[currentFeature] || responses.chat;
    const response = responseList[Math.floor(Math.random() * responseList.length)];
    
    displayMessage(response, 'assistant');
}

// Utility Functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

function newChat() {
    messagesContainer.innerHTML = `
        <div class="welcome-message">
            <h2>👋 Yeni Sohbet Başladı</h2>
            <p>Size nasıl yardımcı olabilirim?</p>
            <div class="quick-actions">
                <button onclick="quickAction('Merhaba, nasılsın?')">👋 Selamla</button>
                <button onclick="quickAction('Bana bir şaka anlat')">😄 Şaka Yap</button>
                <button onclick="quickAction('Bugün hava nasıl olur?')">🌤️ Hava</button>
                <button onclick="quickAction('Yazılım geliştirme hakkında bilgi ver')">💻 Yazılım</button>
            </div>
        </div>
    `;
    selectedFiles = [];
    filePreview.innerHTML = '';
    chatContainer.scrollTop = 0;
}

function quickAction(text) {
    userInput.value = text;
    userInput.style.height = 'auto';
    userInput.style.height = userInput.scrollHeight + 'px';
    sendMessage();
}

function updateChatMode() {
    const modeEmojis = {
        chat: '💬',
        image: '🎨',
        code: '💻',
        analyze: '📊'
    };
    
    const placeholder = {
        chat: 'Sorunuzu yazın...',
        image: 'Oluşturmak istediğiniz görseli açıklayın...',
        code: 'Kod yardımı için sorunuzu yazın...',
        analyze: 'Analiz etmek istediğiniz konuyu yazın...'
    };
    
    userInput.placeholder = placeholder[currentFeature];
}

function toggleSidebar() {
    sidebar.classList.toggle('active');
}

// Close sidebar on message outside mobile
document.addEventListener('click', (e) => {
    if (window.innerWidth < 768 && !sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
        sidebar.classList.remove('active');
    }
});

// Initialize
updateChatMode();