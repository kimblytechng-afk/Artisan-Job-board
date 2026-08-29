const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", function (e) {

        e.preventDefault();

        const user = {
            name: document.getElementById("name").value,
            email: document.getElementById("email").value,
            role: document.getElementById("role").value
        };

        localStorage.setItem("worklinkUser", JSON.stringify(user));

        alert("Account created successfully!");

        if (user.role === "employer") {
            window.location.href = "employer-dashboard.html";
        } else {
            window.location.href = "job-seeker-dashboard.html";
        }
    });
}


const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", function (e) {

        e.preventDefault();

        const email = document.getElementById("loginEmail").value;

        const user = JSON.parse(localStorage.getItem("worklinkUser"));

        if (user && user.email === email) {

            if (user.role === "employer") {
                window.location.href = "employer-dashboard.html";
            } else {
                window.location.href = "job-seeker-dashboard.html";
            }

        } else {

            alert("Login successful for demo purposes.");

            window.location.href = "jobs.html";
        }
    });
}
