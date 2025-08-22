document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("searchInput");
  const searchResults = document.getElementById("searchResults");

  if (!searchInput) {
    console.error("searchInput element not found!");
    return;
  }

  searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim().toLowerCase(); // ← هنا عرفنا query
    searchResults.innerHTML = ""; // مسح الاقتراحات القديمة
    if (!query) return;

    // فلترة النتائج حسب Patname فقط
    const filtered = excelData.filter(row =>
      row.Patname && row.Patname.toLowerCase().includes(query)
    );

    if (filtered.length === 0) {
      searchResults.innerHTML = "<p class='text-yellow-400'>No suggestions found</p>";
      return;
    }

    // إزالة التكرار: كل اسم يظهر مرة واحدة
    const uniquePatients = {};
    filtered.forEach(row => {
      if (!uniquePatients[row.Patname]) {
        uniquePatients[row.Patname] = row;
      }
    });

    // عرض الاقتراحات
    const ul = document.createElement("ul");
    ul.classList.add("bg-gray-700", "rounded-lg", "p-2");

    Object.values(uniquePatients).slice(0, 10).forEach(row => {
      const li = document.createElement("li");
      li.textContent = `${row.Patname} (Medno: ${row.Medno || 'Unknown'})`;
      li.classList.add("p-1","hover:bg-blue-600","cursor-pointer");

li.addEventListener("click", () => {
  searchInput.value = row.Patname;
  searchResults.innerHTML = "";

  // حفظ المريض المختار
  window.selectedPatient = row;

  // تحديث شريط المريض المختار
  const bar = document.getElementById("selectedPatientBar");
  if(bar){
    document.getElementById("selectedPatientName").textContent = row.Patname;
    document.getElementById("selectedPatientMedno").textContent = row.Medno || "-";
    bar.classList.remove("hidden");
  }

  if (window.showPatientProcedures) {
    window.showPatientProcedures(row);
  }
});


      ul.appendChild(li);
    });

    searchResults.appendChild(ul);
  });
});


