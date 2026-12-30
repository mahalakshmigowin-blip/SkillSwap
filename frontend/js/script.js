
// SEARCH STUDENTS
function searchStudents() {
    const searchValue = document.getElementById("searchSkill").value.toLowerCase();
    const students = document.querySelectorAll(".student-card");

    students.forEach(function(student) {
        const details = student.innerText.toLowerCase();

        if (details.includes(searchValue)) {
            student.style.display = "block";
        } else {
            student.style.display = "none";
        }
    });
}


// CONNECT WITH STUDENT
async function sendRequest(studentId, studentName) {
    const senderEmail = localStorage.getItem("studentEmail");

    if (!senderEmail) {
        alert("Please login first!");
        return;
    }

    try {
        const response = await fetch("http://127.0.0.1:5000/connect", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                sender_email: senderEmail,
                receiver_id: studentId
            })
        });

        const result = await response.json();
        alert(result.message);

    } catch (error) {
        alert("Unable to send connection request!");
        console.error(error);
    }
}


// SKILL MATCHING
function findMatches() {
    const myTeach = document.getElementById("myTeach").value.toLowerCase().trim();
    const myLearn = document.getElementById("myLearn").value.toLowerCase().trim();

    const students = document.querySelectorAll(".student-card");

    let found = false;

    students.forEach(function(student) {
        const details = student.innerText.toLowerCase();

        const canTeachMe = details.includes(myLearn);
        const canLearnFromMe = details.includes(myTeach);

        if (myTeach && myLearn && canTeachMe && canLearnFromMe) {
            student.style.display = "block";
            found = true;
        } else {
            student.style.display = "none";
        }
    });

    if (!found) {
        alert("No mutual matches found. Try different skills!");
    }
}
// Connect registration form to Flask backend
const registerForm = document.getElementById("registerForm");


if (registerForm) {
    registerForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const student = {
            name: document.getElementById("name").value,
            college: document.getElementById("college").value,
            email: document.getElementById("email").value,
            password: document.getElementById("password").value,
            teach: document.getElementById("teach").value,
            learn: document.getElementById("learn").value
        };

        try {
            const response = await fetch("http://127.0.0.1:5000/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(student)
            });

            const result = await response.json();

            alert(result.message);

            if (response.ok) {
                registerForm.reset();
            }

        } catch (error) {
            alert("Unable to connect to server!");
            console.error(error);
        }
    });
}
console.log("SkillSwap script loaded successfully");
// Connect login form to Flask backend
const loginForm = document.getElementById("loginForm");


if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const loginData = {
            email: document.getElementById("loginEmail").value,
            password: document.getElementById("loginPassword").value
        };

        try {
            const response = await fetch("http://127.0.0.1:5000/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(loginData)
            });

            const result = await response.json();
            alert(result.message);

            if (response.ok) {
    localStorage.setItem("studentEmail", loginData.email);
    localStorage.setItem("studentName", result.name);

    window.location.href = "explore.html";
}

        } catch (error) {
            alert("Unable to connect to server!");
            console.error(error);
        }
    });
}
// Load registered students from Flask
async function loadStudents() {
    const list = document.getElementById("studentList");
    if (!list) return;

    try {
        const response = await fetch("http://127.0.0.1:5000/students");

        if (!response.ok) {
            throw new Error("Failed to fetch students");
        }

        const students = await response.json();
        list.innerHTML = "";

        if (students.length === 0) {
            list.textContent = "No students have registered yet.";
            return;
        }

        students.forEach(student => {
            const card = document.createElement("div");
            card.className = "student-card";

            const heading = document.createElement("h2");
            heading.textContent = student.name;

            const college = document.createElement("p");
            college.textContent = "College: " + student.college;

            const teach = document.createElement("p");
            teach.textContent = "Can Teach: " + student.teach;

            const learn = document.createElement("p");
            learn.textContent = "Wants to Learn: " + student.learn;

            const button = document.createElement("button");
            button.textContent = "Connect";
            button.addEventListener("click", () => sendRequest(student.id, student.name));

            card.append(heading, college, teach, learn, button);
            list.appendChild(card);
        });

    } catch (error) {
        console.error(error);
        list.textContent = "Unable to load students. Please try again.";
    }
}

loadStudents();
// LOAD INCOMING CONNECTION REQUESTS
async function loadRequests() {

    const email = localStorage.getItem("studentEmail");
    const requestList = document.getElementById("requestList");

    if (!email) {
        requestList.textContent = "Please login first.";
        return;
    }

    try {
        const response = await fetch(
            `http://127.0.0.1:5000/requests?email=${encodeURIComponent(email)}`
        );

        const requests = await response.json();

        requestList.innerHTML = "";

        if (requests.length === 0) {
            requestList.textContent = "No connection requests yet.";
            return;
        }

        requests.forEach(request => {

            const card = document.createElement("div");
            card.className = "student-card";

            const name = document.createElement("h2");
            name.textContent = request.sender_name;

            const status = document.createElement("p");
            status.textContent = "Status: " + request.status;

            card.appendChild(name);
            card.appendChild(status);

            if (request.status === "Pending") {

                const acceptButton = document.createElement("button");
                acceptButton.textContent = "Accept";
                acceptButton.onclick = () =>
                    updateRequest(request.request_id, "Accepted");

                const rejectButton = document.createElement("button");
                rejectButton.textContent = "Reject";
                rejectButton.onclick = () =>
                    updateRequest(request.request_id, "Rejected");

                card.appendChild(acceptButton);
                card.appendChild(rejectButton);
            }

            requestList.appendChild(card);
        });

    } catch (error) {
        requestList.textContent = "Unable to load requests.";
        console.error(error);
    }
}


// ACCEPT OR REJECT REQUEST
async function updateRequest(requestId, status) {

    const response = await fetch(
        `http://127.0.0.1:5000/requests/${requestId}`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ status: status })
        }
    );

    const result = await response.json();

    alert(result.message);

    loadRequests();
}


// LOAD REQUESTS WHEN PAGE OPENS
if (document.getElementById("requestList")) {
    loadRequests();
}
// LOAD MY ACCEPTED CONNECTIONS
async function loadConnections() {

    const email = localStorage.getItem("studentEmail");
    const connectionsList = document.getElementById("connectionsList");

    if (!email) {
        connectionsList.textContent = "Please login first.";
        return;
    }

    try {
        const response = await fetch(
            `http://127.0.0.1:5000/connections?email=${encodeURIComponent(email)}`
        );

        const connections = await response.json();

        connectionsList.innerHTML = "";

        if (connections.length === 0) {
            connectionsList.textContent = "No accepted connections yet.";
            return;
        }

        connections.forEach(student => {

            const card = document.createElement("div");
            card.className = "student-card";

            const name = document.createElement("h2");
            name.textContent = student.name;

            const college = document.createElement("p");
            college.textContent = "College: " + student.college;

            const teach = document.createElement("p");
            teach.textContent = "Can Teach: " + student.teach;

            const learn = document.createElement("p");
            learn.textContent = "Wants to Learn: " + student.learn;

            card.appendChild(name);
            card.appendChild(college);
            card.appendChild(teach);
            card.appendChild(learn);

            connectionsList.appendChild(card);
        });

    } catch (error) {
        connectionsList.textContent = "Unable to load connections.";
        console.error(error);
    }
}


// LOAD CONNECTIONS WHEN PAGE OPENS
if (document.getElementById("connectionsList")) {
    loadConnections();
}
function logout() {
    localStorage.removeItem("studentEmail");
    localStorage.removeItem("studentName");

    alert("Logged out successfully!");

    window.location.href = "login.html";
}