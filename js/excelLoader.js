// excelLoader.js
let excelData = []; // بيانات Excel shared بين الموديولات

document.addEventListener("DOMContentLoaded", () => {
  const fileInput = document.getElementById("fileInput");
  const fileFeedback = document.getElementById("fileFeedback");
  const fileInputContainer = document.getElementById("fileInputContainer");

fileInput.addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    const data = new Uint8Array(e.target.result);
    const workbook = XLSX.read(data, { type: "array" });
    
    // أول شيت
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

    // Notification
    fileFeedback.textContent = "✅ File uploaded successfully!";
    fileFeedback.classList.remove("hidden");

    // Columns + Rows
    const headers = jsonData[0];
    const numRows = jsonData.length - 1;

    excelData = XLSX.utils.sheet_to_json(worksheet); // البيانات جاهزة للاستخدام لاحقًا

    // Show columns in log
    const fileLog = document.getElementById("fileLog");
    fileLog.innerHTML = `<strong>Columns in file:</strong><br>${headers.join(", ")}`;
    fileLog.classList.remove("hidden");
  };
  reader.readAsArrayBuffer(file);
});
});


// بعد تحويل jsonData
excelData = XLSX.utils.sheet_to_json(worksheet); // بيانات الخدمة
window.allData = excelData; // تعريفها عالمياً للوصول من أي موديول



document.getElementById("uploadConsumablesFile").addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    const data = new Uint8Array(e.target.result);
    const workbook = XLSX.read(data, { type: "array" });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet);

    window.consumablesData = jsonData; // بيانات المستلزمات عالمياً
    document.getElementById("logBox").innerHTML += `<p>✅ Consumables uploaded successfully.</p>`;
  };
  reader.readAsArrayBuffer(file);
});
