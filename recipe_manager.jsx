import { useState, useEffect, useCallback } from "react";

const CATEGORIES = ["Breakfast","Lunch","Dinner","Dessert","Snack","Soup","Salad","Beverage","Appetizer","Other"];
const CATEGORY_ICONS = {Breakfast:"🌅",Lunch:"☀️",Dinner:"🌙",Dessert:"🍰",Snack:"🥨",Soup:"🍲",Salad:"🥗",Beverage:"🥤",Appetizer:"🍢",Other:"🍽️"};
const SORT_OPTIONS = [{label:"Newest",val:"newest"},{label:"Oldest",val:"oldest"},{label:"A–Z",val:"az"},{label:"Rating",val:"rating"},{label:"Prep Time",val:"time"}];
const NUTRITIONAL_UNITS = {calories:"kcal",protein:"g",carbs:"g",fat:"g",fiber:"g"};

const DEMO = [
  {id:1,name:"Masala Chai",category:"Beverage",prepTime:10,rating:5,isFavorite:true,ingredients:["2 cups water","1 cup milk","2 tsp tea leaves","3 cardamom pods","1 cinnamon stick","1 tsp ginger","2 tsp sugar"],instructions:"Boil water with spices for 3 min. Add tea leaves and simmer 2 min. Add milk and sugar, bring to boil. Strain and serve hot.",nutrition:{calories:80,protein:3,carbs:12,fat:2,fiber:0},tags:["Indian","Hot","Quick"],createdAt:Date.now()-86400000*5},
  {id:2,name:"Avocado Toast",category:"Breakfast",prepTime:8,rating:4,isFavorite:false,ingredients:["2 bread slices","1 ripe avocado","1 lemon","Salt and pepper","Red chili flakes","2 eggs (optional)"],instructions:"Toast bread until golden. Mash avocado with lemon juice, salt, and pepper. Spread on toast. Top with chili flakes. Add poached egg if desired.",nutrition:{calories:320,protein:8,carbs:34,fat:18,fiber:7},tags:["Healthy","Vegetarian","Quick"],createdAt:Date.now()-86400000*3},
  {id:3,name:"Dal Tadka",category:"Lunch",prepTime:35,rating:5,isFavorite:true,ingredients:["1 cup yellow lentils","1 onion, diced","2 tomatoes, diced","4 garlic cloves","1 tsp cumin seeds","1 tsp turmeric","2 tbsp ghee","Fresh coriander"],instructions:"Pressure cook lentils with turmeric for 3 whistles. In a pan, heat ghee and splutter cumin. Add garlic, onions, and tomatoes. Cook until soft. Add to cooked dal. Garnish with coriander.",nutrition:{calories:290,protein:16,carbs:42,fat:6,fiber:12},tags:["Indian","Vegetarian","Protein"],createdAt:Date.now()-86400000*1},
  {id:4,name:"Chocolate Lava Cake",category:"Dessert",prepTime:25,rating:4,isFavorite:false,ingredients:["100g dark chocolate","100g butter","2 eggs","2 egg yolks","60g sugar","30g flour","Cocoa powder"],instructions:"Melt chocolate and butter. Whisk eggs, yolks, and sugar until pale. Fold in chocolate mixture, then flour. Pour into greased ramekins. Bake at 200°C for 10–12 min. Serve immediately.",nutrition:{calories:480,protein:7,carbs:45,fat:30,fiber:3},tags:["Indulgent","Baking","French"],createdAt:Date.now()-86400000*7},
];

function uuid(){return Date.now()+Math.random().toString(36).slice(2);}

