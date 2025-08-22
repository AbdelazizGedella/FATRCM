document.addEventListener("DOMContentLoaded", () => {
  const openPatientProcedures = document.getElementById("openPatientProcedures");

  const patientProceduresModule = document.getElementById("patientProceduresModule");
  const mainMenu = document.getElementById("mainMenu");
  const backToMenu = document.getElementById("backToMenu");

  if(openPatientProcedures){
    openPatientProcedures.addEventListener("click", () => {
      mainMenu.classList.add("hidden");
      patientProceduresModule.classList.remove("hidden");
    });
  }

  if(backToMenu){
    backToMenu.addEventListener("click", () => {
      patientProceduresModule.classList.add("hidden");
      mainMenu.classList.remove("hidden");
    });
  }
});



