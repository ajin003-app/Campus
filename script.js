const BIN_ID = '69f3548036566621a80cbddb';
const API_KEY = '$2a$10$2EeOa6pDto7OXInjLSVXAe7u9BGm07cToCVihlu3GXS2Fs91USqxa';
const API_URL = `https://api.jsonbin.io/v3/b/${BIN_ID}`;

// API එකෙන් දත්ත ලබා ගැනීම
async function fetchData() {
    const res = await fetch(`${API_URL}/latest`, {
        headers: { 'X-Master-Key': API_KEY }
    });
    const data = await res.json();
    return data.record;
}

// API එකට දත්ත යැවීම
async function updateData(newData) {
    await fetch(API_URL, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'X-Master-Key': API_KEY
        },
        body: JSON.stringify(newData)
    });
}

// --- REGISTER (Mail ඉවත් කර ඇත) ---
async function registerUser() {
    const name = document.getElementById('reg-name').value;
    const pw = document.getElementById('reg-pw').value;
    
    if (!name || !pw) return alert("Please fill all fields");

    const data = await fetchData();
    // නම දැනටමත් තිබේදැයි පරීක්ෂා කිරීම
    if (data.users.find(u => u.name === name)) {
        return alert("User already exists!");
    }

    data.users.push({ name, pw }); // email නැතිව සේව් කිරීම
    await updateData(data);
    alert("Registration Successful!");
    window.location.href = 'Login.html';
}

// --- LOGIN ---
async function loginUser() {
    const name = document.getElementById('log-name').value;
    const pw = document.getElementById('log-pw').value;
    const data = await fetchData();

    const user = data.users.find(u => u.name === name && u.pw === pw);

    if (user) {
        sessionStorage.setItem('sessionUser', user.name); // Browser එක වැසූ විට දත්ත මැකී යයි[cite: 4]
        window.location.href = 'New.html';
    } else {
        alert("Invalid Username or Password!");
    }
}

// --- CHAT LOGIC ---
async function sendMessage() {
    const text = document.getElementById('msg-input').value;
    const user = sessionStorage.getItem('sessionUser');
    if (!text) return;

    const data = await fetchData();
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    data.messages.push({ user, text, time });
    await updateData(data);
    document.getElementById('msg-input').value = "";
    loadContent();
}

async function loadContent() {
    const container = document.getElementById('notes-list');
    if (!container) return;
    
    const data = await fetchData();
    const currentUser = sessionStorage.getItem('sessionUser');
    const gfName = "Matta ❤️"; // පෙන්වන නම

    container.innerHTML = data.messages.map((msg, index) => {
        const isMe = msg.user === currentUser;
        const displayName = isMe ? "Me" : gfName;

        return `
            <div class="p-3 rounded-lg max-w-[85%] shadow-sm border ${isMe ? 'bg-blue-100 self-end ml-auto' : 'bg-white self-start'}">
                <div class="flex justify-between items-center gap-4">
                    <span class="text-[10px] font-bold ${isMe ? 'text-blue-600' : 'text-pink-500'}">${displayName}</span>
                    ${isMe ? `<button onclick="deleteMsg(${index})" class="text-red-500 text-[9px]">Delete</button>` : ''}
                </div>
                <p class="text-sm mt-1">${msg.text}</p>
                <p class="text-[8px] text-gray-400 text-right mt-1">${msg.time}</p>
            </div>
        `;
    }).join('');
    container.scrollTop = container.scrollHeight;
}

// පණිවිඩය එවූ පුද්ගලයාට පමණක් මැකීමට ඉඩ ලබා දීම[cite: 4]
async function deleteMsg(index) {
    if (!confirm("Delete this message?")) return;
    const data = await fetchData();
    data.messages.splice(index, 1);
    await updateData(data);
    loadContent();
}

function logout() {
    sessionStorage.clear();
    window.location.href = 'Login.html';
}