function StarRating({value=0,onChange,readonly=false}){
  const [hover,setHover]=useState(0);
  return(
    <div style={{display:"flex",gap:2}}>
      {[1,2,3,4,5].map(s=>(
        <span key={s} onClick={()=>!readonly&&onChange&&onChange(s)} onMouseEnter={()=>!readonly&&setHover(s)} onMouseLeave={()=>setHover(0)}
          style={{fontSize:readonly?14:18,cursor:readonly?"default":"pointer",color:(hover||value)>=s?"#f59e0b":"var(--color-border-secondary)",transition:"color 0.1s",lineHeight:1}}>★</span>
      ))}
    </div>
  );
}

function Badge({label,color="#e8f4fd"}){
  return <span style={{fontSize:11,padding:"2px 8px",borderRadius:20,background:"var(--color-background-secondary)",border:"0.5px solid var(--color-border-tertiary)",color:"var(--color-text-secondary)",whiteSpace:"nowrap"}}>{label}</span>;
}

function Input({label,value,onChange,type="text",placeholder="",min,max,style={}}){
  return(
    <div style={{marginBottom:12}}>
      {label&&<label style={{display:"block",fontSize:12,color:"var(--color-text-secondary)",marginBottom:4,fontWeight:500}}>{label}</label>}
      <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} min={min} max={max}
        style={{width:"100%",boxSizing:"border-box",...style}}/>
    </div>
  );
}

function Select({label,value,onChange,options}){
  return(
    <div style={{marginBottom:12}}>
      {label&&<label style={{display:"block",fontSize:12,color:"var(--color-text-secondary)",marginBottom:4,fontWeight:500}}>{label}</label>}
      <select value={value} onChange={e=>onChange(e.target.value)} style={{width:"100%"}}>
        {options.map(o=><option key={o.val??o} value={o.val??o}>{o.label??o}</option>)}
      </select>
    </div>
  );
}

function Textarea({label,value,onChange,placeholder="",rows=4}){
  return(
    <div style={{marginBottom:12}}>
      {label&&<label style={{display:"block",fontSize:12,color:"var(--color-text-secondary)",marginBottom:4,fontWeight:500}}>{label}</label>}
      <textarea value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} rows={rows}
        style={{width:"100%",resize:"vertical",boxSizing:"border-box",fontFamily:"inherit",padding:"8px 12px",borderRadius:"var(--border-radius-md)",border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-primary)",color:"var(--color-text-primary)",fontSize:14}}/>
    </div>
  );
}

const BLANK_RECIPE = {name:"",category:"Breakfast",prepTime:"",rating:0,isFavorite:false,ingredients:[],instructions:"",nutrition:{calories:"",protein:"",carbs:"",fat:"",fiber:""},tags:[],createdAt:Date.now()};

