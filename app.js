let series = JSON.parse(localStorage.getItem("series")) || [];
let filterStatus = "All";
let filterCategory = "All";
let sortBy = "name";

const list = document.getElementById("list");
const input = document.getElementById("series-name");
const filtersStatus = document.querySelectorAll('[data-filter-status]');
const filtersCategory = document.querySelectorAll('[data-filter-category]');
const sortSelect = document.getElementById("sort");
const reset = document.getElementById("reset");
const watchedCount = document.getElementById("watched-count");
const toWatchCount = document.getElementById("to-watch-count");
const episodesCount = document.getElementById("episodes-count");
const avgRating = document.getElementById("avg-rating");
const placeholder = "https://via.placeholder.com/60x90?text=No+Image";

// Save
function save(){ localStorage.setItem("series", JSON.stringify(series)); }

// Add series
input.addEventListener("keypress", e=>{
  if(e.key==="Enter"){
    const name=input.value.trim();
    if(!name) return;

    const img = prompt("Enter poster URL (optional):") || placeholder;
    const rating = parseFloat(prompt("Enter rating 0-10 (optional):")) || 0;
    const episodes = parseInt(prompt("Enter number of episodes (optional):")) || 0;
    const category = prompt("Enter category (Series/Anime):") || "Series";

    series.push({name,status:"Watching",img,rating,episodes,category});
    save(); render(); input.value="";
  }
});

// Filters
filtersStatus.forEach(btn=>btn.onclick=()=>{ filterStatus=btn.dataset.filterStatus; render(); });
filtersCategory.forEach(btn=>btn.onclick=()=>{ filterCategory=btn.dataset.filterCategory; render(); });

// Sorting
sortSelect.addEventListener("change", e=>{ sortBy=e.target.value; render(); });

// Reset
reset.onclick=()=>{ if(confirm("Clear all series?")){ series=[]; save(); render(); } };

// Render
function render(){
  list.innerHTML="";
  let filtered=series.filter(s=>
    (filterStatus==="All"||s.status===filterStatus)&&
    (filterCategory==="All"||s.category===filterCategory)&&
    s.name.toLowerCase().includes(input.value.toLowerCase())
  );

  // Sorting
  if(sortBy==="name") filtered.sort((a,b)=>a.name.localeCompare(b.name));
  if(sortBy==="ratingHigh") filtered.sort((a,b)=>b.rating-a.rating);
  if(sortBy==="ratingLow") filtered.sort((a,b)=>a.rating-b.rating);
  if(sortBy==="episodes") filtered.sort((a,b)=>b.episodes-a.episodes);

  filtered.forEach(s=>{
    const item=document.createElement("div"); item.className="item";

    const img=document.createElement("img"); img.src=s.img||placeholder;

    const details=document.createElement("div"); details.className="details";
    const title=document.createElement("span"); title.className="title"; title.textContent=s.name;
    const select=document.createElement("select");
    ["Watching","Completed","Plan"].forEach(st=>{ const opt=document.createElement("option"); opt.value=st; opt.textContent=st; if(st===s.status) opt.selected=true; select.appendChild(opt); });
    select.onchange=e=>{ s.status=e.target.value; save(); render(); }

    const cat=document.createElement("span"); cat.textContent=`Category: ${s.category}`; cat.style.fontSize="12px"; cat.style.opacity="0.7";
    const ratingSpan=document.createElement("span"); ratingSpan.textContent=`⭐ ${s.rating}`; ratingSpan.style.fontSize="12px"; ratingSpan.style.opacity="0.7";
    const epSpan=document.createElement("span"); epSpan.textContent=`Episodes: ${s.episodes}`; epSpan.style.fontSize="12px"; epSpan.style.opacity="0.7";

    details.append(title, select, cat, ratingSpan, epSpan);

    const del=document.createElement("span"); del.textContent="✖"; del.className="delete";
    del.onclick=()=>{ series.splice(series.indexOf(s),1); save(); render(); }

    item.append(img,details,del);
    list.appendChild(item);
  });

  updateStats();
}

// Stats
function updateStats(){
  watchedCount.textContent="Watched: "+series.filter(s=>s.status==="Completed").length;
  toWatchCount.textContent="To Watch: "+series.filter(s=>s.status!=="Completed").length;
  episodesCount.textContent="Episodes: "+series.reduce((a,b)=>a+b.episodes,0);
  avgRating.textContent="Avg Rating: "+(series.length? (series.reduce((a,b)=>a+b.rating,0)/series.length).toFixed(1):0);
}

render();
