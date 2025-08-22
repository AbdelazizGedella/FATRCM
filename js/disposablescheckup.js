document.addEventListener("DOMContentLoaded", () => {
  const openBtn = document.getElementById("openDisposablesModule");
  const mainMenu = document.getElementById("mainMenu");
  const moduleDiv = document.getElementById("disposablesModule");
  const backBtn = document.getElementById("backFromDisposables");
  const contentArea = document.getElementById("disposablesContent");

  if (!openBtn || !moduleDiv || !backBtn || !contentArea) {
    console.error("Disposables module elements not found!");
    return;
  }

  // فتح الموديول
openBtn.addEventListener("click", () => {
  if (!window.selectedPatient) {
    return alert("Please select a patient first!");
  }
  mainMenu.classList.add("hidden");
  moduleDiv.classList.remove("hidden");

  showDisposablesCheckup(window.selectedPatient);
});


  // زر الرجوع
  backBtn.addEventListener("click", () => {
    moduleDiv.classList.add("hidden");
    mainMenu.classList.remove("hidden");
  });

  // تحويل تاريخ Excel إلى JS Date
window.excelDateToJSDate = function(serial) {
  if (!serial) return "-";
  const utc_days = Math.floor(serial - 25569);
  const utc_value = utc_days * 86400;
  const date_info = new Date(utc_value * 1000);
  const yyyy = date_info.getFullYear();
  const mm = String(date_info.getMonth() + 1).padStart(2, "0");
  const dd = String(date_info.getDate()).padStart(2, "0");
  return `${yyyy}/${mm}/${dd}`;
};


  // ✅ دالة التصدير
  function exportGenericToExcel(genericKey, rows) {
    const exportData = rows.map((row) => ({
      "Service Date": excelDateToJSDate(row["Service Date"]),
      "Issued Qty": row.IssuedQty || 0,
      "Uncharged Qty": row.UnchargedQty || 0,
      "Staff": row.EmpName,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Disposables");

    XLSX.writeFile(workbook, `${genericKey}_Disposables.xlsx`);
  }

  // الدالة الرئيسية
  window.showDisposablesCheckup = function (patient) {
    
    contentArea.innerHTML = "";

    // بطاقة المريض
    const patientCard = document.createElement("div");
    patientCard.classList.add("bg-blue-500", "text-white", "p-4", "rounded-lg", "mb-4");
    patientCard.innerHTML = `<h2 class="font-bold text-lg">${patient.Patname}</h2>
                             <p>Medno: ${patient.Medno}</p>`;
    contentArea.appendChild(patientCard);

    if (!window.consumablesData) {
      contentArea.innerHTML += `<p class="text-red-400">⚠️ Please upload Consumables.xlsx first!</p>`;
      return;
    }

    // فلترة البيانات حسب المريض
    const patientConsumables = window.consumablesData.filter(
      (row) => row.PatientEname === patient.Patname || row["Patient Code"] == patient.Medno
    );

    if (patientConsumables.length === 0) {
      contentArea.innerHTML += `<p class="text-yellow-400">❌ No disposables found for this patient.</p>`;
      return;
    }

    // تجميع حسب GenericCode + GenericName
    const genericsMap = {};
    patientConsumables.forEach((row) => {
      const key = `${row.GenericCode} - ${row.GenericName}`;
      if (!genericsMap[key]) {
        genericsMap[key] = [];
      }
      genericsMap[key].push(row);
    });

    // عرض الـ Generics
    Object.keys(genericsMap).forEach((genericKey) => {
      const div = document.createElement("div");
      div.classList.add("bg-gray-700", "rounded-lg", "mb-2", "p-2", "flex", "flex-col");

      const filtered = genericsMap[genericKey];

      // مجموع الكميات
      const totalIssued = filtered.reduce((sum, r) => sum + (Number(r.IssuedQty) || 0), 0);
      const totalUncharged = filtered.reduce((sum, r) => sum + (Number(r.UnchargedQty) || 0), 0);

const header = document.createElement("div");
header.classList.add("cursor-pointer", "hover:text-blue-300", "font-semibold");

header.innerHTML = `
  <span>📦 <strong>${genericKey}</strong> <br> <span class="text-yellow-400"> Count: ${filtered.length} | Total Issued: ${totalIssued} | Total Uncharged: ${totalUncharged}</span></span>
  <button class="chart-btn bg-green-600 hover:bg-green-700 text-white text-xs px-2 py-1 rounded ml-2">📊 Chart</button>
  <button class="trend-btn bg-purple-600 hover:bg-purple-700 text-white text-xs px-2 py-1 rounded ml-1">📈 Trend</button>
  <button class="export-btn bg-blue-600 hover:bg-blue-700 text-white text-xs px-2 py-1 rounded ml-2">📥 Export</button>
`;


      div.appendChild(header);

      // Export
header.querySelector(".export-btn").addEventListener("click", (e) => {
  e.stopPropagation();
  exportGenericToExcel(genericKey, filtered);
});

// Chart
header.querySelector(".chart-btn").addEventListener("click", (e) => {
  e.stopPropagation();
  drawChart(filtered, genericKey, "bar");
});

header.querySelector(".trend-btn").addEventListener("click", (e) => {
  e.stopPropagation();
  drawChart(filtered, genericKey, "line");
});



      // Sub list
      const subList = document.createElement("ul");
      subList.classList.add("ml-4", "mt-1", "hidden", "text-sm", "text-gray-300");


      const avgIssued = filtered.reduce((sum, r) => sum + (Number(r.IssuedQty) || 0), 0) / filtered.length;
const avgUncharged = filtered.reduce((sum, r) => sum + (Number(r.UnchargedQty) || 0), 0) / filtered.length;

const avgDiv = document.createElement("div");
avgDiv.classList.add("ml-4", "mb-1", "text-sm", "text-gray-300");
avgDiv.innerHTML = `<strong>Avg Issued: ${avgIssued.toFixed(1)} | Avg Uncharged: ${avgUncharged.toFixed(1)}</strong>`;
div.appendChild(avgDiv);



filtered.forEach((row, index) => {
  const issued = Number(row.IssuedQty) || 0;
  const uncharged = Number(row.UnchargedQty) || 0;

  // حساب الفرق بالنسبة للمتوسط
  const diffIssued = issued - avgIssued;
  const diffUncharged = uncharged - avgUncharged;

  function getIndicator(diff, avg) {
    if (avg === 0) return `<span class="text-green-500">~</span>`;
    const perc = ((diff / avg) * 100).toFixed(0);
    if (diff > avg * 0.05) return `<span class="text-red-500">🔺 (${perc}%)</span>`;
    if (diff < -avg * 0.05) return `<span class="text-yellow-300">🔻 (${perc}%)</span>`;
    return `<span class="text-green-500">~</span>`;
  }

  const issuedIndicator = getIndicator(diffIssued, avgIssued);
  const unchargedIndicator = getIndicator(diffUncharged, avgUncharged);

  const li = document.createElement("li");
  li.innerHTML = `${index + 1}. ${excelDateToJSDate(row["Service Date"])} | 
                  Issued: ${issued} ${issuedIndicator} | 
                  Uncharged: ${uncharged} ${unchargedIndicator} | 👨‍⚕️ ${row.EmpName}`;
  subList.appendChild(li);
});

      div.appendChild(subList);

      // Expand/Collapse
      header.querySelector("span").addEventListener("click", () => subList.classList.toggle("hidden"));

      // Export button
      const exportBtn = header.querySelector(".export-btn");
      exportBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        exportGenericToExcel(genericKey, filtered);
      });

      contentArea.appendChild(div);
    });
  };
});



function drawChart(filtered, genericKey, type = "bar") {
  const chartCanvas = document.getElementById("genericChart");
  if (!chartCanvas) return console.error("Canvas not found!");

  const labels = filtered.map(r => excelDateToJSDate(r["Service Date"]));
  const dataIssued = filtered.map(r => Number(r.IssuedQty) || 0);

  // حساب المتوسط
  const avgIssued = dataIssued.reduce((a,b)=>a+b,0)/dataIssued.length;

  // destroy previous chart
  if (window.chartInstance) window.chartInstance.destroy();

  window.chartInstance = new Chart(chartCanvas, {
    type: type,
    data: {
      labels: labels,
      datasets: [{
        label: 'Issued Qty',
        data: dataIssued,
        backgroundColor: 'rgba(255, 206, 86, 0.7)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: true },
        title: { display: true, text: `${type === "line" ? "📈" : "📊"} ${genericKey} - Issued Qty` },
        tooltip: { enabled: false } // نلغي tooltip الأصلي
      },
      scales: { y: { beginAtZero: true } },
      onClick: (evt, elements) => {
        if (!elements.length) return;
        const index = elements[0].index;
        const row = filtered[index];
        showConsumableModal(row, filtered, genericKey, avgIssued);
      }
    }
  });

  // إضافة العلامات فوق الأعمدة
  window.chartInstance.data.datasets[0].data.forEach((value, i) => {
    const diffPerc = ((value - avgIssued)/avgIssued*100).toFixed(0);
    const label = diffPerc > 5 ? "🔺" : (diffPerc < -5 ? "🔻" : "➖");
    const meta = window.chartInstance.getDatasetMeta(0);
    const point = meta.data[i];
    if(point) {
      const ctx = chartCanvas.getContext('2d');
      ctx.save();
      ctx.fillStyle = 'white';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(label, point.x, point.y - 10);
      ctx.restore();
    }
  });
}

// دالة الـ Modal
function showConsumableModal(row, filtered, genericKey, avgIssued){
  const chartModal = document.getElementById("chartModal");
  chartModal.classList.remove("hidden");

  document.getElementById("modalPatientName").innerHTML = `${row.PatientEname} | Medno: ${row["Patient Code"]}`;
  document.getElementById("modalGenericName").innerText = `${row.GenericCode} - ${row.GenericName}`;
  document.getElementById("modalIssuedQty").innerText = row.IssuedQty;
  document.getElementById("modalAvgConsumption").innerText = `Avg Issued by all staff: ${avgIssued.toFixed(1)}`;

  // History Table
  const historyContainer = document.getElementById("modalHistory");
  historyContainer.innerHTML = "";
  filtered.forEach(r => {
    const perc = ((Number(r.IssuedQty) - avgIssued)/avgIssued*100).toFixed(0);
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="px-2 py-1">${excelDateToJSDate(r["Service Date"])}</td>
      <td class="px-2 py-1">${r.EmpName}</td>
      <td class="px-2 py-1">${r.IssuedQty}</td>
      <td class="px-2 py-1">${perc >=0 ? '🔺' : '🔻'} ${Math.abs(perc)}%</td>
    `;
    historyContainer.appendChild(tr);
  });

  // زر الـ Screenshot
  const screenshotBtn = document.getElementById("screenshotBtn");
  screenshotBtn.onclick = async () => {
    const canvas = await html2canvas(chartModal.querySelector('div.bg-gray-800'));
    const link = document.createElement("a");
    const dateStr = new Date().toISOString().slice(0,10);
    link.download = `${genericKey}_${row.PatientEname}_${dateStr}.jpg`;
    link.href = canvas.toDataURL("image/jpeg", 0.9);
    link.click();
  };

  // زر اغلاق الـ Modal
  document.getElementById("closeModal").onclick = () => chartModal.classList.add("hidden");
}



if (window.chartInstance) window.chartInstance.destroy();

