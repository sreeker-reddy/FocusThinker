function updateUI(state) {
    const stateEl = document.getElementById("state");
    const reasonEl = document.getElementById("reason");
    const yawEl = document.getElementById("yaw");
    const pitchEl = document.getElementById("pitch");
    const timeEl = document.getElementById("time");

    if (!state || state.looking === null) {
        stateEl.textContent = "Not started";
        stateEl.style.color = "#ccc";
        reasonEl.textContent = "—";
        yawEl.textContent = "0°";
        pitchEl.textContent = "0°";
        timeEl.textContent = "—";
        return;
    }

    if (state.looking) {
        stateEl.textContent = "Looking at screen";
        stateEl.style.color = "#4caf50";
    } else {
        stateEl.textContent = "Not looking at screen";
        stateEl.style.color = "#f44336";
    }

    reasonEl.textContent = state.reason;
    yawEl.textContent = `${state.yaw.toFixed(1)}°`;
    pitchEl.textContent = `${state.pitch.toFixed(1)}°`;
    timeEl.textContent = new Date(state.timestamp).toLocaleTimeString();
}

function refresh() {
    chrome.storage.local.get("lastState", (data) => {
        updateUI(data.lastState);
    });
}

document.getElementById("refresh").addEventListener("click", refresh);
document.addEventListener("DOMContentLoaded", refresh);
