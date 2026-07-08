let lastState = {
    looking: null,
    reason: "not started",
    yaw: 0,
    pitch: 0,
    timestamp: null
};

chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === "ATTENTION_STATE") {
        lastState = {
            looking: msg.looking,
            reason: msg.reason,
            yaw: msg.yaw,
            pitch: msg.pitch,
            timestamp: Date.now()
        };

        chrome.storage.local.set({ lastState });
    }
});
