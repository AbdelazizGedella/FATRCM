document.addEventListener("DOMContentLoaded", () => {
  const contentArea = document.getElementById("contentArea");

  function getCategory(proc_code){
    if(!proc_code) return "Other";
    if(proc_code.startsWith('20')) return 'Consumables';
    if(proc_code.startsWith('4')) return 'Lab';
    if(proc_code.startsWith('3')) return 'RT';
    if(proc_code.startsWith('8')) return 'Radiology';
    if(proc_code.startsWith('10') || proc_code.startsWith('16')) return 'Nursing';
    if(proc_code.startsWith('12')) return 'Medications';
    if(proc_code.startsWith('1')) return 'Treatment';
    return 'Other';
  }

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

  function getSection(section){
    if(section==="Emergency Department") return "ER";
    if(section==="Cmh-Icu") return "ICU";
    return section||"-";
  }

  window.showPatientProcedures = function(selectedRow){
    if(!contentArea) return;
    contentArea.innerHTML = "";

    // Patient Card
    const patientCard = document.createElement("div");
    patientCard.classList.add("bg-yellow-500","text-black","p-4","rounded-lg","mb-2");
    patientCard.innerHTML = `<h2 class="font-bold text-lg">${selectedRow.Patname}</h2>
                             <p>Medno: ${selectedRow.Medno}</p>`;
    contentArea.appendChild(patientCard);

    // Group by categories
    const categories = {"Lab":[],"RT":[],"Radiology":[],"Nursing":[],"Medications":[],"Treatment":[],"Consumables":[],"Other":[]};
    excelData.forEach(row=>{
      if(row.Patname === selectedRow.Patname){
        const cat = getCategory(String(row.ProcCode || row.Proc));
        categories[cat].push(row);
      }
    });

    for(const [cat, items] of Object.entries(categories)){
      if(items.length===0) continue;

      // ترتيب حسب Qty
      items.sort((a,b)=> (b.Qty||1)-(a.Qty||1));

      const catDiv = document.createElement("div");
      catDiv.classList.add("bg-gray-700","rounded-lg","mb-2","overflow-hidden");

      const header = document.createElement("div");
      header.classList.add("p-2","cursor-pointer","hover:bg-gray-600","font-semibold");
      header.textContent = `${cat} (${items.length})`;
      catDiv.appendChild(header);

      const list = document.createElement("ul");
      list.classList.add("p-2","hidden","bg-gray-800");

      // تجميع حسب Procn
      const groupedItems = {};
      items.forEach(item=>{
        const key = item.Procn || 'Unknown';
        if(!groupedItems[key]) groupedItems[key] = [];
        groupedItems[key].push(item);
      });

      Object.entries(groupedItems).forEach(([procName, procItems])=>{
        // ترتيب حسب Qty داخل كل مجموعة
        procItems.sort((a,b)=> (b.Qty||1)-(a.Qty||1));

        const li = document.createElement("li");
        li.classList.add("p-1","border-b","border-gray-600","flex","flex-col");

        // Main row
        const mainContent = document.createElement("div");
        mainContent.classList.add("flex","justify-between","items-center");

        const mainText = document.createElement("span");
        mainText.innerHTML = `<strong>${procName}</strong> - Qty: ${procItems.reduce((a,b)=>a+(b.Qty||1),0)} | ${getSection(procItems[0].SectionDesc)} | ${excelDateToJSDate(procItems[0].Service)}`;
        mainContent.appendChild(mainText);

        const exportBtn = document.createElement("button");
        exportBtn.textContent = "💾 Export";
        exportBtn.classList.add("ml-2","text-sm","bg-green-600","px-2","rounded","hover:bg-green-700");
        mainContent.appendChild(exportBtn);

        exportBtn.addEventListener("click", ()=>{
          if(window.exportProcedureToExcel){
            window.exportProcedureToExcel(procItems, `${procName}-${selectedRow.Patname}.xlsx`);
          }
        });

        li.appendChild(mainContent);

        // Sub list
        if(procItems.length>1){
          const subList = document.createElement("ul");
          subList.classList.add("ml-4","mt-1","hidden","text-sm","text-gray-300");
          procItems.forEach((item,index)=>{
            const subLi = document.createElement("li");
            subLi.textContent = `${index+1}. ${excelDateToJSDate(item.Service)} | Qty: ${item.Qty || 1}`;
            subList.appendChild(subLi);
          });
          li.appendChild(subList);

          mainContent.style.cursor = "pointer";
          mainContent.addEventListener("click", ()=>{
            subList.classList.toggle("hidden");
          });
        }

        list.appendChild(li);
      });

      catDiv.appendChild(list);

      header.addEventListener("click", ()=>{
        list.classList.toggle("hidden");
      });

      contentArea.appendChild(catDiv);
    }
  };
});
