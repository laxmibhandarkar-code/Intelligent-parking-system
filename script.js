
document.addEventListener("DOMContentLoaded", function () {

    const slots = document.querySelectorAll(".slot");
    const availableCount = document.getElementById("available-count");
    const occupiedCount = document.getElementById("occupied-count");
    const totalCount = document.getElementById("total-count");

    const selectedSlotText = document.getElementById("selected-slot");
    const nameInput = document.getElementById("user-name");
    const vehicleInput = document.getElementById("vehicle-number");
    const bookButton = document.getElementById("book-button");
    const cancelButton = document.getElementById("cancel-button");
    const message = document.getElementById("booking-message");
    const historyBody = document.getElementById("history-body");
    const viewButton = document.getElementById("view-slots");

    let selectedSlot = null;

    let bookings = JSON.parse(localStorage.getItem("parkingBookings")) || {};
    let history = JSON.parse(localStorage.getItem("parkingHistory")) || [];

    // Restore saved bookings
    slots.forEach(function (slot) {
        const number = slot.dataset.slot;

        if (bookings[number]) {
            slot.classList.remove("available");
            slot.classList.add("occupied");
        }
    });

    // Update dashboard counts
    function updateCounts() {
        let available = 0;
        let occupied = 0;

        slots.forEach(function (slot) {
            if (slot.classList.contains("available")) {
                available++;
            } else {
                occupied++;
            }
        });

        availableCount.textContent = available;
        occupiedCount.textContent = occupied;
        totalCount.textContent = slots.length;
    }

    // Save data
    function saveData() {
        localStorage.setItem("parkingBookings", JSON.stringify(bookings));
        localStorage.setItem("parkingHistory", JSON.stringify(history));
    }

    // Format date and time
    function getCurrentDateTime() {
        return new Date().toLocaleString();
    }

    // Display booking history
    function updateHistory() {
        historyBody.innerHTML = "";

        if (history.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 6;
            cell.textContent = "No booking history available";

            row.appendChild(cell);
            historyBody.appendChild(row);
            return;
        }

        history.forEach(function (item) {
            const row = document.createElement("tr");

            const values = [
                "Slot " + item.slot,
                item.name,
                item.vehicle,
                item.date,
                item.action,
                item.actionTime
            ];

            values.forEach(function (value) {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            historyBody.appendChild(row);
        });
    }

    // Select parking slot
    slots.forEach(function (slot) {
        slot.addEventListener("click", function () {
            selectedSlot = slot.dataset.slot;

            selectedSlotText.textContent = "Slot " + selectedSlot;

            slots.forEach(function (item) {
                item.style.outline = "none";
            });

            slot.style.outline = "3px solid #123b70";

            if (bookings[selectedSlot]) {
                message.textContent = "This slot is already booked.";
                message.style.color = "red";
            } else {
                message.textContent = "Available slot selected.";
                message.style.color = "green";
            }
        });
    });

    // Book parking slot
    bookButton.addEventListener("click", function () {

        if (!selectedSlot) {
            message.textContent = "Please select a parking slot first.";
            message.style.color = "red";
            return;
        }

        if (bookings[selectedSlot]) {
            message.textContent = "This slot is already booked.";
            message.style.color = "red";
            return;
        }

        const name = nameInput.value.trim();
        const vehicle = vehicleInput.value.trim();

        if (!name || !vehicle) {
            message.textContent = "Please enter your name and vehicle number.";
            message.style.color = "red";
            return;
        }

        const dateTime = getCurrentDateTime();

        bookings[selectedSlot] = {
            name: name,
            vehicle: vehicle,
            date: dateTime
        };

        history.push({
            slot: selectedSlot,
            name: name,
            vehicle: vehicle,
            date: dateTime,
            action: "Booked",
            actionTime: dateTime
        });

        const slot = document.querySelector(
            '.slot[data-slot="' + selectedSlot + '"]'
        );

        slot.classList.remove("available");
        slot.classList.add("occupied");

        saveData();
        updateCounts();
        updateHistory();

        message.textContent = "Slot " + selectedSlot + " booked successfully!";
        message.style.color = "green";

        nameInput.value = "";
        vehicleInput.value = "";
    });

    // Cancel booking
    cancelButton.addEventListener("click", function () {

        if (!selectedSlot) {
            message.textContent = "Please select a slot first.";
            message.style.color = "red";
            return;
        }

        if (!bookings[selectedSlot]) {
            message.textContent = "This slot does not have a booking.";
            message.style.color = "red";
            return;
        }

        const booking = bookings[selectedSlot];
        const dateTime = getCurrentDateTime();

        history.push({
            slot: selectedSlot,
            name: booking.name,
            vehicle: booking.vehicle,
            date: booking.date || "Not available",
            action: "Cancelled",
            actionTime: dateTime
        });

        delete bookings[selectedSlot];

        const slot = document.querySelector(
            '.slot[data-slot="' + selectedSlot + '"]'
        );

        slot.classList.remove("occupied");
        slot.classList.add("available");

        saveData();
        updateCounts();
        updateHistory();

        message.textContent = "Booking cancelled successfully!";
        message.style.color = "green";
    });

    // View parking slots
    viewButton.addEventListener("click", function () {
        document.getElementById("parking-section").scrollIntoView({
            behavior: "smooth"
        });
    });

    // Initial setup
    updateCounts();
    updateHistory();

});
