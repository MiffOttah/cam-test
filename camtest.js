"use strict";

Element.prototype.createChild = function (type, attributes, text) {
  const c = document.createElement(type);

  if (attributes) {
    for (let i in attributes) c.setAttribute(i, attributes[i]);
  }

  if (text) {
    c.textContent = text;
  }

  this.appendChild(c);
  return c;
};

window.addEventListener("load", function () {
  const main = document.querySelector("main");
  const messageEl = document.getElementById("message");

  function message(text, className) {
    if (text) {
      messageEl.open = true;
      messageEl.className = className || "";
      messageEl.textContent = text;
    } else {
      messageEl.open = false;
    }
  }

  if (!this.window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    message("The webcam API is not avaialble.", "error");
    return;
  }

  const video = main.createChild("video");
  let started = false;

  function setupMultipleDevices(devices){
    let deviceIndex = 0;
    document.getElementById("toolbar").insertAdjacentHTML("beforeend", `
      <button type="button" id="btn-other" title="Change camera">
      <svg viewBox="0 0 24 24">
        <title>Change camera</title>
        <path
          d="M9.01894 9C9.00639 8.83498 9 8.66824 9 8.5C9 4.91015 11.9101 2 15.5 2C19.0899 2 22 4.91015 22 8.5C22 12.0899 19.0899 15 15.5 15C15.3318 15 15.165 14.9936 15 14.9811" />
        <path
          d="M8.5 22C4.91015 22 2 19.0899 2 15.5C2 11.9101 4.91015 9 8.5 9C12.0899 9 15 11.9101 15 15.5C15 19.0899 12.0899 22 8.5 22Z" />
        <path d="M22 17C22 18.6569 20.6569 20 19 20H17M17 20L19 18M17 20L19 22" />
        <path d="M2 7C2 5.34315 3.34315 4 5 4H7M7 4L5 6M7 4L5 2" />
      </svg>
    </button>`);

    document.getElementById("btn-other").addEventListener("click", async function(){
      deviceIndex++;
      if (deviceIndex >= devices.length) deviceIndex = 0;
      console.log("device index %o >= %o = %o", deviceIndex, devices.length, devices[deviceIndex]);

      video.pause();
      message("Camera: " + devices[deviceIndex].label);
      const dev = await navigator.mediaDevices.getUserMedia({ video: { deviceId: devices[deviceIndex].deviceId }, audio: false });
      video.srcObject = dev;
      video.play();
    });
  }

  messageEl.addEventListener("click", function () {
    if (!started) {
      started = true;

      navigator.mediaDevices
        .getUserMedia({ video: true, audio: false })
        .then(async (stream) => {
          video.srcObject = stream;
          video.play();

          navigator.mediaDevices.enumerateDevices().then((devices) => {
            devices = devices.filter(x => x.kind === "videoinput");
            console.log("devices: %o", devices);
            if (devices.length > 1){
              setupMultipleDevices(devices);
            }
          });

          document.getElementById("toolbar").classList.add("playing");
          message(null);
        })
        .catch((err) => {
          message("An error occured: " + err, "error");
        });
    }
  });

  video.addEventListener("click", function () {
    document.getElementById("toolbar").open = !document.getElementById("toolbar").open;
  });

  let lastBlobUrl = null;
  let mirroring = false;

  document.getElementById("btn-camera").addEventListener("click", async function () {
    if (lastBlobUrl) {
      URL.revokeObjectURL(lastBlobUrl);
      lastBlobUrl = null;
    }

    const canvas = new OffscreenCanvas(video.videoWidth, video.videoHeight);
    const context = canvas.getContext("2d");
    if (mirroring) context.scale(-1, 1);
    context.drawImage(video, mirroring ? -video.videoWidth : 0, 0, video.videoWidth, video.videoHeight);

    const blob = await canvas.convertToBlob({ "type": "image/jpeg" });
    lastBlobUrl = URL.createObjectURL(blob);
    window.open(lastBlobUrl);
  });

  document.getElementById("btn-mirror").addEventListener("click", function () {
    mirroring = !mirroring;
    video.classList.toggle("mirror", mirroring);
  });

  this.document.getElementById("btn-information").addEventListener("click", function(){
    document.getElementById("information").showModal();
  });

  message("Click here to begin.", "clickable");
});
