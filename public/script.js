
const markdownParser = window.marked;
const htmlSanitizer = window.DOMPurify;

if (!markdownParser || !htmlSanitizer) {
  throw new Error('Fazil AI could not load its secure Markdown libraries. Please refresh the page.');
}

markdownParser.setOptions({ gfm: true, breaks: true });

const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");
const chatMessages = document.getElementById("chatMessages");
const clearChat = document.getElementById("clearChat");
const sendButton = document.getElementById("sendButton");
const STORAGE_KEY = "fazil-ai-chat-v1";

const welcomeMessage = `
Hey there! 👋 I'm Fazil AI.

I can tell you about **Mohamed Fazil's** education, technical skills, projects and development journey.

What would you like to know?
`;

function renderMarkdown(target, markdown) {
  target.innerHTML = htmlSanitizer.sanitize(markdownParser.parse(markdown || ""));
}

function addMessage(message, sender) {
  const messageDiv = document.createElement("div");
  messageDiv.className = `message ${sender}-message`;

  const content = document.createElement("div");
  content.className = "message-content";

  if (sender === "bot") {
    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.textContent = "F";
    messageDiv.appendChild(avatar);

    const name = document.createElement("span");
    name.className = "message-name";
    name.textContent = "FAZIL AI";
    content.appendChild(name);
  }

  const messageBody = document.createElement("div");
  messageBody.className = "markdown-content";
  renderMarkdown(messageBody, message);
  content.appendChild(messageBody);
  messageDiv.appendChild(content);
  chatMessages.appendChild(messageDiv);
  saveConversation();
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return messageDiv;
}

function showTyping() {
  const typing = document.createElement("div");
  typing.className = "message bot-message";
  typing.id = "typingIndicator";

  const avatar = document.createElement("div");
  avatar.className = "message-avatar";
  avatar.textContent = "F";

  const content = document.createElement("div");
  content.className = "message-content";

  const name = document.createElement("span");
  name.className = "message-name";
  name.textContent = "FAZIL AI";

  const paragraph = document.createElement("p");
  paragraph.className = "typing-text";
  paragraph.textContent = "Thinking…";

  content.append(name, paragraph);
  typing.append(avatar, content);
  chatMessages.appendChild(typing);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function sendMessage(rawMessage) {
  const message = rawMessage.trim();
  if (!message || sendButton.disabled) return;

  addMessage(message, "user");
  userInput.value = "";
  showTyping();
  sendButton.disabled = true;
  userInput.disabled = true;

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });

    let data;
    try {
      data = await response.json();
    } catch {
      throw new Error("The server returned an unreadable response.");
    }

    if (!response.ok || data.success !== true || typeof data.reply !== "string") {
      throw new Error(data.reply || "The request could not be completed.");
    }

    document.getElementById("typingIndicator")?.remove();
    addMessage(data.reply, "bot");
  } catch (error) {
    console.error("FAZIL AI CHAT ERROR:", error);
    document.getElementById("typingIndicator")?.remove();
    addMessage(error.message || "I couldn't connect just now. Please try again.", "bot");
  } finally {
    document.getElementById("typingIndicator")?.remove();
    sendButton.disabled = false;
    userInput.disabled = false;
    userInput.focus();
  }
}


function saveConversation() {
  try {
    const messages = [...chatMessages.querySelectorAll(".message:not(#typingIndicator)")].map((item) => ({
      sender: item.classList.contains("user-message") ? "user" : "bot",
      text: item.querySelector(".markdown-content")?.textContent || item.querySelector(".message-content p")?.textContent || ""
    }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-60)));
  } catch (error) {
    console.warn("Could not save this chat on this device:", error);
  }
}

function restoreConversation() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (Array.isArray(saved) && saved.length) {
      saved.slice(-60).forEach((item) => {
        if (item && typeof item.text === "string" && ["user", "bot"].includes(item.sender)) {
          addMessage(item.text, item.sender);
        }
      });
      return;
    }
  } catch (error) {
    console.warn("Could not restore the previous chat:", error);
  }
  addMessage(welcomeMessage, "bot");
}

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage(userInput.value);
});

document.querySelectorAll(".suggestion").forEach((button) => {
  button.addEventListener("click", () => sendMessage(button.textContent));
});

clearChat.addEventListener("click", () => {
  chatMessages.innerHTML = "";
  try { localStorage.removeItem(STORAGE_KEY); } catch (error) { console.warn("Could not clear saved chat:", error); }
  addMessage(welcomeMessage, "bot");
  userInput.focus();
});

userInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    chatForm.requestSubmit();
  }
});

restoreConversation();
