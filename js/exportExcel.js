document.addEventListener("DOMContentLoaded", () => {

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

  window.exportProcedureToExcel = function(procItems, fileName="procedure.xlsx") {
    if(!procItems || procItems.length===0) return alert("No data to export!");

    // تحويل البيانات للـ SheetJS مع تعديل التاريخ
    const data = procItems.map((item, index) => ({
      No: index+1,
      Patient: item.Patname,
      Medno: item.Medno,
      Procedure: item.Procn || item.Proc || "Unknown",
      Qty: item.Qty || 1,
      Section: item.SectionDesc,
      Date: excelDateToJSDate(item.Service)
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Procedure");
    XLSX.writeFile(wb, fileName);
  }

});
