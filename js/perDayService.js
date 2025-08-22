// perDayService.js
(function() {
  // نضمن أن كل الكود هيشتغل بعد ما DOM جاهز
  function initPerDayModule() {
    const openPerDayModule = document.getElementById("openPerDayModule");
    const perDayModule = document.getElementById("perDayModule");
    const backBtn = document.getElementById("backFromPerDay");
    const perDayContent = document.getElementById("perDayContent");
    const mainMenu = document.getElementById("mainMenu");

    if (!openPerDayModule || !perDayModule || !backBtn || !perDayContent || !mainMenu) {
      console.error("Per Day module elements not found!");
      return;
    }

    // تحويل Excel Date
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

    function getDatesRange(procItems){
      const dates = procItems
        .map(i => Number(i.Service))
        .filter(d => d)
        .sort((a,b) => a - b);
      return dates.map(d => excelDateToJSDate(d));
    }

    // عرض الموديول
    window.showPerDayServices = function(selectedPatient){
      if(!perDayContent || !selectedPatient) return;
      perDayContent.innerHTML = "";

      // بطاقة المريض
      const patientCard = document.createElement("div");
      patientCard.classList.add("bg-yellow-500","text-black","p-4","rounded-lg","mb-4");
      patientCard.innerHTML = `<h2 class="font-bold text-lg">${selectedPatient.Patname}</h2>
                               <p>Medno: ${selectedPatient.Medno}</p>`;
      perDayContent.appendChild(patientCard);

      // فلترة الإجراءات اللي فيها كلمة "Day"
      const dayProcs = excelData.filter(row =>
        row.Patname === selectedPatient.Patname &&
        row.Procn && row.Procn.toLowerCase().includes("day")
      );

      if(dayProcs.length === 0){
        perDayContent.innerHTML += "<p class='text-yellow-400'>No 'Day' procedures found.</p>";
        return;
      }

      // تجميع حسب Procn
      const grouped = {};
      dayProcs.forEach(row => {
        const key = row.Procn;
        if(!grouped[key]) grouped[key] = [];
        grouped[key].push(row);
      });

      Object.entries(grouped).forEach(([procName, items]) => {
        const div = document.createElement("div");
        div.classList.add("bg-gray-700","rounded-lg","mb-2","p-2","flex","flex-col");

        const dates = getDatesRange(items);

        // تحقق من الانقطاعات
        let interrupted = false;
        if(dates.length > 1){
          const diffDays = [];
          for(let i=1;i<dates.length;i++){
            const d1 = new Date(dates[i-1]);
            const d2 = new Date(dates[i]);
            const diff = (d2 - d1)/(1000*60*60*24);
            diffDays.push(diff);
          }
          interrupted = diffDays.some(diff => diff > 1.5);
        }

        const header = document.createElement("div");
        header.classList.add("cursor-pointer","hover:text-green-300","font-semibold");
        header.innerHTML = `${interrupted ? '⚠️' : '✅'} <strong>${procName}</strong> - Total: ${items.length}`;
        div.appendChild(header);

        // Sub list
        const subList = document.createElement("ul");
        subList.classList.add("ml-4","mt-1","hidden","text-sm","text-gray-300");
        items.forEach((item,index)=>{
          const li = document.createElement("li");
          li.textContent = `${index+1}. ${excelDateToJSDate(item.Service)} | Qty: ${item.Qty||1}`;
          subList.appendChild(li);
        });
        div.appendChild(subList);

        header.addEventListener("click", ()=>{
          subList.classList.toggle("hidden");
        });

        // زر تصدير
        const exportBtn = document.createElement("button");
        exportBtn.textContent = "💾 Export";
        exportBtn.classList.add("ml-2","mt-1","text-sm","bg-green-600","px-2","rounded","hover:bg-green-700");
        exportBtn.addEventListener("click", ()=>{
          if(window.exportProcedureToExcel){
            window.exportProcedureToExcel(items, `${procName}-${selectedPatient.Patname}.xlsx`);
          }
        });
        div.appendChild(exportBtn);

        perDayContent.appendChild(div);
      });
    };

    // زر فتح الموديول
    openPerDayModule.addEventListener("click", () => {
      if(!window.selectedPatient){
        return alert("Please select a patient first!");
      }
      mainMenu.classList.add("hidden");
      perDayModule.classList.remove("hidden");
      window.showPerDayServices(window.selectedPatient);
    });

    // زر Back
    backBtn.addEventListener("click", () => {
      perDayModule.classList.add("hidden");
      mainMenu.classList.remove("hidden");
    });
  }

  // ننتظر DOM جاهز
  if(document.readyState === "loading"){
    document.addEventListener("DOMContentLoaded", initPerDayModule);
  } else {
    initPerDayModule();
  }

})();