function RecipeForm({initial={},onSave,onCancel}){
  const [form,setForm]=useState({...BLANK_RECIPE,...initial,nutrition:{...BLANK_RECIPE.nutrition,...(initial.nutrition||{})},ingredients:[...(initial.ingredients||[])],tags:[...(initial.tags||[])]});
  const [ingLine,setIngLine]=useState("");
  const [tagLine,setTagLine]=useState("");
  const set=(k)=>(v)=>setForm(f=>({...f,[k]:v}));
  const setNutr=(k)=>(v)=>setForm(f=>({...f,nutrition:{...f.nutrition,[k]:v}}));
  const addIngredient=()=>{if(ingLine.trim()){setForm(f=>({...f,ingredients:[...f.ingredients,ingLine.trim()]}));setIngLine("");}};
  const removeIng=(i)=>setForm(f=>({...f,ingredients:f.ingredients.filter((_,j)=>j!==i)}));
  const addTag=()=>{if(tagLine.trim()&&!form.tags.includes(tagLine.trim())){setForm(f=>({...f,tags:[...f.tags,tagLine.trim()]}));setTagLine("");}};
  const removeTag=(t)=>setForm(f=>({...f,tags:f.tags.filter(x=>x!==t)}));
  const valid=form.name.trim()&&form.instructions.trim()&&form.ingredients.length>0;
  return(
    <div style={{display:"flex",flexDirection:"column",gap:0}}>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        <div style={{gridColumn:"1/-1"}}><Input label="Recipe Name *" value={form.name} onChange={set("name")} placeholder="e.g. Chicken Biryani"/></div>
        <Select label="Category" value={form.category} onChange={set("category")} options={CATEGORIES}/>
        <Input label="Prep Time (mins)" value={form.prepTime} onChange={set("prepTime")} type="number" min="1" placeholder="30"/>
      </div>
      <div style={{marginBottom:12}}>
        <label style={{display:"block",fontSize:12,color:"var(--color-text-secondary)",marginBottom:4,fontWeight:500}}>Rating</label>
        <StarRating value={form.rating} onChange={set("rating")}/>
      </div>
      <div style={{marginBottom:12}}>
        <label style={{display:"flex",alignItems:"center",gap:8,fontSize:13,cursor:"pointer"}}>
          <input type="checkbox" checked={form.isFavorite} onChange={e=>set("isFavorite")(e.target.checked)} style={{width:15,height:15}}/>
          <span>Add to Favorites</span>
        </label>
      </div>

      <div style={{marginBottom:12}}>
        <label style={{display:"block",fontSize:12,color:"var(--color-text-secondary)",marginBottom:4,fontWeight:500}}>Ingredients * ({form.ingredients.length})</label>
        <div style={{display:"flex",gap:6,marginBottom:6}}>
          <input value={ingLine} onChange={e=>setIngLine(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addIngredient()} placeholder="e.g. 2 cups basmati rice" style={{flex:1}}/>
          <button onClick={addIngredient} style={{padding:"0 16px",whiteSpace:"nowrap"}}>+ Add</button>
        </div>
        {form.ingredients.map((ing,i)=>(
          <div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:"4px 10px",marginBottom:4,background:"var(--color-background-secondary)",borderRadius:"var(--border-radius-md)",fontSize:13}}>
            <span style={{flex:1}}>{ing}</span>
            <button onClick={()=>removeIng(i)} style={{padding:"2px 8px",fontSize:11,border:"0.5px solid var(--color-border-secondary)"}}>✕</button>
          </div>
        ))}
      </div>

      <Textarea label="Cooking Instructions *" value={form.instructions} onChange={set("instructions")} placeholder="Step-by-step cooking instructions..." rows={5}/>

      <div style={{marginBottom:12}}>
        <label style={{display:"block",fontSize:12,color:"var(--color-text-secondary)",marginBottom:6,fontWeight:500}}>Nutritional Info (per serving)</label>
        <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:6}}>
          {Object.keys(NUTRITIONAL_UNITS).map(k=>(
            <div key={k}>
              <label style={{fontSize:11,color:"var(--color-text-tertiary)",display:"block",marginBottom:2,textTransform:"capitalize"}}>{k} ({NUTRITIONAL_UNITS[k]})</label>
              <input type="number" min="0" value={form.nutrition[k]} onChange={e=>setNutr(k)(e.target.value)} placeholder="0" style={{width:"100%"}}/>
            </div>
          ))}
        </div>
      </div>

      <div style={{marginBottom:16}}>
        <label style={{display:"block",fontSize:12,color:"var(--color-text-secondary)",marginBottom:4,fontWeight:500}}>Tags</label>
        <div style={{display:"flex",gap:6,marginBottom:6}}>
          <input value={tagLine} onChange={e=>setTagLine(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addTag()} placeholder="e.g. Vegetarian" style={{flex:1}}/>
          <button onClick={addTag} style={{padding:"0 16px"}}>+ Tag</button>
        </div>
        <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
          {form.tags.map(t=>(
            <span key={t} onClick={()=>removeTag(t)} style={{fontSize:11,padding:"3px 10px",borderRadius:20,background:"var(--color-background-info)",color:"var(--color-text-info)",border:"0.5px solid var(--color-border-info)",cursor:"pointer"}}>
              {t} ✕
            </span>
          ))}
        </div>
      </div>

      <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
        <button onClick={onCancel}>Cancel</button>
        <button onClick={()=>valid&&onSave({...form,prepTime:parseInt(form.prepTime)||0,nutrition:Object.fromEntries(Object.keys(form.nutrition).map(k=>[k,parseFloat(form.nutrition[k])||0]))})}
          style={{background:valid?"var(--color-text-primary)":"var(--color-border-secondary)",color:valid?"var(--color-background-primary)":"var(--color-text-tertiary)",borderColor:"transparent",cursor:valid?"pointer":"not-allowed"}}>
          {initial.id?"Update Recipe":"Save Recipe"}
        </button>
      </div>
    </div>
  );
}

