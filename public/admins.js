// Initialize Default Admin if none exists
if (!localStorage.getItem("dilan_admins")) {
  localStorage.setItem("dilan_admins", JSON.stringify([
    { username: "admin", password: "Dula0801", role: "Super Admin" }
  ]));
}

// Check Session on Load
const activeAdmin = sessionStorage.getItem("dilan_logged_admin");
if (activeAdmin) {
  openDashboard(activeAdmin);
}

// Login Handler
document.getElementById("login-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const user = document.getElementById("login-user").value.trim();
  const pass = document.getElementById("login-pass").value.trim();
  const admins = JSON.parse(localStorage.getItem("dilan_admins")) || [];

  const found = admins.find(a => a.username === user && a.password === pass);
  if (found) {
    sessionStorage.setItem("dilan_logged_admin", found.username);
    openDashboard(found.username);
  } else {
    document.getElementById("login-error").textContent = "Invalid username or password.";
  }
});

function openDashboard(username) {
  document.getElementById("login-screen").classList.add("hidden");
  document.getElementById("dashboard-screen").classList.remove("hidden");
  document.getElementById("current-admin-badge").textContent = `Logged in as: ${username}`;
  renderAllAdminData();
}

function logoutAdmin() {
  sessionStorage.removeItem("dilan_logged_admin");
  location.reload();
}

// Tab Navigation
function showTab(tabName, btn) {
  document.querySelectorAll(".panel").forEach(p => p.classList.add("hidden"));
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  document.getElementById(`tab-${tabName}`).classList.remove("hidden");
  btn.classList.add("active");
  document.getElementById("panel-title").textContent = btn.textContent.replace(/^[^\w]+/, "");
}

// 1. WORKFLOW & FILE MANAGEMENT
document.getElementById("workflow-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const title = document.getElementById("wf-title").value;
  const dept = document.getElementById("wf-dept").value;
  const notes = document.getElementById("wf-notes").value;
  const fileInput = document.getElementById("wf-file");

  const saveWorkflow = (fileName, fileData) => {
    const workflows = JSON.parse(localStorage.getItem("dilan_workflows")) || [];
    workflows.unshift({ id: Date.now(), title, dept, notes, fileName, fileData });
    localStorage.setItem("dilan_workflows", JSON.stringify(workflows));
    this.reset();
    renderWorkflows();
  };

  if (fileInput.files.length > 0) {
    const file = fileInput.files[0];
    const reader = new FileReader();
    reader.onload = () => saveWorkflow(file.name, reader.result);
    reader.readAsDataURL(file);
  } else {
    saveWorkflow("No file attached", null);
  }
});

function renderWorkflows() {
  const list = JSON.parse(localStorage.getItem("dilan_workflows")) || [];
  document.getElementById("workflow-table").innerHTML = list.map((item, idx) => `
    <tr>
      <td><strong>${item.title}</strong></td>
      <td>${item.dept}</td>
      <td>${item.notes}</td>
      <td>${item.fileData ? `<a href="${item.fileData}" download="${item.fileName}" class="btn-download">Download ${item.fileName}</a>` : "None"}</td>
      <td><button class="btn-danger" onclick="deleteItem('dilan_workflows', ${idx}, renderWorkflows)">Delete</button></td>
    </tr>
  `).join("");
}

// 2. GALLERY MANAGEMENT
document.getElementById("gallery-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const title = document.getElementById("gal-title").value;
  const category = document.getElementById("gal-cat").value;
  const url = document.getElementById("gal-url").value;
  const fileInput = document.getElementById("gal-file");

  const savePhoto = (imgSrc) => {
    const gallery = JSON.parse(localStorage.getItem("dilan_gallery")) || [];
    gallery.unshift({ title, category, image: imgSrc });
    localStorage.setItem("dilan_gallery", JSON.stringify(gallery));
    this.reset();
    renderAdminGallery();
  };

  if (fileInput.files.length > 0) {
    const reader = new FileReader();
    reader.onload = () => savePhoto(reader.result);
    reader.readAsDataURL(fileInput.files[0]);
  } else if (url) {
    savePhoto(url);
  } else {
    alert("Please upload an image file or provide an image URL.");
  }
});

function renderAdminGallery() {
  const gallery = JSON.parse(localStorage.getItem("dilan_gallery")) || [];
  document.getElementById("admin-gallery-table").innerHTML = gallery.map((g, idx) => `
    <tr>
      <td><img src="${g.image}" style="width:60px; height:40px; object-fit:cover; border-radius:4px;" /></td>
      <td>${g.title}</td>
      <td>${g.category}</td>
      <td><button class="btn-danger" onclick="deleteItem('dilan_gallery', ${idx}, renderAdminGallery)">Remove</button></td>
    </tr>
  `).join("");
}

// 3. ADMIN ACCOUNT SWITCHING & MANAGEMENT
document.getElementById("admin-account-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const username = document.getElementById("new-admin-user").value.trim();
  const password = document.getElementById("new-admin-pass").value.trim();
  const role = document.getElementById("new-admin-role").value;

  const admins = JSON.parse(localStorage.getItem("dilan_admins")) || [];
  const existingIndex = admins.findIndex(a => a.username === username);

  if (existingIndex >= 0) {
    admins[existingIndex] = { username, password, role };
  } else {
    admins.push({ username, password, role });
  }

  localStorage.setItem("dilan_admins", JSON.stringify(admins));
  this.reset();
  renderAdmins();
  alert(`Admin account '${username}' saved!`);
});

function renderAdmins() {
  const admins = JSON.parse(localStorage.getItem("dilan_admins")) || [];
  document.getElementById("admin-list-table").innerHTML = admins.map((a, idx) => `
    <tr>
      <td><strong>${a.username}</strong></td>
      <td>${a.role}</td>
      <td>${admins.length > 1 ? `<button class="btn-danger" onclick="deleteItem('dilan_admins', ${idx}, renderAdmins)">Remove</button>` : "Primary Admin"}</td>
    </tr>
  `).join("");
}

// 4. INBOX, CHATS & PAYMENTS RENDERING
function renderMessagesAndPayments() {
  const emails = JSON.parse(localStorage.getItem("dilan_emails")) || [];
  document.getElementById("email-table").innerHTML = emails.map(m => `
    <tr>
      <td>${m.name}</td><td>${m.email}</td><td>${m.subject}</td><td>${m.message}</td><td>${m.date}</td>
    </tr>
  `).join("");

  const chats = JSON.parse(localStorage.getItem("dilan_chats")) || [];
  document.getElementById("chat-table").innerHTML = chats.map(c => `
    <tr><td>${c.sender}</td><td>${c.text}</td><td>${c.time}</td></tr>
  `).join("");

  const payments = JSON.parse(localStorage.getItem("dilan_payments")) || [];
  document.getElementById("payment-table").innerHTML = payments.map(p => `
    <tr><td>${p.client}</td><td>${p.method}</td><td>${p.amount}</td><td>${p.reference}</td><td>${p.date}</td></tr>
  `).join("");
}

function deleteItem(key, index, callback) {
  const data = JSON.parse(localStorage.getItem(key)) || [];
  data.splice(index, 1);
  localStorage.setItem(key, JSON.stringify(data));
  callback();
}

function renderAllAdminData() {
  renderWorkflows();
  renderAdminGallery();
  renderAdmins();
  renderMessagesAndPayments();
}