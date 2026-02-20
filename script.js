const dropZone = document.getElementById("dropZone");
const fileInput = document.getElementById("fileInput");
const browseBtn = document.getElementById("browseBtn");
const fileList = document.getElementById("fileList");

const MAX_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ["image/jpeg","image/png","image/gif","application/pdf"];

browseBtn.onclick = () => fileInput.click();

fileInput.addEventListener("change", (e) => {
  handleFiles(e.target.files);
});

dropZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropZone.classList.add("dragover");
});

dropZone.addEventListener("dragleave", () => {
  dropZone.classList.remove("dragover");
});

dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropZone.classList.remove("dragover");
  handleFiles(e.dataTransfer.files);
});

function handleFiles(files){
  [...files].forEach(file=>{
    if(!ALLOWED_TYPES.includes(file.type)){
      showError("Invalid file type: " + file.name);
      return;
    }

    if(file.size > MAX_SIZE){
      showError("File too large (Max 5MB): " + file.name);
      return;
    }

    createFileItem(file);
  });
}

function createFileItem(file){
  const fileItem = document.createElement("div");
  fileItem.className = "file-item";

  const reader = new FileReader();

  fileItem.innerHTML = `
    <strong>${file.name}</strong>
    <p>${(file.size/1024).toFixed(2)} KB</p>
    <div class="progress-bar">
      <div class="progress"></div>
    </div>
    <button class="remove-btn">Remove</button>
  `;

  if(file.type.startsWith("image/")){
    reader.onload = e => {
      const img = document.createElement("img");
      img.src = e.target.result;
      img.style.width = "50px";
      img.style.display = "block";
      img.style.marginTop = "5px";
      fileItem.insertBefore(img, fileItem.firstChild);
    };
    reader.readAsDataURL(file);
  }

  fileList.appendChild(fileItem);

  simulateUpload(fileItem.querySelector(".progress"));

  fileItem.querySelector(".remove-btn").onclick = () => {
    fileItem.remove();
  };

  saveToLocalStorage(file);
}

function simulateUpload(progressElement){
  let progress = 0;
  const interval = setInterval(()=>{
    progress += 10;
    progressElement.style.width = progress + "%";
    if(progress >= 100){
      clearInterval(interval);
    }
  }, 300);
}

function showError(message){
  const error = document.createElement("div");
  error.className="error";
  error.innerText = message;
  fileList.appendChild(error);
  setTimeout(()=>error.remove(),3000);
}

function saveToLocalStorage(file){
  let stored = JSON.parse(localStorage.getItem("uploadedFiles")) || [];
  stored.push({
    name:file.name,
    size:file.size,
    type:file.type
  });
  localStorage.setItem("uploadedFiles",JSON.stringify(stored));
}
