let sidebar = document.querySelector(".sidebar");
let closeBtn = document.querySelector("#btn");
let searchBtn = document.querySelector(".bx-search");
let searchInput = document.querySelector(".sidebar input");
let closeIcon = closeBtn.querySelector("i");

closeBtn.addEventListener("click", ()=>{
  sidebar.classList.toggle("open");
  menuBtnChange();
});

searchBtn.addEventListener("click", ()=>{ 
  sidebar.classList.toggle("open");
  menuBtnChange(); 
});

// Fechado, o campo fica atrás da lupa: ao receber o foco, o menu abre para mostrar o que se digita
searchInput.addEventListener("focus", ()=>{
  sidebar.classList.add("open");
  menuBtnChange();
});

function menuBtnChange() {
 closeBtn.setAttribute("aria-expanded", sidebar.classList.contains("open"));
 if(sidebar.classList.contains("open")){
   closeIcon.classList.replace("bx-menu", "bx-menu-alt-right");
 }else {
   closeIcon.classList.replace("bx-menu-alt-right","bx-menu");
 }
}