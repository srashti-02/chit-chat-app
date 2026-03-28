const socket = io();

const ClientsTotal = document.getElementById('client-total');
const messageContainer = document.getElementById('message-container');
const nameInput = document.getElementById('name-input');
const messageForm = document.getElementById('message-form');
const messageInput = document.getElementById('message-input');
const messageTone = new Audio('iphone_text_message.mp3');

messageForm.addEventListener('submit', (e) => {
    e.preventDefault();
    sendMessage();
});

socket.on("connect", () => {
    console.log("Connected ✅");
});

socket.on('clients-total', (data) => {
    ClientsTotal.innerText = `Total clients: ${data}`;
});

function sendMessage() {
    if (messageInput.value === '') return;

    const data = {
        name: nameInput.value,
        message: messageInput.value,
        dateTime: new Date()
    };

    socket.emit('message', data);
    messageInput.value = "";
}

socket.on('chat-message', (data) => {
    messageTone.play();
    addMessage(data.name === nameInput.value, data);
});

function addMessage(isOwnmsg, data) {
    clearFeedbackmsg();

    const element = `
    <li class="${isOwnmsg ? "message-right" : "message-left"}">
        <p class="message">${data.message}
            <span>${data.name} ⚫ ${moment(data.dateTime).fromNow()}</span>
        </p>
    </li>`;

    messageContainer.innerHTML += element;
    scrolltoBottom();
}

function scrolltoBottom() {
    messageContainer.scrollTo(0, messageContainer.scrollHeight);
}

messageInput.addEventListener('focus', () => {
    socket.emit('feedback', {
        feedback: `✍🏻 ${nameInput.value} is typing...`
    });
});

messageInput.addEventListener('keypress', () => {
    socket.emit('feedback', {
        feedback: `✍🏻 ${nameInput.value} is typing...`
    });
});

messageInput.addEventListener('blur', () => {
    socket.emit('feedback', { feedback: '' });
});

socket.on('feedback', (data) => {
    clearFeedbackmsg();

    const element = `
    <li class="message-feedback">
        <p class="feedback">${data.feedback}</p>
    </li>`;

    messageContainer.innerHTML += element;
});

function clearFeedbackmsg() {
    document.querySelectorAll('.message-feedback').forEach(el => el.remove());
}