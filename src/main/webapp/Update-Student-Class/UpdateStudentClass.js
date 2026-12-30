
// UPDATESTUDENTCLASS.JS

// User profile init handled by Sidebar.js

document.addEventListener('DOMContentLoaded', function () {

    // check if user is logged in
    if (localStorage.getItem('isLoggedIn') !== 'true') {
        window.location.href = "../Create-Account/CreateAccount.html";
        return;
    }

    loadClassData();
});


// Display Success and Error Modal
function showUpdateMessage(type, message, callback) {

    const modalId = type === "success" ? "successModal" : "errorModal";
    const messageId = type === "success" ? "successMessage" : "errorMessage";

    const modalElement = document.getElementById(modalId);
    const messageElement = document.getElementById(messageId);

    messageElement.textContent = message;

    const modal = bootstrap.Modal.getOrCreateInstance(modalElement);

    // Run callback after modal is closed, if provided
    if (callback) {
        modalElement.addEventListener('hidden.bs.modal', function () {
            callback();
        }, { once: true });
    }

    modal.show();
}


// load existing class data based on ?id= in URL

function loadClassData() {

    const params = new URLSearchParams(window.location.search);
    const classId = params.get("id");

    if (!classId) {
        showUpdateMessage("error", "No class selected.", function () {
            window.location.href = "../Student Class/StudentClass.html";
        });
        return;
    }

    fetch("../ClassroomController?action=get&id=" + encodeURIComponent(classId))
        .then(response => response.json())
        .then(data => {

            if (data.status === "error") {

                showUpdateMessage("error", data.message, function () {
                    window.location.href = "../Student Class/StudentClass.html";
                });

                return;
            }

            // hidden field holds the real numeric database id
            document.getElementById("realClassId").value = data.classId;

            // visible disabled field shows the class code text
            document.getElementById("classId").value = data.classCode;

            document.getElementById("className").value = data.className;

        })
        .catch(error => {

            console.error("Error loading class data:", error);

            showUpdateMessage("error", "Failed to load class data. Please try again.");

        });

}


// handle update - called by Save Changes button

function updateClass() {

    const realClassId = document.getElementById("realClassId").value;
    const classCode = document.getElementById("classId").value.trim();
    const className = document.getElementById("className").value.trim();

    if (!className) {

        showUpdateMessage("error", "Please fill in all the information!");

        return;
    }

    // Validate class name to prevent unwanted special characters
    const classNameRegex = /^[a-zA-Z0-9\s\-_'.]+$/;

    if (!classNameRegex.test(className)) {

        showUpdateMessage(
            "error",
            "Class Name can only contain letters, numbers, spaces, hyphens (-), underscores (_), apostrophes ('), and periods (.)!"
        );

        return;
    }

    const formData = new URLSearchParams();

    formData.append("classId", realClassId);
    formData.append("classCode", classCode);
    formData.append("className", className);

    fetch("../ClassroomController?action=update", {

        method: "POST",

        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },

        body: formData.toString()

    })

    .then(response => response.json())

    .then(data => {

        if (data.status === "success") {

            showUpdateMessage("success", "Class successfully updated!", function () {
                window.location.href = "../Student Class/StudentClass.html";
            });

        } else {

            showUpdateMessage("error", "Something went wrong: " + data.message);

        }

    })

    .catch(error => {

        console.error("Error:", error);

        showUpdateMessage("error", "Failed to connect to server. Please try again.");

    });

}


// utility functions

function toggleProfile() {

    var profileSection = document.getElementById('profile-section');
    var welcomeCard = document.getElementById('welcome-card');

    if (profileSection) {

        var isHidden = profileSection.style.display === 'none' || profileSection.style.display === '';

        profileSection.style.display = isHidden ? 'block' : 'none';

    }

    if (welcomeCard) {

        var isHidden = welcomeCard.style.display === 'none' || welcomeCard.style.display === '';

        welcomeCard.style.display = isHidden ? 'none' : 'block';

    }

}
