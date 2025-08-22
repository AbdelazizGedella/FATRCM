// log.js
document.addEventListener("DOMContentLoaded", () => {
  const fileInput = document.getElementById("fileInput"); // Services
  const uploadConsumables = document.getElementById("uploadConsumablesFile"); // Consumables
  const logBox = document.getElementById("logBox");

  function logMessage(msg) {
    if (!logBox) return;
    const p = document.createElement("p");
    p.textContent = msg;
    logBox.appendChild(p);
    logBox.scrollTop = logBox.scrollHeight;
  }

  function handleExcelUpload(file, targetVarName, label) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: "array" });

      // أول شيت فقط
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];

      // تحويل البيانات إلى JSON
      const rows = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

      // تخزين عالمي
      window[targetVarName] = rows;

      logMessage(`✅ ${label} uploaded successfully! Rows: ${rows.length}`);

      // عرض أسماء الأعمدة
      const headers = Object.keys(rows[0] || {});
      logMessage(`📑 Columns in ${label}: ${headers.join(" | ")}`);

      // تحديث المتغيرات العامة لكل الموديولات (Compatibility)
      if (label.toLowerCase().includes("procedures") || label.toLowerCase().includes("service")) {
        window.allData = rows;
      } else if (label.toLowerCase().includes("consumables")) {
        window.consumablesData = rows;
      }
    };
    reader.readAsArrayBuffer(file);
  }

  // رفع ملف Services / Procedures
  if (fileInput) {
    fileInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (file) handleExcelUpload(file, "excelData", "Procedures.xlsx");
    });
  }

  // رفع ملف Consumables
  if (uploadConsumables) {
    uploadConsumables.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (file) handleExcelUpload(file, "consumablesData", "Consumables.xlsx");
    });
  }
});
