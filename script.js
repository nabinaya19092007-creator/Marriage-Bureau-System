
// ======================================
// MATRIMONY HUB - JAVASCRIPT
// ======================================

// STORAGE DATA

let users = JSON.parse(localStorage.getItem("users")) || [];

let clients = JSON.parse(localStorage.getItem("clients")) || [];

let inquiries = JSON.parse(localStorage.getItem("inquiries")) || [];

let messages = JSON.parse(localStorage.getItem("messages")) || [];

let stories = JSON.parse(localStorage.getItem("stories")) || [];

let matches = JSON.parse(localStorage.getItem("matches")) || [];

function saveData() {
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("clients", JSON.stringify(clients));
    localStorage.setItem("inquiries", JSON.stringify(inquiries));
    localStorage.setItem("messages", JSON.stringify(messages));
    localStorage.setItem("stories", JSON.stringify(stories));
    localStorage.setItem("matches", JSON.stringify(matches));
}

// ======================================
// LOGIN AND REGISTER
// ======================================

function showLogin() {
    document.getElementById("loginForm").style.display = "block";
    document.getElementById("registerForm").style.display = "none";

    document.getElementById("loginTab").classList.add("active");
    document.getElementById("registerTab").classList.remove("active");

    document.getElementById("formDescription").textContent =
        "Welcome Back! Please Login";

    document.getElementById("message").textContent = "";
}

function showRegister() {
    document.getElementById("loginForm").style.display = "none";
    document.getElementById("registerForm").style.display = "block";

    document.getElementById("registerTab").classList.add("active");
    document.getElementById("loginTab").classList.remove("active");

    document.getElementById("formDescription").textContent =
        "Create Your New Account";

    document.getElementById("message").textContent = "";
}

function togglePassword(id) {
    const field = document.getElementById(id);

    field.type = field.type === "password" ? "text" : "password";
}

// REGISTER

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const name = document.getElementById("registerName").value.trim();
        const email = document.getElementById("registerEmail").value.trim().toLowerCase();
        const password = document.getElementById("registerPassword").value;
        const confirm = document.getElementById("confirmPassword").value;

        if (password !== confirm) {
            alert("Passwords do not match!");
            return;
        }

        if (users.some(user => user.email === email)) {
            alert("Email already registered!");
            return;
        }

        users.push({
            name: name,
            email: email,
            password: password
        });

        saveData();

        alert("Registration Successful! Please Login.");

        registerForm.reset();
        showLogin();
    });
}

// LOGIN

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;

        const user = users.find(
            u => u.email === email && u.password === password
        );

        if (user) {

            localStorage.setItem("currentUser", JSON.stringify({
                name: user.name,
                email: user.email
            }));

            alert("Login Successful!");

            window.location.href = "dashboard.html";

        } else {

            alert("Invalid Email or Password!");

        }
    });
}

// LOGOUT

function logout() {
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
}

// ======================================
// DASHBOARD
// ======================================

const currentUser = JSON.parse(
    localStorage.getItem("currentUser") || "null"
);

if (document.querySelector(".dashboard-content")) {

    if (!currentUser) {
        window.location.href = "login.html";
    }

    if (currentUser) {
        document.getElementById("welcomeUser").textContent =
            "Welcome, " + currentUser.name;
    }

}

// ======================================
// CLIENT REGISTRATION
// ======================================

const clientForm = document.getElementById("clientForm");

if (clientForm) {

    clientForm.addEventListener("submit", function(e) {

        e.preventDefault();

        const client = {

            id: Date.now(),

            name: document.getElementById("clientName").value.trim(),

            gender: document.getElementById("clientGender").value,

            dob: document.getElementById("clientDOB").value,

            maritalStatus: document.getElementById("maritalStatus").value,

            religion: document.getElementById("clientReligion").value,

            language: document.getElementById("clientLanguage").value,

            family: document.getElementById("familyType").value,

            fatherOccupation: document.getElementById("fatherOccupation").value,

            motherOccupation: document.getElementById("motherOccupation").value,

            siblings: document.getElementById("siblings").value,

            education: document.getElementById("education").value,

            occupation: document.getElementById("occupation").value,

            income: document.getElementById("income").value,

            location: document.getElementById("workingLocation").value,

            preferredAge: document.getElementById("preferredAge").value,

            preferredLocation: document.getElementById("preferredLocation").value

        };

        clients.push(client);

        saveData();

        alert("Client Registered Successfully!");

        clientForm.reset();

        refreshDashboard();

    });

}

