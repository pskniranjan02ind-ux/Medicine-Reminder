// Request notification permission after user interaction
document.addEventListener("click", () => {

    if (
        "Notification" in window &&
        Notification.permission === "default"
    ) {
        Notification.requestPermission();
    }

}, { once: true });


// Load saved reminders
let reminders = JSON.parse(
    localStorage.getItem("reminders") || "[]"
);


// Prevent repeated alerts
let triggered = {};


// Add Reminder Function
function setReminder() {

    let name = document.getElementById("medName").value.trim();
    let type = document.getElementById("medType").value;

    let hourInput = document.getElementById("hour").value;
    let minuteInput = document.getElementById("minute").value;

    let hour = Number(hourInput);
    let minute = Number(minuteInput);

    let ampm = document.getElementById("ampm").value;
    let date = document.getElementById("date").value;

    let isDaily = document.getElementById("dailyCheck").checked;


    // Validation
    if (!name || !type || hourInput === "" || minuteInput === "") {
        alert("Please fill all required fields.");
        return;
    }

    if (hour < 1 || hour > 12 || minute < 0 || minute > 59) {
        alert("Enter a valid hour and minute.");
        return;
    }

    if (!isDaily && !date) {
        alert("Please select a date or choose Daily Reminder.");
        return;
    }


    // Convert 12-hour time to 24-hour time
    if (ampm === "PM" && hour !== 12) {
        hour += 12;
    }

    if (ampm === "AM" && hour === 12) {
        hour = 0;
    }


    let time =
        String(hour).padStart(2, "0") + ":" +
        String(minute).padStart(2, "0");


    // Create reminder
    let reminder = {
        id: Date.now(),
        name: name,
        type: type,
        time: time,
        date: date,
        isDaily: isDaily
    };


    reminders.push(reminder);

    localStorage.setItem("reminders", JSON.stringify(reminders));

    displayReminders();


    // Clear form
    document.getElementById("medName").value = "";
    document.getElementById("medType").value = "";
    document.getElementById("hour").value = "";
    document.getElementById("minute").value = "";
    document.getElementById("date").value = "";
    document.getElementById("dailyCheck").checked = false;

    alert("Medicine reminder added successfully!");
}


// Format Time
function formatTime(time) {

    let [hour, minute] = time.split(":");

    hour = Number(hour);

    let ampm = hour >= 12 ? "PM" : "AM";

    hour = hour % 12 || 12;

    return hour + ":" + minute + " " + ampm;
}


// Display Reminders
function displayReminders() {

    let list = document.getElementById("list");

    if (!list) return;

    list.innerHTML = "";

    reminders.forEach((reminder) => {

        let li = document.createElement("li");

        li.innerHTML = `
            <strong>${reminder.name}</strong>
            (${reminder.type}) <br>

            ${reminder.isDaily
                ? "🔁 Daily"
                : "📅 " + reminder.date
            }

            <br>

            ⏰ ${formatTime(reminder.time)}

            <button type="button"
                onclick="deleteReminder(${reminder.id})">
                ❌
            </button>
        `;

        list.appendChild(li);
    });
}


// Delete Reminder
function deleteReminder(id) {

    reminders = reminders.filter(
        reminder => reminder.id !== id
    );

    localStorage.setItem("reminders", JSON.stringify(reminders));

    displayReminders();
}


// Stop Alarm Function
function stopAlarm() {

    let audio = document.getElementById("alarmSound");
    let button = document.getElementById("stopAlarmBtn");

    if (audio) {
        audio.pause();
        audio.currentTime = 0;
        audio.loop = false;
    }

    if (button) {
        button.style.display = "none";
    }
}


// Start Alarm Function
function startAlarm() {

    let audio = document.getElementById("alarmSound");
    let button = document.getElementById("stopAlarmBtn");

    if (!audio || !button) return;

    audio.loop = true;
    audio.currentTime = 0;

    audio.play()
        .then(() => {
            button.style.display = "inline-block";
        })
        .catch(error => {
            console.log("Alarm playback error:", error);
        });
}


// Check Reminders Every Second
setInterval(() => {

    let now = new Date();

    // Current local date
    let currentDate =
        now.getFullYear() + "-" +
        String(now.getMonth() + 1).padStart(2, "0") + "-" +
        String(now.getDate()).padStart(2, "0");

    // Current local time
    let currentTime =
        String(now.getHours()).padStart(2, "0") + ":" +
        String(now.getMinutes()).padStart(2, "0");


    reminders.forEach((reminder) => {

        let key = reminder.id + "-" + currentDate;

        if (
            reminder.time === currentTime &&
            (reminder.isDaily || reminder.date === currentDate) &&
            !triggered[key]
        ) {

            triggered[key] = true;


            // Browser Notification
            if (
                "Notification" in window &&
                Notification.permission === "granted"
            ) {

                new Notification("💊 Medicine Reminder", {
                    body: "Take your " +
                        reminder.type + ": " + reminder.name
                });

            }


            // Start Alarm
            startAlarm();

            console.log("Medicine reminder:", reminder.name);

        }

    });

}, 1000);


// Display saved reminders on page load
displayReminders();