function RecipeCard({recipe,onView,onEdit,onDelete,onToggleFav}){
  return(
    <div style={{background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:"var(--border-radius-lg)",padding:"16px",display:"flex",flexDirection:"column",gap:8,cursor:"pointer",transition:"border-color 0.15s"}}
      onMouseEnter={e=>e.currentTarget.style.borderColor="var(--color-border-primary)"} onMouseLeave={e=>e.currentTarget.style.borderColor="var(--color-border-tertiary)"}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8}}>
        <div style={{flex:1}}>
          <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:4}}>
            <span style={{fontSize:16}}>{CATEGORY_ICONS[recipe.category]}</span>
            <span style={{fontSize:11,color:"var(--color-text-secondary)",background:"var(--color-background-secondary)",padding:"1px 8px",borderRadius:20,border:"0.5px solid var(--color-border-tertiary)"}}>{recipe.category}</span>
          </div>
          <h3 style={{margin:0,fontSize:15,fontWeight:500,color:"var(--color-text-primary)",lineHeight:1.3}}>{recipe.name}</h3>
        </div>
        <button onClick={e=>{e.stopPropagation();onToggleFav(recipe.id);}} style={{background:"none",border:"none",fontSize:16,cursor:"pointer",padding:2,color:recipe.isFavorite?"#ef4444":"var(--color-text-tertiary)"}}>
          {recipe.isFavorite?"♥":"♡"}
        </button>
      </div>

      <div style={{display:"flex",gap:12,fontSize:12,color:"var(--color-text-secondary)"}}>
        <span>⏱ {recipe.prepTime} min</span>
        <span>🧑‍🍳 {recipe.ingredients.length} ingredients</span>
      </div>
      <StarRating value={recipe.rating} readonly/>

      {recipe.tags.length>0&&(
        <div style={{display:"flex",flexWrap:"wrap",gap:4}}>
          {recipe.tags.slice(0,3).map(t=><Badge key={t} label={t}/>)}
          {recipe.tags.length>3&&<Badge label={`+${recipe.tags.length-3}`}/>}
        </div>
      )}

      <div style={{display:"flex",gap:6,marginTop:4}}>
        <button onClick={()=>onView(recipe)} style={{flex:1,padding:"6px 0",fontSize:12}}>View</button>
        <button onClick={()=>onEdit(recipe)} style={{flex:1,padding:"6px 0",fontSize:12}}>Edit</button>
        <button onClick={()=>onDelete(recipe.id)} style={{padding:"6px 12px",fontSize:12,color:"var(--color-text-danger)",borderColor:"var(--color-border-danger)"}}>Delete</button>
      </div>
    </div>
  );
}

