const resources=[
 {id:1,title:"Nowoczesny dom nad jeziorem",category:"Schematy",description:"Przestronny dom z tarasem, idealny na świat survival.",version:"1.21",icon:"⌂",cover:"linear-gradient(135deg,#285b63,#6ba99a)",rating:4.9,downloads:1280,likes:246,tags:"modern dom jezioro survival"},
 {id:2,title:"Średniowieczna wioska",category:"Mapy",description:"Klimatyczna osada z rynkiem, murami i ukrytymi detalami.",version:"1.20+",icon:"♜",cover:"linear-gradient(135deg,#654b3e,#b78c5c)",rating:4.8,downloads:965,likes:188,tags:"medieval zamek wioska"},
 {id:3,title:"Naturalne tekstury",category:"Resourcepacki",description:"Subtelnie odświeżony wygląd bloków i otoczenia.",version:"1.21",icon:"▦",cover:"linear-gradient(135deg,#38684d,#9bbd78)",rating:4.7,downloads:842,likes:154,tags:"texture naturalne survival"},
 {id:4,title:"Fantasy RPG Expansion",category:"Mody",description:"Nowe przedmioty, przeciwnicy i możliwości eksploracji.",version:"1.20.1",icon:"⚔",cover:"linear-gradient(135deg,#44306f,#9a6acb)",rating:4.9,downloads:2130,likes:390,tags:"fantasy rpg adventure"},
 {id:5,title:"Wielkie lotnisko",category:"Schematy",description:"Rozbudowany terminal z pasem startowym i wieżą kontroli.",version:"1.21",icon:"✈",cover:"linear-gradient(135deg,#38516e,#83a6bf)",rating:4.6,downloads:611,likes:93,tags:"lotnisko miasto modern"},
 {id:6,title:"Wyspa OneBlock",category:"Mapy",description:"Rozpocznij przygodę na małej wyspie i rozwijaj swój świat.",version:"1.21",icon:"▰",cover:"linear-gradient(135deg,#287b78,#83c7a2)",rating:4.8,downloads:1760,likes:321,tags:"oneblock skyblock survival"},
 {id:7,title:"Mroczny wymiar",category:"Mapy",description:"Tajemnicza mapa eksploracyjna z klimatem fantasy.",version:"1.20+",icon:"◈",cover:"linear-gradient(135deg,#28243f,#755a9c)",rating:4.5,downloads:438,likes:71,tags:"dark fantasy adventure"},
 {id:8,title:"Builder's Tools",category:"Mody",description:"Przydatne narzędzia dla osób tworzących wielkie budowle.",version:"1.21",icon:"⚒",cover:"linear-gradient(135deg,#79512e,#c89a5d)",rating:4.7,downloads:1090,likes:202,tags:"builder tools budowanie"},
 {id:9,title:"Pixel Clean 16x",category:"Resourcepacki",description:"Czysty, lekki styl 16x dla klasycznego Minecrafta.",version:"1.21",icon:"▧",cover:"linear-gradient(135deg,#315276,#75a9c9)",rating:4.6,downloads:735,likes:116,tags:"pvp clean pixel"}
];
let activeFilter="Wszystko";
const liked=new Set(JSON.parse(localStorage.getItem("bl-liked")||"[]"));
const grid=document.getElementById("resourceGrid");
const count=document.getElementById("resultCount");
const search=document.getElementById("catalogSearch");
const sort=document.getElementById("sortSelect");
const empty=document.getElementById("emptyState");
function render(){
 const query=search.value.trim().toLowerCase();
 let list=resources.filter(r=>(activeFilter==="Wszystko"||r.category===activeFilter)&&(!query||(r.title+" "+r.description+" "+r.tags+" "+r.category).toLowerCase().includes(query)));
 if(sort.value==="popular")list.sort((a,b)=>b.likes-a.likes);
 if(sort.value==="rating")list.sort((a,b)=>b.rating-a.rating);
 if(sort.value==="downloads")list.sort((a,b)=>b.downloads-a.downloads);
 if(sort.value==="newest")list.sort((a,b)=>b.id-a.id);
 count.textContent=list.length+" "+(list.length===1?"zasób":"zasobów");
 empty.hidden=list.length!==0;
 grid.innerHTML=list.map(r=>`<article class="resource-card"><div class="resource-cover" style="--cover:${r.cover}"><span class="cover-label">${r.category.toUpperCase()}</span><span class="cover-version">${r.version}</span><span class="cover-icon">${r.icon}</span></div><div class="resource-info"><div class="resource-title-row"><h3>${r.title}</h3></div><p class="resource-desc">${r.description}</p><div class="resource-meta"><span class="rating">★ ${r.rating.toFixed(1)}</span><span>↓ ${r.downloads.toLocaleString("pl-PL")}</span><span>♡ ${r.likes.toLocaleString("pl-PL")}</span></div><div class="resource-actions"><button class="like-btn ${liked.has(r.id)?"liked":""}" data-like="${r.id}">${liked.has(r.id)?"♥":"♡"} Polub</button><button class="download-btn" data-download="${r.id}">Pobierz ↗</button></div></div></article>`).join("");
 grid.querySelectorAll("[data-like]").forEach(b=>b.addEventListener("click",()=>toggleLike(Number(b.dataset.like))));
 grid.querySelectorAll("[data-download]").forEach(b=>b.addEventListener("click",()=>showModal("Pobieranie wkrótce","Katalog jest obecnie prezentacją. Po podłączeniu magazynu plików pobieranie będzie dostępne bezpośrednio z tej strony.")));
}
function toggleLike(id){if(liked.has(id))liked.delete(id);else liked.add(id);localStorage.setItem("bl-liked",JSON.stringify([...liked]));render()}
function showModal(title,text){document.getElementById("modalTitle").textContent=title;document.getElementById("modalText").textContent=text;document.getElementById("infoModal").showModal()}
document.querySelectorAll("[data-filter]").forEach(b=>b.addEventListener("click",()=>{activeFilter=b.dataset.filter;document.querySelectorAll(".filter-tab").forEach(x=>x.classList.toggle("active",x.dataset.filter===activeFilter));render();document.getElementById("discover").scrollIntoView({behavior:"smooth"})}));
document.querySelectorAll("[data-category]").forEach(b=>b.addEventListener("click",()=>{activeFilter=b.dataset.category;document.querySelectorAll(".filter-tab").forEach(x=>x.classList.toggle("active",x.dataset.filter===activeFilter));render();document.getElementById("discover").scrollIntoView({behavior:"smooth"})}));
search.addEventListener("input",render);sort.addEventListener("change",render);
document.getElementById("heroSearchBtn").addEventListener("click",()=>{search.value=document.getElementById("heroSearch").value;render();document.getElementById("discover").scrollIntoView({behavior:"smooth"})});
document.getElementById("heroSearch").addEventListener("keydown",e=>{if(e.key==="Enter")document.getElementById("heroSearchBtn").click()});
document.querySelectorAll("[data-tag]").forEach(b=>b.addEventListener("click",()=>{search.value=b.dataset.tag;render();document.getElementById("discover").scrollIntoView({behavior:"smooth"})}));
document.getElementById("resetFilters").addEventListener("click",()=>{activeFilter="Wszystko";search.value="";sort.value="newest";document.querySelectorAll(".filter-tab").forEach(x=>x.classList.toggle("active",x.dataset.filter==="Wszystko"));render()});
document.getElementById("loginBtn").addEventListener("click",()=>showModal("Logowanie już wkrótce","System kont użytkowników zostanie uruchomiony po podłączeniu bezpiecznej bazy danych."));
document.getElementById("registerBtn").addEventListener("click",()=>showModal("Dołącz do Block Library","Rejestracja będzie dostępna po uruchomieniu systemu kont. Przeglądanie katalogu pozostaje otwarte dla wszystkich."));
document.getElementById("creatorInfo").addEventListener("click",()=>showModal("Strefa twórców","Panel dodawania zasobów i zarządzanie publikacjami pojawią się po uruchomieniu backendu."));
document.getElementById("modalOk").addEventListener("click",()=>document.getElementById("infoModal").close());
document.getElementById("themeToggle").addEventListener("click",()=>document.body.classList.toggle("light"));
document.getElementById("mobileMenu").addEventListener("click",()=>showModal("Nawigacja","Przewiń stronę do sekcji Odkrywaj, Kategorie lub Popularne."));
render();