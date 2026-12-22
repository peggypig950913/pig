// 使用 Vue 3。共用物品資料：預先建立 6 筆；localStorage 讓新增的物品保留在瀏覽器中。
const defaultItems = [
 {id:"item-8f3a9b2e1d",name:"白色無線藍牙耳機",category:"電子產品",status:"遺失",location:"圖書館 3 樓閱覽區",date:"2026-03-04",description:"白色充電盒外殼，盒蓋上貼著一張藍色圓形貼紙，裡面是左耳耳機。最後一次使用是在圖書館 3 樓閱覽區。",contact:"圖書館櫃檯分機 2201",reporter:"王同學",image:"https://files.cdn-files-a.com/admin/system_photos_stock/800_6af65dd6d2ebc.jpg?ratio=16:9&format=avif"},
 {id:"item-9d4e2f7a1c",name:"深藍色棒球外套",category:"衣物",status:"拾獲",location:"活動中心 2 樓看台",date:"2026-03-02",description:"深藍色棒球外套，左胸繡有名字縮寫 Y.H.，尺寸為 M，袖口有些許磨損。活動結束後於活動中心看台撿獲。",contact:"學務處 04-1234-5678",reporter:"李同學",image:"https://files.cdn-files-a.com/uploads/12784626/800_un-6b1e860f28d51.jpg?ratio=3:2&format=avif"},
 {id:"item-3c7d1a4b8e",name:"黑色行動電源",category:"電子產品",status:"拾獲",location:"體育館一樓櫃檯",date:"2026-03-05",description:"10000mAh 黑色行動電源，背面有姓名貼紙但字跡已模糊，附一條短短的充電線。",contact:"體育館櫃檯分機 1508",reporter:"陳同學",image:"https://files.cdn-files-a.com/admin/system_photos_stock/800_6af7511824bf7.jpg?ratio=16:9&format=avif"},
 {id:"item-6b2f9c0d3a",name:"學生證（王同學）",category:"其他",status:"拾獲",location:"教學大樓 A 棟 2 樓走廊",date:"2026-03-03",description:"學生證一張，姓名為王同學，卡套是透明款式。已送交學務處服務台保管。",contact:"學務處服務台",reporter:"活動組",image:"https://files.cdn-files-a.com/admin/system_photos_stock/800_696770a58d3d7.jpg?ratio=16:9&format=avif"},
 {id:"item-1a8c5b6e2f",name:"無印風格線圈筆記本",category:"文具",status:"遺失",location:"教學大樓 A201 教室",date:"2026-03-06",description:"米白色線圈筆記本，封面沒有任何圖案，內頁有經濟學課堂筆記與幾張手寫公式。",contact:"a201@example.edu.tw",reporter:"林同學",image:"https://files.cdn-files-a.com/admin/system_photos_stock/800_696123c206e7c.jpg?ratio=16:9&format=avif"},
 {id:"item-5f9b3d8c7a",name:"不鏽鋼保溫瓶",category:"其他",status:"遺失",location:"學生餐廳二樓座位區",date:"2026-03-05",description:"銀色不鏽鋼保溫瓶，容量約 500ml，瓶身有一圈黑色矽膠杯套，杯套上貼著一張貓咪貼紙。",contact:"student@example.edu.tw",reporter:"張同學",image:"https://files.cdn-files-a.com/admin/system_photos_stock/800_6af3c23a24d0f.jpg?ratio=16:9&format=avif"}
];

const SUPABASE_URL="https://ecpommgrypkhemlrdzcg.supabase.co";
const SUPABASE_KEY="sb_publishable_SXn-1QUdHtmZP4yStXO-pg_a3j46MNE";
const supabaseClient=window.supabase?.createClient(SUPABASE_URL,SUPABASE_KEY);

async function getItems(){
 const extra=JSON.parse(localStorage.getItem("campusLostItems")||"[]");
 if(!supabaseClient)return mergeItems(extra);
 try{
  let result=await supabaseClient
   .from("lost_items")
   .select("id,name,category,status,location,date,description,contact,reporter,image,review_status,created_at")
   .order("created_at",{ascending:false});
  if(result.error?.code==="42703"){
   result=await supabaseClient
    .from("lost_items")
    .select("id,name,category,status,location,date,description,contact,reporter,image,created_at")
    .order("created_at",{ascending:false});
  }
  if(result.error)throw result.error;
  const cloudItems=(result.data||[]).map(item=>({...item,image:item.image||"",review_status:item.review_status||"未領取"}));
  return mergeItems(cloudItems);
 }catch(error){
  console.error("無法從 Supabase 讀取物品：",error);
  return mergeItems(extra);
 }
}
function mergeItems(...itemGroups){
 const combined=new Map(defaultItems.map(item=>[item.id,item]));
 itemGroups.flat().forEach(item=>{
  const base=combined.get(item.id);
  combined.set(item.id,{...base,...item,image:item.image||base?.image||""});
 });
 const time=item=>item.created_at||item.date||"";
 return [...combined.values()].sort((a,b)=>time(b).localeCompare(time(a)));
}
// 物品卡片元件：首頁和列表頁共用
const ItemCard={
 props:["item"],
 data(){return {imageFailed:false}},
 template:`
 <a class="item-card" :href="'item.html?app_key='+encodeURIComponent(item.id)">
  <div class="item-card-media">
   <img v-if="item.image && !imageFailed" :src="item.image" :alt="item.name+'的照片'" @error="imageFailed=true">
   <div v-else class="item-card-placeholder">暫無圖片</div>
   <span class="status-pill" :class="item.status==='遺失'?'status-lost':'status-found'">{{ item.status }}</span>
  </div>
  <div class="item-card-body">
   <p class="item-category">{{ item.category }}</p>
   <h3 class="item-name">{{ item.name }}</h3>
   <p class="review-status">審核狀態：{{ item.review_status || '未領取' }}</p>
   <p class="item-desc">{{ item.description }}</p>
   <div class="item-meta"><span><i class="fa-solid fa-location-dot"></i> {{ item.location }}</span><span>{{ item.date }}</span></div>
  </div>
 </a>`
};

