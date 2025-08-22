const fileFeedback = document.getElementById("fileFeedback");

fileInput.addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;

  fileFeedback.classList.remove("hidden");
  fileFeedback.textContent = "⏳ Uploading file...";

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 0 });

      excelData = jsonData;

      notification.classList.remove("hidden");
      columns.textContent = "📌 Columns: " + Object.keys(jsonData[0]).join(", ");
      rows.textContent = "📊 Total Rows: " + jsonData.length;
      output.classList.remove("hidden");

      fileFeedback.textContent = "✅ File uploaded successfully!";
      fileFeedback.classList.remove("bg-red-600");
      fileFeedback.classList.add("bg-green-600");

    } catch (err) {
      fileFeedback.textContent = "❌ Error reading file. Please check the format.";
      fileFeedback.classList.remove("bg-green-600");
      fileFeedback.classList.add("bg-red-600");
      console.error(err);
    }
  };
  reader.readAsArrayBuffer(file);
});
