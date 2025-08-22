document.addEventListener("DOMContentLoaded", () => {
  const openBtn = document.getElementById("openGlucometerModule");
  const mainMenu = document.getElementById("mainMenu");
  const moduleDiv = document.getElementById("glucometerModule");
  const backBtn = document.getElementById("backFromGlucometer");
  const contentArea = document.getElementById("glucometerContent");

  if (!openBtn || !moduleDiv || !backBtn || !contentArea) {
    console.error("Glucometer module elements not found!");
    return;
  }

  // فتح الموديول
  openBtn.addEventListener("click", () => {
    if (!window.selectedPatient) {
      return alert("Please select a patient first!");
    }
    mainMenu.classList.add("hidden");
    moduleDiv.classList.remove("hidden");

    showGlucometerCompliance(window.selectedPatient);
  });

  // زر الرجوع
  backBtn.addEventListener("click", () => {
    moduleDiv.classList.add("hidden");
    mainMenu.classList.remove("hidden");
  });

  // تحويل تاريخ Excel إلى JS Date
  function excelDateToJSDate(serial){
    if(!serial) return '-';
    const utc_days = Math.floor(serial - 25569);
    const utc_value = utc_days * 86400;
    const date_info = new Date(utc_value * 1000);
    const yyyy = date_info.getFullYear();
    const mm = String(date_info.getMonth()+1).padStart(2,'0');
    const dd = String(date_info.getDate()).padStart(2,'0');
    return `${yyyy}/${mm}/${dd}`;
  }

  // الدالة الرئيسية
  window.showGlucometerCompliance = function(patient){
    contentArea.innerHTML = "";

    // بطاقة المريض
    const patientCard = document.createElement("div");
    patientCard.classList.add("bg-yellow-500","text-black","p-4","rounded-lg","mb-4");
    patientCard.innerHTML = `<h2 class="font-bold text-lg">${patient.Patname}</h2>
                             <p>Medno: ${patient.Medno}</p>`;
    contentArea.appendChild(patientCard);

    // تعريف الأنواع اللي هنحسبها
    const types = ["Lancet","Glucose","Random"];
    types.forEach(type=>{
      const filtered = excelData.filter(row =>
        row.Patname === patient.Patname &&
        row.Procn &&
        row.Procn.toLowerCase().includes(type.toLowerCase())
      );

      const div = document.createElement("div");
      div.classList.add("bg-gray-700","rounded-lg","mb-2","p-2","flex","flex-col");

      const header = document.createElement("div");
      header.classList.add("cursor-pointer","hover:text-green-300","font-semibold");
      header.innerHTML = `✅ <strong>${type}</strong> - Total: ${filtered.length}`;
      div.appendChild(header);

      // Sub list تواريخ
// Sub list تواريخ + كميات
if(filtered.length > 0){
  const subList = document.createElement("ul");
  subList.classList.add("ml-4","mt-1","hidden","text-sm","text-gray-300");

  let totalQty = 0;

  filtered.forEach((item,index)=>{
    const qty = Number(item.Qty) || 1;
    totalQty += qty;

    const li = document.createElement("li");
    li.textContent = `${index+1}. ${excelDateToJSDate(item.Service)} | Qty: ${qty}`;
    subList.appendChild(li);
  });

  // سطر يوضح الإجمالي
  const totalLi = document.createElement("li");
  totalLi.classList.add("mt-1","font-bold","text-green-400");
  totalLi.textContent = `🔢 Total Qty Used: ${totalQty}`;
  subList.appendChild(totalLi);

  div.appendChild(subList);

  header.addEventListener("click", ()=>subList.classList.toggle("hidden"));

  // زر تصدير
  const exportBtn = document.createElement("button");
  exportBtn.textContent = "💾 Export";
  exportBtn.classList.add("ml-2","mt-1","text-sm","bg-green-600","px-2","rounded","hover:bg-green-700");
  exportBtn.addEventListener("click", ()=>{
    if(window.exportProcedureToExcel){
      window.exportProcedureToExcel(filtered, `${type}-${patient.Patname}.xlsx`);
    }
  });
  div.appendChild(exportBtn);
}

      contentArea.appendChild(div);
    });
  };
});
