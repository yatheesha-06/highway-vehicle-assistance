document.addEventListener("DOMContentLoaded", function () {

    // ================= LOGIN =================
    const loginBtn = document.getElementById("loginBtn");

    if (loginBtn) {
        loginBtn.addEventListener("click", function () {
            let email = document.getElementById("email").value.trim();
            let password = document.getElementById("password").value.trim();
            let errorMsg = document.getElementById("errorMsg");

            if (email === "" || password === "") {
                errorMsg.innerText = "Please fill all fields";
                return;
            }

            let storedUser = JSON.parse(localStorage.getItem("user"));

            if (!storedUser) {
                alert("No user found. Please register first.");
                return;
            }

            if (email === storedUser.email && password === storedUser.password) {
                localStorage.setItem("loggedInUser", storedUser.name);
                window.location.href = "dashboard.html";
            } else {
                errorMsg.innerText = "Invalid Email or Password";
            }
        });
    }

    const homeBtn = document.getElementById("homeBtn");
    if (homeBtn) {
        homeBtn.onclick = () => window.location.href = "homepage.html";
    }

    // ================= REGISTER =================
    const registerBtn = document.getElementById("registerBtn");

    if (registerBtn) {
        registerBtn.addEventListener("click", function () {

            let name = document.getElementById("name").value.trim();
            let email = document.getElementById("email").value.trim();
            let password = document.getElementById("password").value.trim();

            let msg = document.getElementById("msg");
            let errorMsg = document.getElementById("errorMsg");

            msg.innerText = "";
            errorMsg.innerText = "";

            if (name === "" || email === "" || password === "") {
                errorMsg.innerText = "Please fill all fields";
                return;
            }

            let existingUser = JSON.parse(localStorage.getItem("user"));

            if (existingUser && existingUser.email === email) {
                errorMsg.innerText = "User already exists!";
                return;
            }

            let user = { name, email, password };

            localStorage.setItem("user", JSON.stringify(user));

            msg.innerText = "Registration Successful! Redirecting...";

            setTimeout(() => {
                window.location.href = "loginpage.html";
            }, 2000);
        });
    }

    const loginPageBtn = document.getElementById("loginPageBtn");
    if (loginPageBtn) {
        loginPageBtn.onclick = () => window.location.href = "loginpage.html";
    }

    // ================= DASHBOARD =================
    const welcomeMsg = document.getElementById("welcomeMsg");

    if (welcomeMsg) {
        let user = localStorage.getItem("loggedInUser");

        if (!user) {
            window.location.href = "loginpage.html";
        } else {
            welcomeMsg.innerText = "Welcome, " + user + " 👋";
        }
    }

    const serviceBtn = document.getElementById("serviceBtn");
    if (serviceBtn) serviceBtn.onclick = () => window.location.href = "serviceprovider.html";

    const trackBtn = document.getElementById("trackBtn");
    if (trackBtn) trackBtn.onclick = () => window.location.href = "trackmechanic.html";

    const adminBtn = document.getElementById("adminBtn");
    if (adminBtn) adminBtn.onclick = () => window.location.href = "admin.html";

    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
        logoutBtn.onclick = () => {
            localStorage.removeItem("loggedInUser");
            window.location.href = "homepage.html";
        };
    }

    // ================= SERVICE PROVIDERS =================
    const bookButtons = document.querySelectorAll(".bookBtn");

    if (bookButtons.length > 0) {

        let user = localStorage.getItem("loggedInUser");
        if (!user) window.location.href = "loginpage.html";

        bookButtons.forEach(btn => {
            btn.addEventListener("click", function () {
                let providerName = this.getAttribute("data-name");
                localStorage.setItem("selectedProvider", providerName);
                window.location.href = "servicerequest.html";
            });
        });

        const emergencyBtn = document.getElementById("emergencyBtn");
        if (emergencyBtn) {
            emergencyBtn.onclick = () => {
                localStorage.setItem("selectedProvider", "Nearest Mechanic");
                alert("Emergency! Assigning nearest provider...");
                window.location.href = "servicerequest.html";
            };
        }
    }

    // ================= SERVICE REQUEST =================
    const serviceForm = document.getElementById("serviceForm");

    if (serviceForm) {

        let user = localStorage.getItem("loggedInUser");
        if (!user) window.location.href = "loginpage.html";

        document.getElementById("name").value = user;

        const locationBtn = document.getElementById("locationBtn");

        if (locationBtn) {
            locationBtn.onclick = () => {
                navigator.geolocation.getCurrentPosition(pos => {
                    document.getElementById("location").value =
                        "Lat: " + pos.coords.latitude + ", Lon: " + pos.coords.longitude;
                });
            };
        }

        serviceForm.addEventListener("submit", function (e) {
            e.preventDefault();

            let phone = document.getElementById("phone").value.trim();
            let vehicle = document.getElementById("vehicle").value;
            let problem = document.getElementById("problem").value;
            let location = document.getElementById("location").value;

            let statusMsg = document.getElementById("statusMsg");

            if (phone === "" || location === "") {
                statusMsg.innerText = "Fill all fields & get location";
                statusMsg.style.color = "red";
                return;
            }

            let request = {
                name: user,
                phone,
                vehicle,
                problem,
                location,
                status: "Pending"
            };

            localStorage.setItem("serviceRequest", JSON.stringify(request));

            statusMsg.innerText = "Request Submitted!";
            statusMsg.style.color = "green";

            setTimeout(() => {
                window.location.href = "trackmechanic.html";
            }, 2000);
        });
    }

    // ================= ADMIN =================
    const requestTable = document.getElementById("requestTable");

    if (requestTable) {

        let requests = JSON.parse(localStorage.getItem("requests")) || [];
        let single = JSON.parse(localStorage.getItem("serviceRequest"));

        if (single) {
            requests.push({ ...single, bookingID: Date.now() });
            localStorage.setItem("requests", JSON.stringify(requests));
            localStorage.removeItem("serviceRequest");
        }

        requestTable.innerHTML = "";

        requests.forEach((req, index) => {
            let row = document.createElement("tr");

            row.innerHTML = `
                <td>${req.bookingID || index + 1}</td>
                <td>${req.name}</td>
                <td>${req.vehicle}</td>
                <td>${req.problem}</td>
                <td id="status-${index}">${req.status}</td>
                <td>
                    <button onclick="updateStatus(${index})">Complete</button>
                </td>
            `;

            requestTable.appendChild(row);
        });
    }

    const backBtn = document.getElementById("backBtn");
    if (backBtn) backBtn.onclick = () => window.location.href = "dashboard.html";

});

// GLOBAL FUNCTION
function updateStatus(index) {
    let requests = JSON.parse(localStorage.getItem("requests")) || [];
    requests[index].status = "Completed";
    localStorage.setItem("requests", JSON.stringify(requests));
    document.getElementById("status-" + index).innerText = "Completed";
}