// ======================================
// CLIENT DIRECTORY
// ======================================

function displayClients() {

    const table = document.getElementById("clientTable");

    if (!table) return;

    const search = document.getElementById("searchClient").value.toLowerCase();

    table.innerHTML = "";

    const filtered = clients.filter(client =>
        client.name.toLowerCase().includes(search)
    );

    filtered.forEach(client => {

        const row = document.createElement("tr");

        const values = [
            client.name,
            client.gender,
            client.education,
            client.occupation
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value || "-";
            row.appendChild(cell);
        });

        const action = document.createElement("td");

        const view = document.createElement("button");
        view.textContent = "View";
        view.onclick = () => viewProfile(client.id);

        const remove = document.createElement("button");
        remove.textContent = "Delete";
        remove.style.background = "#d9534f";
        remove.style.marginLeft = "5px";
        remove.onclick = () => deleteClient(client.id);

        action.appendChild(view);
        action.appendChild(remove);
        row.appendChild(action);

        table.appendChild(row);

    });

    updateMatchOptions();

}

// DELETE CLIENT

function deleteClient(id) {

    if (!confirm("Are you sure you want to delete this client?")) return;

    clients = clients.filter(client => client.id !== id);

    matches = matches.filter(match =>
        match.clientId !== id && match.matchId !== id
    );

    saveData();

    displayClients();
    refreshDashboard();

    document.getElementById("profileDetails").textContent =
        "Select a client from the directory to view details.";

}

// ======================================
// PROFILE DETAILS
// ======================================

function viewProfile(id) {

    const client = clients.find(c => c.id === id);

    if (!client) return;

    const box = document.getElementById("profileDetails");

    box.innerHTML = "";

    Object.entries(client).forEach(([key, value]) => {

        const p = document.createElement("p");

        const strong = document.createElement("strong");
        strong.textContent = key + ": ";

        p.appendChild(strong);
        p.appendChild(document.createTextNode(value || "-"));

        box.appendChild(p);

    });

}

// ======================================
// MATCHMAKING ENGINE
// ======================================

function updateMatchOptions() {

    const select = document.getElementById("matchClient");

    if (!select) return;

    select.innerHTML = '<option value="">Select a client</option>';

    clients.forEach(client => {

        const option = document.createElement("option");

        option.value = client.id;
        option.textContent = client.name;

        select.appendChild(option);

    });

}

function findMatches() {

    const id = Number(document.getElementById("matchClient").value);

    const results = document.getElementById("matchResults");

    results.innerHTML = "";

    const selected = clients.find(c => c.id === id);

    if (!selected) {
        alert("Please select a client!");
        return;
    }

    const possible = clients.filter(client => {

        if (client.id === selected.id) return false;

        const oppositeGender =
            client.gender !== selected.gender;

        const compatibleReligion =
            !selected.religion ||
            !client.religion ||
            selected.religion.toLowerCase() === client.religion.toLowerCase();

        const compatibleLocation =
            !selected.preferredLocation ||
            !client.location ||
            selected.preferredLocation.toLowerCase().includes(
                client.location.toLowerCase()
            );

        return oppositeGender && compatibleReligion && compatibleLocation;

    });

    if (possible.length === 0) {

        results.textContent = "No suitable matches found.";

        return;

    }

    possible.forEach(client => {

        const card = document.createElement("div");

        card.className = "result-card";

        const title = document.createElement("h3");
        title.textContent = client.name;

        const details = document.createElement("p");
        details.textContent =
            client.education + " | " +
            client.occupation + " | " +
            client.location;

        const button = document.createElement("button");
        button.textContent = "Save Match";
        button.className = "submit-btn";

        button.onclick = () => {

            const exists = matches.some(m =>
                m.clientId === selected.id &&
                m.matchId === client.id
            );

            if (exists) {
                alert("Match already saved!");
                return;
            }

            matches.push({
                clientId: selected.id,
                matchId: client.id
            });

            saveData();

            alert("Match Saved Successfully!");

            refreshDashboard();

        };

        card.appendChild(title);
        card.appendChild(details);
        card.appendChild(button);

        results.appendChild(card);

    });

}

// ======================================
// INQUIRY MANAGEMENT
// ======================================

const inquiryForm = document.getElementById("inquiryForm");

