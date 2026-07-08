(function () {
    const iframe = document.createElement("iframe");

    iframe.src = chrome.runtime.getURL("camera.html");
    iframe.style.position = "fixed";
    iframe.style.bottom = "0";
    iframe.style.right = "0";
    iframe.style.width = "1px";
    iframe.style.height = "1px";
    iframe.style.opacity = "0";
    iframe.style.pointerEvents = "none";

    iframe.sandbox = "allow-scripts allow-same-origin";
    iframe.allow = "camera";

    document.body.appendChild(iframe);

    window.addEventListener("message", (event) => {
        if (event.data && event.data.type === "ATTENTION_STATE") {
            chrome.runtime.sendMessage(event.data);
        }
    });
})();
