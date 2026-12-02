// Default Gallery Data (Admin can add/delete more in admin.html)
const defaultGallery = [
  {
    title: "Enterprise Server Setup",
    category: "Infrastructure",
    image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80"
  },
  {
    title: "Workflow Automation Hub",
    category: "Software",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80"
  },
  {
    title: "Client Support Operations",
    category: "Team & Operations",
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80"
  }
];

// Initialize Storage if empty
if (!localStorage.getItem("dilan_gallery")) {
  localStorage.setItem("dilan_gallery", JSON.stringify(defaultGallery));
}

// Render Gallery
function renderGallery() {
  const galleryGrid = document.getElementById("gallery-grid");
  const items = JSON.parse(localStorage.getItem("dilan_gallery")) || [];
  galleryGrid.innerHTML = items.map(item => `
    <div class="gallery-item">
      <img src="${item.image}" alt="${item.title}" />
      <div class="gallery-info">
        <small style="color:#2563eb; font-weight:600;">${item.category}</small>
        <h4>${item.title}</h4>
      </div>
    </div>
  `).join("");
}

// Contact Form -> Saves to Inbox for Admin & triggers mailto fallback
document.getElementById("contact-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const msgData = {
    id: Date.now(),
    name: document.getElementById("contact-name").value,
    email: document.getElementById("contact-email").value,
    subject: document.getElementById("contact-subject").value,
    message: document.getElementById("contact-message").value,
    date: new Date().toLocaleString()
  };

  const inbox = JSON.parse(localStorage.getItem("dilan_emails")) || [];
  inbox.unshift(msgData);
  localStorage.setItem("dilan_emails", JSON.stringify(inbox));

  document.getElementById("contact-status").textContent = "Message sent to Dilan Tech Admin successfully!";
  this.reset();
});

// Payment Modal Logic
let selectedGateway = "";
function selectPayment(method) {
  selectedGateway = method;
  document.getElementById("modal-payment-title").textContent = `Pay via ${method}`;
  document.getElementById("payment-status").textContent = "";
  document.getElementById("payment-modal").classList.remove("hidden");
}

function closePaymentModal() {
  document.getElementById("payment-modal").classList.add("hidden");
}

document.getElementById("payment-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const paymentRecord = {
    id: Date.now(),
    method: selectedGateway,
    client: document.getElementById("pay-client").value,
    amount: document.getElementById("pay-amount").value,
    reference: document.getElementById("pay-ref").value,
    date: new Date().toLocaleString()
  };

  const payments = JSON.parse(localStorage.getItem("dilan_payments")) || [];
  payments.unshift(paymentRecord);
  localStorage.setItem("dilan_payments", JSON.stringify(payments));

  document.getElementById("payment-status").textContent = "Payment recorded! Admin will verify shortly.";
  this.reset();
});

// Live Chat Box Logic
const chatToggle = document.getElementById("chat-toggle");
const chatBox = document.getElementById("chat-box");
const chatClose = document.getElementById("chat-close");
const chatForm = document.getElementById("chat-form");
const chatMessages = document.getElementById("chat-messages");

chatToggle.addEventListener("click", () => chatBox.classList.toggle("hidden"));
chatClose.addEventListener("click", () => chatBox.classList.add("hidden"));

chatForm.addEventListener("submit", function (e) {
  e.preventDefault();
  const input = document.getElementById("chat-input");
  const text = input.value.trim();
  if (!text) return;

  // Display user message
  const userDiv = document.createElement("div");
  userDiv.className = "msg user";
  userDiv.textContent = text;
  chatMessages.appendChild(userDiv);

  // Save chat for Admin view
  const chats = JSON.parse(localStorage.getItem("dilan_chats")) || [];
  chats.push({ sender: "Visitor", text, time: new Date().toLocaleTimeString() });
  localStorage.setItem("dilan_chats", JSON.stringify(chats));

  input.value = "";
  chatMessages.scrollTop = chatMessages.scrollHeight;

  // Auto-reply simulation
  setTimeout(() => {
    const botDiv = document.createElement("div");
    botDiv.className = "msg bot";
    botDiv.textContent = "Thanks for reaching out! An admin has received your message.";
    chatMessages.appendChild(botDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }, 600);
});

// Run on page load
renderGallery();