if (inquiryForm) {

    inquiryForm.addEventListener("submit", function(e) {

        e.preventDefault();

        inquiries.push({

            name: document.getElementById("inquiryName").value,

            message: document.getElementById("inquiryText").value,

            date: new Date().toLocaleDateString()

        });

        saveData();

        inquiryForm.reset();

        displayInquiries();

        refreshDashboard();

        alert("Inquiry Submitted!");

    });

}

function displayInquiries() {

    const list = document.getElementById("inquiryList");

    if (!list) return;

    list.innerHTML = "";

    inquiries.forEach(item => {

        const card = document.createElement("div");

        card.className = "result-card";

        const heading = document.createElement("h3");
        heading.textContent = item.name;

        const message = document.createElement("p");
        message.textContent = item.message;

        const date = document.createElement("small");
        date.textContent = item.date;

        card.append(heading, message, date);

        list.appendChild(card);

    });

}

// ======================================
// COMMUNICATION SYSTEM
// ======================================

const messageForm = document.getElementById("messageForm");

if (messageForm) {

    messageForm.addEventListener("submit", function(e) {

        e.preventDefault();

        messages.push({

            sender: currentUser ? currentUser.name : "User",

            message: document.getElementById("messageText").value,

            date: new Date().toLocaleString()

        });

        saveData();

        messageForm.reset();

        displayMessages();

        alert("Message Saved!");

    });

}

function displayMessages() {

    const list = document.getElementById("messageList");

    if (!list) return;

    list.innerHTML = "";

    messages.forEach(item => {

        const card = document.createElement("div");

        card.className = "result-card";

        card.textContent =
            item.sender + ": " + item.message +
            " | " + item.date;

        list.appendChild(card);

    });

}

// ======================================
// SUCCESS STORIES
// ======================================

const storyForm = document.getElementById("storyForm");

if (storyForm) {

    storyForm.addEventListener("submit", function(e) {

        e.preventDefault();

        stories.push({

            couple: document.getElementById("coupleName").value,

            story: document.getElementById("storyText").value

        });

        saveData();

        storyForm.reset();

        displayStories();

        refreshDashboard();

        alert("Success Story Added!");

    });

}

function displayStories() {

    const list = document.getElementById("storyList");

    if (!list) return;

    list.innerHTML = "";

    stories.forEach(item => {

        const card = document.createElement("div");

        card.className = "result-card";

        const title = document.createElement("h3");
        title.textContent = "❤️ " + item.couple;

        const story = document.createElement("p");
        story.textContent = item.story;

        card.append(title, story);

        list.appendChild(card);

    });

}

// ======================================
// REPORTS - CSV EXPORT
// ======================================

function exportClients() {

    if (clients.length === 0) {
        alert("No client data available!");
        return;
    }

    const headers = [
        "Name", "Gender", "DOB", "Marital Status",
        "Religion", "Education", "Occupation",
        "Income", "Location"
    ];

    const rows = clients.map(c => [
        c.name, c.gender, c.dob, c.maritalStatus,
        c.religion, c.education, c.occupation,
        c.income, c.location
    ]);

    const csv = [
        headers,
        ...rows
    ].map(row =>
        row.map(value =>
            '"' + String(value || "").replace(/"/g, '""') + '"'
        ).join(",")
    ).join("\n");

    const blob = new Blob(
        ["\uFEFF" + csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "Matrimony_Hub_Clients.csv";

    link.click();

    URL.revokeObjectURL(url);

}

// ======================================
// DASHBOARD STATISTICS
// ======================================

function refreshDashboard() {

    const totalClients = document.getElementById("totalClients");

    if (!totalClients) return;

    totalClients.textContent = clients.length;

    document.getElementById("totalMatches").textContent =
        matches.length;

    document.getElementById("totalInquiries").textContent =
        inquiries.length;

    document.getElementById("totalStories").textContent =
        stories.length;

    const report = document.getElementById("reportSummary");

    if (report) {

        report.textContent =
            "Total Clients: " + clients.length +
            " | Active Matches: " + matches.length +
            " | Inquiries: " + inquiries.length +
            " | Success Stories: " + stories.length;

    }

}

// ======================================
// INITIALIZE DASHBOARD
// ======================================

if (document.querySelector(".dashboard-content")) {

    displayClients();

    displayInquiries();

    displayMessages();

    displayStories();

    updateMatchOptions();

    refreshDashboard();

}