function RecipeDetail({recipe,onClose,onEdit}){
  const [reading,setReading]=useState(false);
  const speak=()=>{
    if(!window.speechSynthesis)return;
    if(reading){window.speechSynthesis.cancel();setReading(false);return;}
    const txt=`${recipe.name}. Ingredients: ${recipe.ingredients.join(", ")}. Instructions: ${recipe.instructions}`;
    const utt=new SpeechSynthesisUtterance(txt);
    utt.onend=()=>setReading(false);
    window.speechSynthesis.speak(utt);
    setReading(true);
  };
  const hasNutrition=recipe.nutrition&&Object.values(recipe.nutrition).some(v=>v>0);
  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:16}}>
        <div>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
            <span style={{fontSize:24}}>{CATEGORY_ICONS[recipe.category]}</span>
            <span style={{fontSize:12,color:"var(--color-text-secondary)",background:"var(--color-background-secondary)",padding:"2px 10px",borderRadius:20,border:"0.5px solid var(--color-border-tertiary)"}}>{recipe.category}</span>
            {recipe.isFavorite&&<span style={{color:"#ef4444",fontSize:14}}>♥ Favorite</span>}
          </div>
          <h2 style={{margin:0,fontSize:20,fontWeight:500}}>{recipe.name}</h2>
          <div style={{display:"flex",gap:12,marginTop:6,fontSize:13,color:"var(--color-text-secondary)"}}>
            <span>⏱ {recipe.prepTime} min prep</span>
            <span>📅 {new Date(recipe.createdAt).toLocaleDateString()}</span>
          </div>
          <div style={{marginTop:6}}><StarRating value={recipe.rating} readonly/></div>
        </div>
        <div style={{display:"flex",gap:6}}>
          <button onClick={speak} style={{fontSize:12,padding:"6px 12px",color:reading?"var(--color-text-danger)":"var(--color-text-primary)"}}>
            {reading?"⏹ Stop":"▶ Read Aloud"}
          </button>
          <button onClick={()=>onEdit(recipe)} style={{fontSize:12,padding:"6px 12px"}}>Edit</button>
          <button onClick={onClose} style={{fontSize:12,padding:"6px 12px"}}>✕</button>
        </div>
      </div>

      {recipe.tags.length>0&&(
        <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:16}}>
          {recipe.tags.map(t=><span key={t} style={{fontSize:11,padding:"3px 10px",borderRadius:20,background:"var(--color-background-info)",color:"var(--color-text-info)",border:"0.5px solid var(--color-border-info)"}}>{t}</span>)}
        </div>
      )}

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:16}}>
        <div style={{background:"var(--color-background-secondary)",borderRadius:"var(--border-radius-lg)",padding:14}}>
          <h3 style={{margin:"0 0 10px",fontSize:13,fontWeight:500,color:"var(--color-text-secondary)",textTransform:"uppercase",letterSpacing:0.5}}>Ingredients</h3>
          {recipe.ingredients.map((ing,i)=>(
            <div key={i} style={{display:"flex",gap:8,padding:"4px 0",borderBottom:"0.5px solid var(--color-border-tertiary)",fontSize:13}}>
              <span style={{color:"var(--color-text-tertiary)"}}>•</span><span>{ing}</span>
            </div>
          ))}
        </div>

        {hasNutrition&&(
          <div style={{background:"var(--color-background-secondary)",borderRadius:"var(--border-radius-lg)",padding:14}}>
            <h3 style={{margin:"0 0 10px",fontSize:13,fontWeight:500,color:"var(--color-text-secondary)",textTransform:"uppercase",letterSpacing:0.5}}>Nutrition (per serving)</h3>
            {Object.entries(recipe.nutrition).filter(([,v])=>v>0).map(([k,v])=>(
              <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"4px 0",borderBottom:"0.5px solid var(--color-border-tertiary)",fontSize:13}}>
                <span style={{color:"var(--color-text-secondary)",textTransform:"capitalize"}}>{k}</span>
                <span style={{fontWeight:500}}>{v} {NUTRITIONAL_UNITS[k]}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{background:"var(--color-background-secondary)",borderRadius:"var(--border-radius-lg)",padding:14}}>
        <h3 style={{margin:"0 0 10px",fontSize:13,fontWeight:500,color:"var(--color-text-secondary)",textTransform:"uppercase",letterSpacing:0.5}}>Instructions</h3>
        <p style={{margin:0,fontSize:14,lineHeight:1.7,color:"var(--color-text-primary)",whiteSpace:"pre-wrap"}}>{recipe.instructions}</p>
      </div>
    </div>
  );
}

