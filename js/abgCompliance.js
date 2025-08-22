// abgCompliance.js
document.addEventListener("DOMContentLoaded", () => {
  const openBtn = document.getElementById("openABGModule");
  const abgModule = document.getElementById("abgModule");
  const backBtn = document.getElementById("backFromABG");
  const contentArea = document.getElementById("abgContent");
  const modal = document.getElementById("chartModal");
  const closeModal = document.getElementById("closeModal");
  const screenshotBtn = document.getElementById("screenshotBtn");

  if (!openBtn || !abgModule || !backBtn || !contentArea) return;

  // فتح الموديول
  openBtn.addEventListener("click", () => {
    if (!window.allData || !window.consumablesData) {
      return alert("⚠️ Please upload both Service and Consumables Excel files first.");
    }
    abgModule.classList.remove("hidden");
    showABGCheckup();
  });

  backBtn.addEventListener("click", () => {
    abgModule.classList.add("hidden");
  });

  function excelDateToJSDate(serial) {
    if (!serial) return "-";
    const utc_days = Math.floor(serial - 25569);
    const utc_value = utc_days * 86400;
    const date_info = new Date(utc_value * 1000);
    const yyyy = date_info.getFullYear();
    const mm = String(date_info.getMonth() + 1).padStart(2, "0");
    const dd = String(date_info.getDate()).padStart(2, "0");
    return `${yyyy}/${mm}/${dd}`;
  }

  function showABGCheckup() {
    contentArea.innerHTML = "";

    if (!window.selectedPatient || !window.selectedPatient.Medno) {
      contentArea.innerHTML = `<p class="text-red-400">⚠️ Please select a patient first from search.</p>`;
      return;
    }

    const patientKey = `${window.selectedPatient.Patname} - ${window.selectedPatient.Medno}`;
    const wrapper = document.createElement("div");
    wrapper.classList.add("bg-gray-700", "rounded-lg", "mb-3", "p-2");

    // ---------------------------
    // خدمات ABG
    // ---------------------------
    const abgCodes = ["3130012", "3130089", "3130030", "3330039"];
    const abgServices = window.allData.filter(r =>
      (abgCodes.includes(String(r["Proc"])) || abgCodes.includes(String(r["Procn"]))) &&
      String(r.Medno) === String(window.selectedPatient.Medno)
    );

    if (abgServices.length > 0) {
      const totalQty = abgServices.reduce((s, r) => s + (Number(r.Qty) || 0), 0);
      const header = document.createElement("div");
      header.classList.add("font-semibold", "mb-2");
      header.textContent = `🫁 ${patientKey} | Total Qty: ${totalQty}`;
      wrapper.appendChild(header);

      const subList = document.createElement("ul");
      subList.classList.add("ml-4", "mt-2", "text-sm", "text-gray-300");

      abgServices.forEach((r, idx) => {
        const serviceDate = excelDateToJSDate(r["Service"]);
        const doctorName = r["Doctor Name"] || r["Doctor"];
        const procName = r["Procn"] || "Unknown Procedure";

        const li = document.createElement("li");
        li.innerHTML = `${idx + 1}. ${serviceDate} | 🧪 ${procName} | Qty: ${r.Qty} | 👨‍⚕️ ${doctorName || ""}`;
        li.addEventListener("click", () => showABGModal(patientKey, r, abgServices));
        subList.appendChild(li);
      });

      wrapper.appendChild(subList);
    } else {
      const noServices = document.createElement("p");
      noServices.classList.add("text-yellow-400", "mt-2");
      noServices.textContent = "❌ No ABG services found for this patient.";
      wrapper.appendChild(noServices);
    }

    // ---------------------------
    // سرنجات ABG
    // ---------------------------
    const syringeCode = "20130060000100";
    const syringeData = window.consumablesData.filter(r => {
      const mednoMatch = String(r["Patient Code"]) === String(window.selectedPatient.Medno);
      const codeVal = String(r["GenericCode"] || "").trim();
      const codeMatch = codeVal === syringeCode;
      return mednoMatch && codeMatch;
    });

    if (syringeData.length > 0) {
      const syringeHeader = document.createElement("div");
      syringeHeader.classList.add("font-semibold", "mt-4");
      syringeHeader.textContent = `💉 ABG Syringes Usage`;
      wrapper.appendChild(syringeHeader);

      const table = document.createElement("table");
      table.classList.add("w-full", "text-sm", "text-gray-300", "mt-2", "border", "border-gray-600");

      const thead = document.createElement("thead");
      thead.innerHTML = `
        <tr class="bg-gray-800 text-gray-200">
          <th class="px-2 py-1">Date</th>
          <th class="px-2 py-1">IssuedQty</th>
          <th class="px-2 py-1">UnchargedQty</th>
          <th class="px-2 py-1">EmpName</th>
        </tr>`;
      table.appendChild(thead);

      const tbody = document.createElement("tbody");
      let totalIssued = 0;
      let totalUncharged = 0;

      syringeData.forEach(r => {
        const serviceDate = excelDateToJSDate(r["Service Date"]);
        const issued = Number(r["IssuedQty"] || 0);
        const uncharged = Number(r["UnchargedQty"] || 0);
        totalIssued += issued;
        totalUncharged += uncharged;
        const empName = r["EmpName"] || "";

        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td class="px-2 py-1">${serviceDate}</td>
          <td class="px-2 py-1 text-center">${issued}</td>
          <td class="px-2 py-1 text-center">${uncharged}</td>
          <td class="px-2 py-1">${empName}</td>
        `;
        tbody.appendChild(tr);
      });

      table.appendChild(tbody);
      wrapper.appendChild(table);

      const totalDiv = document.createElement("div");
      totalDiv.classList.add("font-semibold", "mt-2");
      totalDiv.textContent = `Total IssuedQty: ${totalIssued} | Total UnchargedQty: ${totalUncharged}`;
      wrapper.appendChild(totalDiv);

      // زر Export
      const exportBtn = document.createElement("button");
      exportBtn.classList.add("mt-2", "px-3", "py-1", "bg-blue-600", "text-white", "rounded");
      exportBtn.textContent = "📥 Export ABG Syringes to Excel";
      exportBtn.addEventListener("click", () => {
        const wb = XLSX.utils.book_new();
        const wsData = [["Date", "IssuedQty", "UnchargedQty", "EmpName"]];
        syringeData.forEach(r => {
          const serviceDate = excelDateToJSDate(r["Service Date"]);
          const issued = Number(r["IssuedQty"] || 0);
          const uncharged = Number(r["UnchargedQty"] || 0);
          const empName = r["EmpName"] || "";
          wsData.push([serviceDate, issued, uncharged, empName]);
        });
        const ws = XLSX.utils.aoa_to_sheet(wsData);
        XLSX.utils.book_append_sheet(wb, ws, "ABG Syringes");
        XLSX.writeFile(wb, `ABG_Syringes_${window.selectedPatient.Medno}.xlsx`);
      });
      wrapper.appendChild(exportBtn);

// ---------------------------
// 📊 #Analyses (Daily Qty)
// ---------------------------
const analysesDiv = document.createElement("div");
analysesDiv.classList.add("mt-4");

const analysesHeader = document.createElement("div");
analysesHeader.classList.add("font-semibold");
analysesHeader.textContent = "📊 #Analyses (Daily Qty)";
analysesDiv.appendChild(analysesHeader);

// تجميع البيانات حسب التاريخ للسيرنجات
const dailyMap = {};
syringeData.forEach(r => {
  const date = excelDateToJSDate(r["Service Date"]);
  const issued = Number(r["IssuedQty"] || 0);
  const uncharged = Number(r["UnchargedQty"] || 0);
  if (!dailyMap[date]) dailyMap[date] = { issued: 0, uncharged: 0, analysesQty: 0 };
  dailyMap[date].issued += issued;
  dailyMap[date].uncharged += uncharged;
});

// تجميع بيانات التحاليل (Qty) حسب اليوم
abgServices.forEach(r => {
  const date = excelDateToJSDate(r["Service"]);
  const qty = Number(r.Qty || 0);
  if (!dailyMap[date]) dailyMap[date] = { issued: 0, uncharged: 0, analysesQty: 0 };
  dailyMap[date].analysesQty += qty;
});

// إنشاء جدول العرض
const dailyTable = document.createElement("table");
dailyTable.classList.add("w-full", "text-sm", "text-gray-300", "mt-2", "border", "border-gray-600");

const dtHead = document.createElement("thead");
dtHead.innerHTML = `
  <tr class="bg-gray-800 text-gray-200">
    <th class="px-2 py-1">Date</th>
    <th class="px-2 py-1">Total IssuedQty</th>
    <th class="px-2 py-1">Total UnchargedQty</th>
    <th class="px-2 py-1"># Analyses</th>
    <th class="px-2 py-1">Trend</th>
  </tr>`;
dailyTable.appendChild(dtHead);

const dtBody = document.createElement("tbody");
const dates = Object.keys(dailyMap).sort();
let prevIssued = null;

dates.forEach(date => {
  const data = dailyMap[date];
  let trend = "🟢 ~";
  if (prevIssued !== null) {
    if (data.issued > prevIssued) trend = "🔺 Up";
    else if (data.issued < prevIssued) trend = "🔻 Down";
  }
  prevIssued = data.issued;

  const tr = document.createElement("tr");
  tr.innerHTML = `
    <td class="px-2 py-1">${date}</td>
    <td class="px-2 py-1 text-center">${data.issued}</td>
    <td class="px-2 py-1 text-center">${data.uncharged}</td>
    <td class="px-2 py-1 text-center">${data.analysesQty}</td>
    <td class="px-2 py-1 text-center">${trend}</td>
  `;
  dtBody.appendChild(tr);
});

dailyTable.appendChild(dtBody);
analysesDiv.appendChild(dailyTable);
wrapper.appendChild(analysesDiv);

    } else {
      const noSyringe = document.createElement("p");
      noSyringe.classList.add("text-gray-400", "mt-2");
      noSyringe.textContent = "❌ No ABG syringes recorded for this patient.";
      wrapper.appendChild(noSyringe);
    }

    contentArea.appendChild(wrapper);
  }

  function showABGModal(patientKey, row, allRows) {
    modal.classList.remove("hidden");
    document.getElementById("modalPatientName").textContent = patientKey;

    const serviceLabel = row["Procn"] || row["Proc"] || "ABG Service";
    document.getElementById("modalGenericName").textContent = serviceLabel;
    document.getElementById("modalIssuedQty").textContent = row.Qty;

    const avgQty = allRows.reduce((s, r) => s + (Number(r.Qty) || 0), 0) / allRows.length;
    const perc = avgQty === 0 ? 0 : (((row.Qty - avgQty) / avgQty) * 100).toFixed(1);

    let statusIcon = "🟢 ~";
    if (perc > 10) statusIcon = `🔺 +${perc}%`;
    else if (perc < -10) statusIcon = `🔻 ${perc}%`;

    document.getElementById("modalAvgConsumption").innerHTML =
      `<strong>Average Qty: ${avgQty.toFixed(1)} | ${statusIcon}</strong>`;

    const tbody = document.getElementById("modalHistory");
    tbody.innerHTML = "";
    allRows.forEach(r => {
      const percRow = avgQty === 0 ? 0 : (((r.Qty - avgQty) / avgQty) * 100).toFixed(1);
      const serviceDate = excelDateToJSDate(r["Service"]);
      const doctorName = r["Doctor Name"] || r["Doctor"];
      const procName = r["Procn"] || "Unknown Procedure";

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td class="px-2 py-1">${serviceDate}</td>
        <td class="px-2 py-1">${procName}</td>
        <td class="px-2 py-1">${doctorName || ""}</td>
        <td class="px-2 py-1 text-center">${r.Qty || 0}</td>
        <td class="px-2 py-1">${percRow}%</td>
        <td class="px-2 py-1">${r.SectionDesc || ""}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  closeModal.addEventListener("click", () => modal.classList.add("hidden"));
  screenshotBtn.addEventListener("click", () => {
    html2canvas(modal.querySelector("div.bg-gray-800")).then(canvas => {
      const link = document.createElement("a");
      link.download = `ABG_${new Date().toISOString().split("T")[0]}.jpg`;
      link.href = canvas.toDataURL("image/jpeg", 1.0);
      link.click();
    });
  });
});