function setupNav(){
 const open=document.getElementById("navOpenButton"),close=document.getElementById("navCloseButton"),overlay=document.getElementById("navOverlay");
 if(open)open.addEventListener("click",()=>{overlay.classList.add("open");overlay.setAttribute("aria-hidden","false")});
 if(close)close.addEventListener("click",()=>{overlay.classList.remove("open");overlay.setAttribute("aria-hidden","true")});
}
setupNav();

// 首頁：最新三筆物品
const HomePage={
 data(){return {items:[],loaded:false}},
 computed:{latest(){return this.items.slice(0,3)}},
 async mounted(){this.items=await getItems();this.loaded=true}
};

// 列表頁：關鍵字、分類、狀態篩選
const ListPage={
 data(){
  const params=new URLSearchParams(location.search);
  const query=params.get("app_q")||"";
  return {items:[],loaded:false,keyword:query,query,category:params.get("app_cat")||"",status:""};
 },
 computed:{
  results(){
   const q=this.query.toLowerCase();
   return this.items.filter(item=>
    (!this.category||item.category===this.category)&&
    (!this.status||item.status===this.status)&&
    (!q||`${item.name} ${item.category} ${item.location} ${item.description}`.toLowerCase().includes(q)));
  }
 },
 methods:{reset(){this.keyword=this.query=this.category=this.status=""}},
 async mounted(){this.items=await getItems();this.loaded=true}
};

// 詳情頁：依網址的 app_key 找出物品
const DetailPage={
 data(){return {item:{},imageFailed:false}},
 async mounted(){
  const id=new URLSearchParams(location.search).get("app_key");
  const items=await getItems();
  this.item=items.find(v=>v.id===id)||items[0];
 }
};

// 刊登頁：v-model 表單、照片上傳、寫入 Supabase
const emptyForm=()=>({name:"",category:"",status:"拾獲",location:"",date:"",description:"",contact:"",reporter:""});
const PostPage={
 data(){return {form:emptyForm(),file:null,preview:"",message:"",ok:false}},
 methods:{
  show(message,ok=false){this.message=message;this.ok=ok},
  pickPhoto(event){
   const file=event.target.files[0];
   if(!file)return;
   if(file.size>2*1024*1024){
    event.target.value="";
    return this.show("圖片大小請勿超過 2MB。");
   }
   this.file=file;
   const reader=new FileReader();
   reader.onload=()=>{this.preview=reader.result};
   reader.readAsDataURL(file);
  },
  async submit(){
   const f=this.form;
   const itemId="item-"+Date.now().toString(36);
   let imageUrl="";
   if(supabaseClient&&this.file){
    const extension=(this.file.name.split(".").pop()||"jpg").toLowerCase().replace(/[^a-z0-9]/g,"");
    const path=`${itemId}.${extension}`;
    const bucket=supabaseClient.storage.from("item-images");
    const {error}=await bucket.upload(path,this.file,{cacheControl:"3600",upsert:false});
    if(error){
     console.error("Supabase Storage 上傳失敗：",error);
     return this.show("圖片上傳失敗："+error.message);
    }
    imageUrl=bucket.getPublicUrl(path).data.publicUrl;
   }
   const item={id:itemId,name:f.name.trim(),category:f.category,status:f.status,location:f.location.trim(),date:f.date||new Date().toISOString().slice(0,10),description:f.description.trim()||"刊登者尚未提供詳細描述。",contact:f.contact.trim()||"請透過刊登頁聯絡刊登者",reporter:f.reporter.trim()||"匿名使用者",image:imageUrl,review_status:"未領取"};
   if(supabaseClient){
    const {error}=await supabaseClient.from("lost_items").insert([item]);
    if(error){
     console.error("Supabase 刊登失敗：",error);
     return this.show("雲端刊登失敗："+error.message);
    }
    this.show("刊登成功！",true);
   }else{
    const extra=JSON.parse(localStorage.getItem("campusLostItems")||"[]");
    localStorage.setItem("campusLostItems",JSON.stringify([item,...extra]));
    this.show("刊登成功！物品已加入本機列表。",true);
   }
   this.form=emptyForm();
   this.file=null;
   this.preview="";
   this.$refs.file.value="";
  }
 }
};

// 依目前頁面啟動對應的 Vue 元件
const pages={"items.html":ListPage,"item.html":DetailPage,"post.html":PostPage};
const fileName=location.pathname.split("/").pop();
const options=pages[fileName]||pages[fileName+".html"]||HomePage;
Vue.createApp(options).component("item-card",ItemCard).mount("#app");