export default function RecipeManager(){
  const [recipes,setRecipes]=useState(()=>{
    try{const s=localStorage.getItem("rms_recipes");return s?JSON.parse(s):DEMO;}catch{return DEMO;}
  });
  const [view,setView]=useState("home");
  const [modal,setModal]=useState(null);
  const [search,setSearch]=useState("");
  const [filterCat,setFilterCat]=useState("All");
  const [filterFav,setFilterFav]=useState(false);
  const [sortBy,setSortBy]=useState("newest");
  const [selectedRecipe,setSelectedRecipe]=useState(null);
  const [editRecipe,setEditRecipe]=useState(null);
  const [deleteId,setDeleteId]=useState(null);
  const [toast,setToast]=useState(null);
  const [randomRecipe,setRandomRecipe]=useState(null);

  useEffect(()=>{try{localStorage.setItem("rms_recipes",JSON.stringify(recipes));}catch{};},[recipes]);

  const showToast=(msg,type="success")=>{setToast({msg,type});setTimeout(()=>setToast(null),2500);};

  const saveRecipe=(form)=>{
    if(editRecipe){
      setRecipes(r=>r.map(x=>x.id===editRecipe.id?{...form,id:editRecipe.id,createdAt:editRecipe.createdAt}:x));
      showToast("Recipe updated!");
    } else {
      setRecipes(r=>[{...form,id:uuid(),createdAt:Date.now()},...r]);
      showToast("Recipe saved!");
    }
    setModal(null);setEditRecipe(null);
  };

  const deleteRecipe=(id)=>{
    setRecipes(r=>r.filter(x=>x.id!==id));
    setDeleteId(null);setSelectedRecipe(null);
    showToast("Recipe deleted","danger");
  };

  const toggleFav=(id)=>setRecipes(r=>r.map(x=>x.id===id?{...x,isFavorite:!x.isFavorite}:x));

  const filtered=recipes.filter(r=>{
    const q=search.toLowerCase();
    const matchSearch=!q||r.name.toLowerCase().includes(q)||r.ingredients.some(i=>i.toLowerCase().includes(q))||r.tags.some(t=>t.toLowerCase().includes(q));
    const matchCat=filterCat==="All"||r.category===filterCat;
    const matchFav=!filterFav||r.isFavorite;
    return matchSearch&&matchCat&&matchFav;
  }).sort((a,b)=>{
    if(sortBy==="az")return a.name.localeCompare(b.name);
    if(sortBy==="rating")return b.rating-a.rating;
    if(sortBy==="time")return a.prepTime-b.prepTime;
    if(sortBy==="oldest")return a.createdAt-b.createdAt;
    return b.createdAt-a.createdAt;
  });

  const stats={total:recipes.length,fav:recipes.filter(r=>r.isFavorite).length,cats:[...new Set(recipes.map(r=>r.category))].length,avgRating:recipes.length?(recipes.reduce((s,r)=>s+r.rating,0)/recipes.length).toFixed(1):0};

  const getRandomRecipe=()=>{
    if(!recipes.length)return;
    const r=recipes[Math.floor(Math.random()*recipes.length)];
    setRandomRecipe(r);setModal("random");
  };

  const openEdit=(recipe)=>{setEditRecipe(recipe);setModal("form");setSelectedRecipe(null);};

  return(
    <div style={{minHeight:"100vh",padding:"0 0 40px",fontFamily:"var(--font-sans)"}}>
      <h2 className="sr-only">Recipe Management System — browse, add, search, and manage your recipes</h2>

      {toast&&(
        <div style={{position:"fixed",top:16,right:16,zIndex:999,padding:"10px 20px",borderRadius:"var(--border-radius-md)",background:toast.type==="danger"?"var(--color-background-danger)":"var(--color-background-success)",color:toast.type==="danger"?"var(--color-text-danger)":"var(--color-text-success)",border:`0.5px solid ${toast.type==="danger"?"var(--color-border-danger)":"var(--color-border-success)"}`,fontSize:14,fontWeight:500,boxShadow:"0 2px 12px rgba(0,0,0,0.1)"}}>
          {toast.type==="danger"?"🗑":"✓"} {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{borderBottom:"0.5px solid var(--color-border-tertiary)",marginBottom:20,paddingBottom:14,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div>
          <h1 style={{margin:0,fontSize:22,fontWeight:500}}>🍳 Recipe Manager</h1>
          <p style={{margin:"2px 0 0",fontSize:13,color:"var(--color-text-secondary)"}}>{recipes.length} recipes in your collection</p>
        </div>
        <div style={{display:"flex",gap:8}}>
          <button onClick={getRandomRecipe} style={{fontSize:13,padding:"7px 14px"}}>🎲 Surprise Me</button>
          <button onClick={()=>{setEditRecipe(null);setModal("form");}} style={{fontSize:13,padding:"7px 14px",background:"var(--color-text-primary)",color:"var(--color-background-primary)",borderColor:"transparent"}}>+ New Recipe</button>
        </div>
      </div>

      {/* Stats */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,marginBottom:20}}>
        {[{label:"Total Recipes",val:stats.total,icon:"📚"},{label:"Favorites",val:stats.fav,icon:"♥"},{label:"Categories",val:stats.cats,icon:"🗂"},{label:"Avg Rating",val:stats.avgRating+"★",icon:"⭐"}].map(s=>(
          <div key={s.label} style={{background:"var(--color-background-secondary)",borderRadius:"var(--border-radius-md)",padding:"12px 14px",textAlign:"center"}}>
            <div style={{fontSize:20,marginBottom:4}}>{s.icon}</div>
            <div style={{fontSize:22,fontWeight:500}}>{s.val}</div>
            <div style={{fontSize:11,color:"var(--color-text-secondary)",marginTop:2}}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Search & Filters */}
      <div style={{display:"flex",gap:10,marginBottom:16,flexWrap:"wrap"}}>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 Search by name, ingredient, or tag..." style={{flex:"1 1 200px",minWidth:180}}/>
        <select value={filterCat} onChange={e=>setFilterCat(e.target.value)} style={{minWidth:120}}>
          <option value="All">All Categories</option>
          {CATEGORIES.map(c=><option key={c}>{c}</option>)}
        </select>
        <select value={sortBy} onChange={e=>setSortBy(e.target.value)} style={{minWidth:110}}>
          {SORT_OPTIONS.map(o=><option key={o.val} value={o.val}>{o.label}</option>)}
        </select>
        <label style={{display:"flex",alignItems:"center",gap:6,fontSize:13,cursor:"pointer",padding:"0 8px",border:"0.5px solid var(--color-border-secondary)",borderRadius:"var(--border-radius-md)",whiteSpace:"nowrap"}}>
          <input type="checkbox" checked={filterFav} onChange={e=>setFilterFav(e.target.checked)} style={{width:14,height:14}}/>
          ♥ Favorites only
        </label>
      </div>

      {/* Category Quick Filter */}
      <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:16}}>
        {["All",...CATEGORIES].map(c=>(
          <button key={c} onClick={()=>setFilterCat(c)}
            style={{padding:"4px 12px",fontSize:12,borderRadius:20,background:filterCat===c?"var(--color-text-primary)":"var(--color-background-secondary)",color:filterCat===c?"var(--color-background-primary)":"var(--color-text-secondary)",border:`0.5px solid ${filterCat===c?"var(--color-text-primary)":"var(--color-border-tertiary)"}`,cursor:"pointer",transition:"all 0.15s"}}>
            {c==="All"?"All":CATEGORY_ICONS[c]+" "+c}
          </button>
        ))}
      </div>

      {/* Recipe Grid */}
      {filtered.length===0?(
        <div style={{textAlign:"center",padding:"60px 20px",color:"var(--color-text-tertiary)"}}>
          <div style={{fontSize:40,marginBottom:12}}>{search||filterCat!=="All"?"🔍":"🍽️"}</div>
          <p style={{margin:0,fontSize:15}}>{search||filterCat!=="All"?"No recipes match your search":"No recipes yet — add your first one!"}</p>
          {!search&&filterCat==="All"&&<button onClick={()=>{setEditRecipe(null);setModal("form");}} style={{marginTop:16,padding:"8px 20px"}}>+ Add Recipe</button>}
        </div>
      ):(
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))",gap:14}}>
          {filtered.map(r=>(
            <RecipeCard key={r.id} recipe={r} onView={setSelectedRecipe} onEdit={openEdit} onDelete={id=>{setDeleteId(id);}} onToggleFav={toggleFav}/>
          ))}
        </div>
      )}

      {/* Modals */}
      {(modal||selectedRecipe||deleteId)&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.45)",zIndex:100,display:"flex",alignItems:"flex-start",justifyContent:"center",padding:"32px 16px",overflowY:"auto"}}
          onClick={e=>{if(e.target===e.currentTarget){setModal(null);setSelectedRecipe(null);setDeleteId(null);setEditRecipe(null);}}}>
          <div style={{background:"var(--color-background-primary)",borderRadius:"var(--border-radius-lg)",border:"0.5px solid var(--color-border-tertiary)",width:"100%",maxWidth:600,padding:24,maxHeight:"90vh",overflowY:"auto"}}
            onClick={e=>e.stopPropagation()}>

            {modal==="form"&&(
              <>
                <h2 style={{margin:"0 0 16px",fontSize:18,fontWeight:500}}>{editRecipe?"Edit Recipe":"New Recipe"}</h2>
                <RecipeForm initial={editRecipe||{}} onSave={saveRecipe} onCancel={()=>{setModal(null);setEditRecipe(null);}}/>
              </>
            )}

            {modal==="random"&&randomRecipe&&(
              <>
                <div style={{textAlign:"center",marginBottom:16}}>
                  <div style={{fontSize:32}}>🎲</div>
                  <p style={{margin:"4px 0 0",fontSize:13,color:"var(--color-text-secondary)"}}>Here's your surprise recipe!</p>
                </div>
                <RecipeDetail recipe={randomRecipe} onClose={()=>{setModal(null);setRandomRecipe(null);}} onEdit={r=>{openEdit(r);setRandomRecipe(null);}}/>
                <div style={{marginTop:16,display:"flex",gap:10,justifyContent:"center"}}>
                  <button onClick={getRandomRecipe}>🎲 Another one</button>
                  <button onClick={()=>{setModal(null);setRandomRecipe(null);}}>Close</button>
                </div>
              </>
            )}

            {selectedRecipe&&(
              <RecipeDetail recipe={selectedRecipe} onClose={()=>setSelectedRecipe(null)} onEdit={r=>{openEdit(r);}}/>
            )}

            {deleteId&&(
              <div style={{textAlign:"center",padding:"20px 0"}}>
                <div style={{fontSize:40,marginBottom:12}}>🗑️</div>
                <h2 style={{margin:"0 0 8px",fontSize:18,fontWeight:500}}>Delete Recipe?</h2>
                <p style={{margin:"0 0 24px",fontSize:14,color:"var(--color-text-secondary)"}}>This action cannot be undone.</p>
                <div style={{display:"flex",gap:10,justifyContent:"center"}}>
                  <button onClick={()=>setDeleteId(null)}>Cancel</button>
                  <button onClick={()=>deleteRecipe(deleteId)} style={{color:"var(--color-text-danger)",borderColor:"var(--color-border-danger)"}}>Yes, Delete</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
