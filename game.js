'use strict';

const N = 12;
const WALL_HEIGHT = 2.65;
const SAVE_KEY = 'nha-ti-hon.house.v1';
const HOMES_KEY = 'nha-ti-hon.collection.v1';
const $ = id => document.getElementById(id);
const canvas = $('scene');
const ctx = canvas.getContext('2d');
const viewport = $('viewport');
const floorTypes = {
  oak: { name:'Sàn gỗ sáng', color:'#e5bc87', detail:'#c99661' },
  walnut: { name:'Sàn óc chó', color:'#ac7b60', detail:'#96634a' },
  tile: { name:'Gạch kem', color:'#f1e6d2', detail:'#d9cbb2' },
  mint: { name:'Gạch xanh', color:'#bcd4c3', detail:'#a0bda9' },
  herring: { name:'Gỗ xương cá', color:'#d3a981', detail:'#a97759' },
  marble: { name:'Đá cẩm thạch', color:'#efebee', detail:'#c3b4c6' },
  terrazzo: { name:'Gạch terrazzo', color:'#eadccf', detail:'#b89a92' },
  checker: { name:'Gạch bàn cờ', color:'#ede5f4', detail:'#b4a1c9' },
  deck: { name:'Sàn gỗ ngoài trời', color:'#b88864', detail:'#895d47' },
  lawn: { name:'Thảm cỏ', color:'#acc18d', detail:'#809f73' },
  stone: { name:'Đá lát sân', color:'#c9c3c2', detail:'#a69a9f' },
  mosaic: { name:'Gạch mosaic', color:'#b3c7d6', detail:'#829db1' },
  violetMosaic: { name:'Gạch mosaic tím', color:'#d8c6ea', detail:'#a58bbf' },
  roseChecker: { name:'Gạch bàn cờ hồng', color:'#f7e6eb', detail:'#cf9cae' },
  pearlMarble: { name:'Đá vân ngọc trai', color:'#f6e9dc', detail:'#cba8a5' },
  gardenPavers: { name:'Đá lát sân vườn', color:'#d3c7a9', detail:'#9d936f' }
};
const wallTypes = {
  plaster: { name:'Tường trắng', color:'#f5eee0' },
  sage: { name:'Tường xanh lá', color:'#a8c5ae' },
  rose: { name:'Tường hồng', color:'#e5bcb4' },
  lavender: { name:'Tường tím nhạt', color:'#d4c3e9' },
  brick: { name:'Tường gạch đỏ', color:'#be8b79', texture:'brick' },
  concrete: { name:'Tường bê tông', color:'#bac4c9', texture:'panel' },
  woodwall: { name:'Vách lam gỗ', color:'#bb987b', texture:'wood' },
  glasswall: { name:'Vách kính', color:'#a9c5d3', texture:'glass' },
  half: { name:'Tường thấp', color:'#d9c8b5', height:1.05 },
  rail: { name:'Lan can gỗ', color:'#b58d73', height:1.05, texture:'rail' },
  blueBrick: { name:'Tường gạch xanh khói', color:'#aebed1', texture:'brick' },
  ivoryWood: { name:'Vách lam màu ngà', color:'#e7d9b9', texture:'wood' }
};
const openingTypes = {
  oakDoor:{name:'Cửa gỗ',kind:'door',w:.83,h:2.08,low:0,frame:'#9f765e',color:'#cfaa8b'},
  whiteDoor:{name:'Cửa pano trắng',kind:'door',w:.82,h:2.11,low:0,frame:'#a3989f',color:'#f7eee8'},
  glassDoor:{name:'Cửa kính khung đen',kind:'door',w:.87,h:2.17,low:0,frame:'#645767',color:'#b8d8dc'},
  arch:{name:'Ô cửa vòm',kind:'arch',w:.86,h:2.22,low:0,frame:'#bb9eb7',color:'#e9d7e5'},
  window:{name:'Cửa sổ hai cánh',kind:'window',w:.82,h:1.08,low:.99,frame:'#947a9c',color:'#b2d3dc'},
  tallWindow:{name:'Cửa sổ cao',kind:'window',w:.85,h:1.60,low:.54,frame:'#796984',color:'#b4d6dc'},
  smallWindow:{name:'Cửa sổ phòng tắm',kind:'window',w:.61,h:.72,low:1.43,frame:'#a498a7',color:'#d2e8e8'}
};
const styles = {
  nordic:{ name:'Bắc Âu', fabric:'#e9e1c7', accent:'#adbf92', wood:'#b8885b' },
  japandi:{ name:'Japandi', fabric:'#d7bca2', accent:'#b88666', wood:'#876145' },
  pastel:{ name:'Pastel', fabric:'#d8cae8', accent:'#e8aeb5', wood:'#e6ccc0' }
};
const furniture = {
  bed:     { name:'Giường đôi', w:1.6,d:2,h:.93,surface:.64,top:[.035,.6,1.53,1.37],rooms:['bedroom'] },
  sofa:    { name:'Sofa dài', w:2,d:.9,h:.86,top:[.17,.24,1.66,.66],surface:.45,rooms:['living'] },
  armchair:{ name:'Ghế bành', w:.91,d:.89,h:.88,top:[.16,.25,.59,.60],surface:.45,rooms:['living'] },
  coffee:  { name:'Bàn trà', w:1.15,d:.62,h:.42,top:[0,0,1.15,.62],rooms:['living'] },
  tv:      { name:'Tivi và tủ', w:1.55,d:.42,h:1.16,rooms:['living'] },
  shelf:   { name:'Kệ gỗ', w:1.55,d:.5,h:1.2,top:[0,0,1.55,.5],rooms:['living','bedroom','office'] },
  wardrobe:{ name:'Tủ quần áo', w:1.58,d:.62,h:2.05,rooms:['bedroom'] },
  night:   { name:'Tủ đầu giường', w:.52,d:.45,h:.57,top:[0,0,.52,.45],rooms:['bedroom'] },
  single:  { name:'Giường đơn', w:.95,d:1.95,h:.76,surface:.58,top:[.04,.59,.87,1.32],rooms:['bedroom'] },
  drawers: { name:'Tủ ngăn kéo', w:1.02,d:.47,h:.9,top:[0,0,1.02,.47],rooms:['bedroom','office'] },
  desk:    { name:'Bàn làm việc', w:1.25,d:.62,h:.76,top:[0,0,1.25,.62],rooms:['office','bedroom'] },
  chair:   { name:'Ghế tựa', w:.55,d:.57,h:.85,top:[0,.15,.55,.42],surface:.47,rooms:['kitchen','office'] },
  table:   { name:'Bàn tròn', w:1,d:1,h:.75,top:[.15,.15,.7,.7],rooms:['kitchen','living'] },
  dining:  { name:'Bàn ăn 4 chỗ', w:1.45,d:.82,h:.76,top:[0,0,1.45,.82],rooms:['kitchen'] },
  fridge:  { name:'Tủ lạnh', w:.75,d:.72,h:1.85,top:[0,0,.75,.72],rooms:['kitchen'] },
  stove:   { name:'Bếp & lò nướng', w:.65,d:.64,h:.91,rooms:['kitchen'] },
  counter: { name:'Tủ bếp mặt đá', w:1.05,d:.64,h:.9,top:[0,0,1.05,.64],rooms:['kitchen'] },
  sink:    { name:'Chậu rửa bếp', w:1,d:.64,h:1.1,rooms:['kitchen'] },
  island:  { name:'Đảo bếp', w:1.5,d:.76,h:.94,top:[0,0,1.5,.76],rooms:['kitchen'] },
  stool:   { name:'Ghế quầy bếp', w:.45,d:.45,h:.68,top:[.06,.06,.33,.33],rooms:['kitchen'] },
  toilet:  { name:'Bồn cầu', w:.43,d:.7,h:.79,rooms:['bath'] },
  vanity:  { name:'Lavabo & tủ', w:.82,d:.52,h:1.05,rooms:['bath'] },
  bathtub: { name:'Bồn tắm', w:1.68,d:.74,h:.57,rooms:['bath'] },
  shower:  { name:'Buồng tắm đứng', w:.92,d:.92,h:2.04,rooms:['bath'] },
  washer:  { name:'Máy giặt', w:.62,d:.65,h:.87,top:[0,0,.62,.65],rooms:['bath'] },
  towel:   { name:'Kệ khăn tắm', w:.55,d:.36,h:1.25,top:[0,0,.55,.36],rooms:['bath'] },
  bookcase:{ name:'Tủ sách cao', w:1.08,d:.39,h:1.85,top:[0,0,1.08,.39],rooms:['office','living'] },
  filing:  { name:'Tủ hồ sơ', w:.49,d:.54,h:.72,top:[0,0,.49,.54],rooms:['office'] }
};
const decor = {
  bear:  { name:'Gấu bông', w:.34,d:.28,h:.35,small:true,color:'#c58a59' },
  box:   { name:'Hộp đựng đồ', w:.4,d:.31,h:.23,small:true,color:'#c6a1a4',top:[0,0,.4,.31] },
  books: { name:'Chồng sách', w:.32,d:.24,h:.1,small:true,color:'#658080',top:[.02,.02,.28,.19] },
  plant: { name:'Chậu cây nhỏ', w:.35,d:.35,h:.57,small:true,color:'#6a9968' },
  lamp:  { name:'Đèn bàn', w:.27,d:.27,h:.42,small:true,color:'#f3cc81' },
  rug:   { name:'Thảm dệt', w:2,d:1.55,h:.025,rug:true,color:'#c6a78c' },
  person:{ name:'Người mẫu', w:.42,d:.36,h:1.6,color:'#628b73' },
  kettle:{ name:'Ấm nước', w:.26,d:.21,h:.23,small:true,color:'#6d8f84' },
  board: { name:'Thớt gỗ', w:.36,d:.26,h:.035,small:true,color:'#aa784c',top:[.02,.02,.32,.22] },
  bowl:  { name:'Tô trái cây', w:.31,d:.31,h:.2,small:true,color:'#eee3c8' },
  soap:  { name:'Chai xà phòng', w:.12,d:.13,h:.23,small:true,color:'#8dacaa' },
  towels:{ name:'Chồng khăn', w:.33,d:.25,h:.17,small:true,color:'#bcd2c5',top:[.02,.02,.29,.21] },
  basket:{ name:'Giỏ đồ giặt', w:.43,d:.41,h:.53,color:'#b59069' },
  laptop:{ name:'Laptop', w:.32,d:.25,h:.22,small:true,color:'#8ea4a5' }
};
Object.assign(furniture,extraFurniture);
Object.assign(decor,extraDecor);
const spec = {...furniture,...decor};
const thumbnailCache = new Map();
const searchKey=value=>value.toLowerCase().replaceAll('đ','d').normalize('NFD').replace(/\p{Diacritic}/gu,'');
const clone = value => JSON.parse(JSON.stringify(value));
const all = (menu, type) => Object.entries(menu).map(([id,item]) => ({...item,id,type}));
const empty = () => ({floors:{},walls:{},openings:{},items:[],next:1});
const cell = (x,y) => x+','+y;
const edge = (dir,x,y) => dir+','+x+','+y;
const bound = (value,lo,hi) => Math.max(lo,Math.min(hi,value));
const grid = value => Math.round(value*10)/10;
const meters = value => String(value).replace('.',',');
const fitRoom = () => ({
  view:'3d', angle:0, pitch:Math.PI/6, wallMode:'cut', zoom:1, panX:0, panY:0
});
let camera = fitRoom();
let tab = 'furniture';
let tool = {type:'select'};
let selected = null;
let hover = null;
let floorStart = null;
let wallStart = null;
let gesture = null;
let catalogDrag = null;
let panMode = false;
let undo = [];
let redo = [];
let hits = [];
let W = 0, H = 0;
let info = '';
let renderFrame=0;
let cameraSave=0;
let orbitFrame=0;
let orbitTarget=null;

function createItem(state,id,x,y,rotation=0,style='nordic',parent=null) {
  const under = state.items.find(item=>item.key===parent);
  const z = under ? under.z+(spec[under.id].surface ?? spec[under.id].h) : 0;
  const item = {key:state.next++,id,x,y,z,rotation,style,parent};
  state.items.push(item);
  return item;
}

function example() {
  const state = empty();
  for(let y=3;y<=8;y++){
    for(let x=2;x<=9;x++){
      state.floors[cell(x,y)] = x<5 && y<6 ? 'oak' : x>=8 && y<=5 ? 'tile' : 'oak';
    }
  }
  for(let x=2;x<=9;x++){
    state.walls[edge('h',x,3)] = x<6 ? 'sage':'plaster';
    state.walls[edge('h',x,9)] = 'plaster';
  }
  for(let y=3;y<=8;y++){
    state.walls[edge('v',2,y)] = 'plaster';
    if(y!==7) state.walls[edge('v',10,y)] = 'plaster';
  }
  for(let y=3;y<=5;y++) state.walls[edge('v',5,y)] = 'sage';
  const bed = createItem(state,'bed',2.7,3.4,0,'pastel');
  createItem(state,'bear',3.7,4.1,0,'nordic',bed.key);
  const shelf = createItem(state,'shelf',6,3.35,0,'japandi');
  const box = createItem(state,'box',6.14,3.43,0,'pastel',shelf.key);
  createItem(state,'books',6.18,3.49,0,'nordic',box.key);
  createItem(state,'plant',7.01,3.42,0,'nordic',shelf.key);
  createItem(state,'rug',6.32,6.16);
  createItem(state,'sofa',6.3,5.3,0,'nordic');
  const table = createItem(state,'table',6.82,6.52,0,'japandi');
  createItem(state,'books',7.08,6.81,0,'japandi',table.key);
  const desk = createItem(state,'desk',8.4,3.5,0,'nordic');
  createItem(state,'lamp',9.24,3.68,0,'nordic',desk.key);
  createItem(state,'chair',8.72,4.4,2,'nordic');
  createItem(state,'person',4.7,7.25);
  return state;
}

function readHomeShelf(){
  const saved=JSON.parse(localStorage.getItem(HOMES_KEY));
  return saved?.version===1 && Array.isArray(saved.records) ? saved : null;
}

function homeName(value){
  return typeof value==='string' ? value.trim().slice(0,60) : '';
}

function makeHome(design,cameraState,name=''){
  return {id:crypto.randomUUID(),name,edited:false,updatedAt:Date.now(),house:design,camera:cameraState};
}

function restoreHome(record){
  if(!record || typeof record.id!=='string') return null;
  const data=normalizeSave({version:1,house:record.house,camera:record.camera});
  if(!data) return null;
  return {...data,id:record.id,name:homeName(record.name),edited:record.edited===true,
    updatedAt:Number.isFinite(record.updatedAt)?record.updatedAt:0};
}

function readHomes(){
  try{
    const shelf=readHomeShelf();
    const records=shelf?.records??[];
    const active=restoreHome(records.find(record=>record?.id===shelf.activeId))??
      records.map(restoreHome).find(Boolean);
    if(active) return {active,records};
  }catch{}
  try{
    const data=normalizeSave(JSON.parse(localStorage.getItem(SAVE_KEY)));
    if(data){
      const active=makeHome(data.house,data.camera,'Nhà từ bản cũ');
      return {active,records:[active]};
    }
  }catch{}
  return {active:makeHome(example(),fitRoom()),records:[]};
}

const homeShelf=readHomes();
let activeHome=homeShelf.active;
let homeRecords=homeShelf.records;
let house=activeHome.house;
camera=activeHome.camera;
let nameTarget=null;

function latestHomes(){
  try { return readHomeShelf()?.records??homeRecords; }
  catch { return homeRecords; }
}

function persistHomes(activeId,updates){
  try{
    const merged=new Map([...latestHomes(),...updates].filter(Boolean).map(record=>[record.id,record]));
    const records=[...merged.values()].filter(record=>record.id===activeId||record.name||record.edited);
    localStorage.setItem(HOMES_KEY,JSON.stringify({version:1,activeId,records}));
    homeRecords=records;
    $('saveState').textContent='Đã lưu trên trình duyệt';
    return true;
  }catch{
    $('saveState').textContent='Chưa lưu được';
    return false;
  }
}

function save(edited=false){
  const previous=latestHomes().find(record=>record?.id===activeHome.id);
  activeHome={...activeHome,name:previous?.name??activeHome.name,edited:activeHome.edited||edited,
    updatedAt:edited?Date.now():activeHome.updatedAt,house,camera};
  return persistHomes(activeHome.id,[activeHome]);
}

function openHouseName(record){
  nameTarget=record.id;
  $('houseNameInput').value=record.name;
  $('houseNameStatus').textContent='';
  $('houseNameDialog').showModal();
  $('houseNameInput').select();
}

function requestHouseSave(){
  if(!activeHome.name) return openHouseName(activeHome);
  if(save()) message('Đã lưu '+activeHome.name+'.');
  else message('Không lưu được. Kiểm tra dung lượng trình duyệt hoặc tải bản sao.');
}

function showHouseList(){
  const records=latestHomes().filter(record=>record?.name||record?.edited)
    .sort((first,second)=>second.updatedAt-first.updatedAt);
  const list=$('houseList');
  list.replaceChildren();
  $('houseListStatus').textContent='';
  if(!records.length){
    const emptyState=document.createElement('p');
    emptyState.textContent='Chưa có nhà trong danh sách. Bấm Lưu nhà để đặt tên cho căn đang xây.';
    list.append(emptyState);
    return;
  }
  for(const record of records){
    const row=document.createElement('div');
    row.className='saved-house';
    const details=document.createElement('div');
    const title=document.createElement('strong');
    title.textContent=record.name||'Nhà chưa đặt tên';
    const summary=document.createElement('small');
    const size=Object.keys(record.house?.floors??{}).length;
    const items=record.house?.items?.length??0;
    const current=record.id===activeHome.id;
    summary.textContent=(current?'Đang mở · ':'')+size+' m² sàn · '+items+' món';
    details.append(title,summary);
    const actions=document.createElement('div');
    actions.className='saved-house-actions';
    const rename=document.createElement('button');
    rename.type='button';
    rename.textContent='Đổi tên';
    rename.setAttribute('aria-label','Đổi tên '+title.textContent);
    rename.onclick=()=>openHouseName(record);
    const open=document.createElement('button');
    open.type='button';
    open.textContent=current?'Xây tiếp':'Mở nhà';
    open.setAttribute('aria-label',current?'Xây tiếp '+title.textContent:'Mở '+title.textContent);
    open.onclick=()=>{
      if(current) return $('housesDialog').close();
      const target=restoreHome(latestHomes().find(item=>item?.id===record.id));
      if(target && switchHome(target,'Đã mở '+title.textContent+'.')) $('housesDialog').close();
      else $('houseListStatus').textContent='Không mở được nhà. Kiểm tra dung lượng trình duyệt.';
    };
    actions.append(rename,open);
    row.append(details,actions);
    list.append(row);
  }
}

function switchHome(next,description){
  const previous=latestHomes().find(record=>record?.id===activeHome.id);
  const outgoing={...activeHome,name:previous?.name??activeHome.name,house,camera};
  if(!persistHomes(next.id,[outgoing,next])) return false;
  stopOrbit();
  clearTimeout(cameraSave);
  cameraSave=0;
  activeHome=next;
  house=next.house;
  camera=next.camera;
  undo=[];
  redo=[];
  gesture=null;
  catalogDrag=null;
  floorStart=null;
  wallStart=null;
  pickTool({type:'select'});
  message(description);
  return true;
}

function normalizeSave(input) {
  const source=input?.house;
  if(input?.version!==1 || !source || !source.floors || Array.isArray(source.floors)
      || !source.walls || Array.isArray(source.walls) || !Array.isArray(source.items)
      || source.items.length>2500) return null;
  const result=empty();
  for(const [key,material] of Object.entries(source.floors)){
    if(!/^(?:[0-9]|1[01]),(?:[0-9]|1[01])$/.test(key) || !Object.hasOwn(floorTypes,material)) return null;
    result.floors[key]=material;
  }
  for(const [key,material] of Object.entries(source.walls)){
    if(!/^[hv],(?:[0-9]|1[0-2]),(?:[0-9]|1[0-2])$/.test(key) || !Object.hasOwn(wallTypes,material)) return null;
    const [dir,x,y]=wallCoords(key);
    if((dir==='h'?x:y)>=N) return null;
    result.walls[key]=material;
  }
  for(const [key,opening] of Object.entries(source.openings??{})){
    if(!result.walls[key] || !opening || !Object.hasOwn(openingTypes,opening.id)
        || (wallTypes[result.walls[key]].height??WALL_HEIGHT)<openingTypes[opening.id].low+openingTypes[opening.id].h) return null;
    result.openings[key]={id:opening.id,open:Boolean(opening.open)&&openingTypes[opening.id].kind==='door'};
  }
  const used=new Set();
  for(const entry of source.items){
    if(!entry || !Object.hasOwn(spec,entry.id) || !Number.isSafeInteger(entry.key) || entry.key<1 || used.has(entry.key)
        || ![0,1,2,3].includes(entry.rotation)
        || ![entry.x,entry.y,entry.z].every(Number.isFinite)
        || (entry.parent!=null && !used.has(entry.parent))) return null;
    const {w,d}=size(entry);
    if(entry.x<-.001 || entry.y<-.001 || entry.x+w>N+.001 || entry.y+d>N+.001 || entry.z<0 || entry.z>30) return null;
    used.add(entry.key);
    result.items.push({id:entry.id,key:entry.key,x:entry.x,y:entry.y,z:entry.z,rotation:entry.rotation,
      style:Object.hasOwn(styles,entry.style)?entry.style:'nordic',parent:entry.parent??null});
  }
  result.next=Math.max(0,...used)+1;
  const defaults=fitRoom();
  const saved=input.camera??{};
  return {house:result,camera:{...defaults,
    view:saved.view==='2d'?'2d':'3d',
    wallMode:['cut','full','hide'].includes(saved.wallMode)?saved.wallMode:defaults.wallMode,
    angle:Number.isFinite(saved.angle)?wrapAngle(saved.angle):defaults.angle,
    pitch:Number.isFinite(saved.pitch)?bound(saved.pitch,Math.PI/12,Math.PI*5/12):defaults.pitch,
    zoom:Number.isFinite(saved.zoom)?bound(saved.zoom,.5,3):defaults.zoom,
    panX:Number.isFinite(saved.panX)?bound(saved.panX,-2,2):0,
    panY:Number.isFinite(saved.panY)?bound(saved.panY,-2,2):0
  }};
}

function downloadSave(){
  const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,name:activeHome.name,house,camera})],{type:'application/json'}));
  const link=document.createElement('a');
  link.href=url;
  link.download='mini-club-house-sao-luu.json';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),3000);
}

function change(action,description) {
  undo.push(clone(house));
  if(undo.length>70) undo.shift();
  redo = [];
  action();
  save(true);
  message(description);
}

function restore(from,to,description) {
  if(!from.length) return;
  to.push(clone(house));
  house=from.pop();
  selected=null;
  hover=null;
  save(true);
  message(description);
}

function message(text) {
  info=text;
  render();
}

function size(item) {
  const {w,d}=spec[item.id];
  return item.rotation%2 ? {w:d,d:w} : {w,d};
}

function transform(item,x,y) {
  if(!item.rotation) return [item.x+x,item.y+y];
  const {w,d}=spec[item.id];
  switch(item.rotation){
    case 1:return [item.x+d-y,item.y+x];
    case 2:return [item.x+w-x,item.y+d-y];
    case 3:return [item.x+y,item.y+w-x];
    default:return [item.x+x,item.y+y];
  }
}

function surface(item) {
  const kind=spec[item.id];
  if(!kind.top) return null;
  const [x,y,w,d]=kind.top;
  const a=transform(item,x,y);
  const b=transform(item,x+w,y+d);
  return {
    x:Math.min(a[0],b[0]),y:Math.min(a[1],b[1]),
    w:Math.abs(a[0]-b[0]),d:Math.abs(a[1]-b[1]),z:item.z+(kind.surface ?? kind.h)
  };
}

function footprintsOverlap(a,b) {
  const sa=size(a), sb=size(b);
  return a.x< b.x+sb.w-.001 && a.x+sa.w>b.x+.001 &&
    a.y<b.y+sb.d-.001 && a.y+sa.d>b.y+.001;
}

function intersectsWall(item){
  return Object.entries(house.walls).some(([key,type])=>itemCrossesWall(key,item,type,house.openings[key]));
}

function wallCoords(key) {
  const [dir,x,y]=key.split(',');
  return [dir,Number(x),Number(y)];
}

function validPlacement(item,ignore=new Set()) {
  const s=size(item);
  if(item.x<0 || item.y<0 || item.x+s.w>N+.001 || item.y+s.d>N+.001) return false;
  if(intersectsWall(item)) return false;
  const kind=spec[item.id];
  const supports=new Set();
  for(let key=item.parent;key!=null;key=house.items.find(other=>other.key===key)?.parent) supports.add(key);
  return !house.items.some(other=>{
    if(ignore.has(other.key)||supports.has(other.key)) return false;
    const otherKind=spec[other.id];
    if(kind.rug!==otherKind.rug && (kind.rug||otherKind.rug)) return false;
    const overlapHeight=item.z<other.z+otherKind.h-.001 && item.z+kind.h>other.z+.001;
    if(!overlapHeight || !footprintsOverlap(item,other)) return false;
    return true;
  });
}

function family(key) {
  const ids=new Set([key]);
  for(const item of house.items){
    if(ids.has(item.parent)) ids.add(item.key);
  }
  return ids;
}

function pickTool(next) {
  tool=next;
  panMode=false;
  selected=null;
  hover=null;
  info='';
  drawCatalog();
  render();
}

function drawCatalog() {
  $('filter').hidden=tab!=='furniture';
  $('tabs').querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',button.dataset.tab===tab));
  const room = $('room').value;
  const style = $('style').value;
  const query=searchKey($('catalogSearch').value.trim());
  const available = tab==='build' ? [...all(floorTypes,'floor'),...all(wallTypes,'wall')]
    : tab==='openings' ? all(openingTypes,'opening')
    : tab==='decor' ? all(decor,'item')
    : all(furniture,'item').filter(entry=>room==='all'||entry.rooms.includes(room)).map(entry=>({...entry,style}));
  const choices=available.filter(entry=>searchKey(entry.name).includes(query));
  $('catalogCount').textContent=choices.length+' món';
  if(!choices.length){
    const emptyLabel=document.createElement('p');
    emptyLabel.className='catalog-empty';
    emptyLabel.textContent='Không tìm thấy món nào.';
    $('catalog').replaceChildren(emptyLabel);
    return;
  }
  $('catalog').replaceChildren(...choices.map(entry=>{
    const button=document.createElement('button');
    const isActive=entry.type===tool.type && entry.id===tool.id && entry.style===tool.style;
    button.className='card';
    button.setAttribute('aria-pressed',isActive);
    button.dataset.id=entry.id;
    if(entry.style) button.dataset.style=entry.style;
    const picture=document.createElement('canvas');
    picture.className='thumb';
    picture.width=220;
    picture.height=134;
    picture.setAttribute('aria-hidden','true');
    const thumbKey=entry.type+':'+entry.id+':'+(entry.style??'');
    if(!thumbnailCache.has(thumbKey)){
      const artwork=document.createElement('canvas');
      artwork.width=picture.width;
      artwork.height=picture.height;
      drawThumbnail(artwork,entry);
      thumbnailCache.set(thumbKey,artwork);
    }
    picture.getContext('2d').drawImage(thumbnailCache.get(thumbKey),0,0);
    const label=document.createElement('strong');
    label.textContent=entry.name;
    const measure=document.createElement('span');
    measure.textContent={
      floor:'1 × 1 m',wall:'Cao '+meters(entry.height??WALL_HEIGHT)+' m',opening:entry.w?meters(entry.w)+' × '+meters(entry.h)+' m':'',item:entry.id==='person'?'Cao 1,60 m':
        entry.small?'Đặt được trên đồ':meters(entry.w)+' × '+meters(entry.d)+' × '+meters(entry.h)+' m'
    }[entry.type];
    if(entry.type==='item') button.title=[entry.w,entry.d,entry.h].map(meters).join(' × ')+' m (rộng × sâu × cao)';
    button.append(picture,label,measure);
    const entryTool={type:entry.type,id:entry.id,style:entry.style,rotation:0};
    if(entry.type==='item') button.addEventListener('pointerdown',event=>beginCatalogDrag(event,entryTool));
    button.onclick=()=>{
      if(suppressCatalogClick){
        suppressCatalogClick=false;
        return;
      }
      pickTool(entryTool);
      $('catalog').querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
    };
    return button;
  }));
}

function wrapAngle(angle){return (angle%4+4)%4;}

function makeProjection(view,angle,scale,ox,oy,pitch=Math.PI/6) {
  const turn=angle*Math.PI/2;
  const cosine=Math.cos(turn), sine=Math.sin(turn);
  const incline=Math.sin(pitch), lift=Math.SQRT2*Math.cos(pitch);
  const plan=view==='2d';
  return {
    plan, scale, lift,
    point(x,y,z=0){
      const dx=x-N/2,dy=y-N/2;
      if(plan) return [ox+dx*scale,oy+dy*scale];
      const u=cosine*dx+sine*dy;
      const v=-sine*dx+cosine*dy;
      return [ox+scale*(u-v),oy+scale*((u+v)*incline-z*lift)];
    },
    inverse(sx,sy,z=0) {
      if(plan) return [(sx-ox)/scale+N/2,(sy-oy)/scale+N/2];
      const spread=(sx-ox)/scale;
      const sum=((sy-oy)/scale+z*lift)/incline;
      const u=(sum+spread)/2,v=(sum-spread)/2;
      return [cosine*u-sine*v+N/2,sine*u+cosine*v+N/2];
    },
    depth(x,y){
      return plan?y:(cosine-sine)*x+(sine+cosine)*y;
    }
  };
}
let projection;

function polygon(context,points,color,line,width=1) {
  context.beginPath();
  points.forEach(([x,y],index)=>index?context.lineTo(x,y):context.moveTo(x,y));
  context.closePath();
  if(color){ context.fillStyle=color; context.fill(); }
  if(line){ context.strokeStyle=line;context.lineWidth=width;context.stroke(); }
}

function shade(color,factor) {
  const code=parseInt(color.slice(1),16);
  return 'rgb('+[16,8,0].map(shift=>Math.min(255,Math.round(((code>>shift)&255)*factor))).join(',')+')';
}

function box(context,p,item,x,y,z,w,d,h,color,outline=null,fares=null) {
  const plot=(a,b,c)=>p.point(...transform(item,a,b),item.z+c);
  const bottom=[plot(x,y,z),plot(x+w,y,z),plot(x+w,y+d,z),plot(x,y+d,z)];
  const top=[plot(x,y,z+h),plot(x+w,y,z+h),plot(x+w,y+d,z+h),plot(x,y+d,z+h)];
  if(!p.plan){
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      if(top[j][0]>=top[i][0]) continue;
      const side=[bottom[i],bottom[j],top[j],top[i]];
      polygon(context,side,shade(color,i%2?.76:.87),outline,.85);
      if(fares) fares.push(side);
    }
  }
  polygon(context,top,color,outline,.85);
  if(fares) fares.push(top);
}

function roundedFootprint(x,y,w,d,radius){
  const corners=[[x+w-radius,y+radius],[x+w-radius,y+d-radius],
    [x+radius,y+d-radius],[x+radius,y+radius]];
  return corners.flatMap(([cx,cy],corner)=>Array.from({length:5},(_,step)=>{
    const angle=(corner-1+step/4)*Math.PI/2;
    return [cx+radius*Math.cos(angle),cy+radius*Math.sin(angle)];
  }));
}

function softSolid(context,p,item,x,y,z,w,d,h,color,radius,faces){
  const edge=Math.min(radius,w*.46,d*.46);
  const bevel=Math.min(h*.29,edge*.4);
  const plot=(inset,level)=>roundedFootprint(x+inset,y+inset,w-2*inset,d-2*inset,edge-inset)
    .map(([a,b])=>p.point(...transform(item,a,b),item.z+level));
  const top=plot(bevel,z+h);
  if(!p.plan){
    const base=plot(0,z), shoulder=plot(0,z+h-bevel);
    for(let i=0;i<top.length;i++){
      const next=(i+1)%top.length;
      const dx=shoulder[next][0]-shoulder[i][0],dy=shoulder[next][1]-shoulder[i][1];
      if(dx>=-.01) continue;
      const illumination=.84+.14*(.5+.5*dy/(Math.hypot(dx,dy)||1));
      const side=[base[i],base[next],shoulder[next],shoulder[i]];
      const lip=[shoulder[i],shoulder[next],top[next],top[i]];
      polygon(context,side,shade(color,illumination),shade(color,illumination),.42);
      polygon(context,lip,shade(color,illumination+.11),shade(color,illumination+.11),.40);
      faces.push(side,lip);
    }
  }
  const ys=top.map(point=>point[1]);
  const start=Math.min(...ys),end=Math.max(...ys);
  const topPaint=context.createLinearGradient(0,start,0,end>start+.1?end:start+.1);
  topPaint.addColorStop(0,shade(color,1.08));
  topPaint.addColorStop(1,color);
  polygon(context,top,topPaint);
  faces.push(top);
}

function orb(context,p,item,x,y,z,rx,ry,color,faces=null) {
  const [cx,cy]=p.point(...transform(item,x,y),item.z+z);
  const wide=p.scale*rx*(p.plan?1:1.25);
  const high=p.scale*ry*(p.plan?1:p.lift);
  if(wide<=0||high<=0) return;
  const sheen=context.createRadialGradient(cx-wide*.25,cy-high*.29,0,cx,cy,Math.max(wide,high));
  sheen.addColorStop(0,shade(color,1.13));
  sheen.addColorStop(.67,color);
  sheen.addColorStop(1,shade(color,.81));
  context.beginPath();
  context.ellipse(cx,cy,wide,high,0,0,Math.PI*2);
  context.fillStyle=sheen;
  context.fill();
  if(faces) faces.push(Array.from({length:20},(_,step)=>{
    const angle=step*Math.PI/10;
    return [cx+wide*Math.cos(angle),cy+high*Math.sin(angle)];
  }));
}

function cylinder(context,p,item,x,y,z,r,h,color,faces=null) {
  const ring=height=>Array.from({length:24},(_,i)=>{
    const angle=i*Math.PI/12;
    return p.point(...transform(item,x+r*Math.cos(angle),y+r*Math.sin(angle)),item.z+height);
  });
  const base=ring(z),top=ring(z+h);
  if(!p.plan){
    for(let i=0;i<24;i++){
      const j=(i+1)%24;
      if(top[j][0]>=top[i][0]) continue;
      const side=[base[i],base[j],top[j],top[i]];
      polygon(context,side,shade(color,.8+.1*i/24));
      if(faces) faces.push(side);
    }
  }
  polygon(context,top,color);
  if(faces) faces.push(top);
}

const meshHitContext=(()=>{
  const gradient={addColorStop(){}};
  const noop=()=>{};
  return {
    beginPath:noop,moveTo:noop,lineTo:noop,closePath:noop,fill:noop,stroke:noop,
    ellipse:noop,save:noop,restore:noop,
    createLinearGradient:()=>gradient,createRadialGradient:()=>gradient
  };
})();

function drawItem(context,p,item,faces=[]){
  const theme=styles[item.style]||styles.nordic;
  if(typeof blenderFurniture!=='undefined' && blenderFurniture.draw(context,p,item,spec[item.id],theme,transform)){
    if(context===ctx) drawItemCanvas(meshHitContext,p,item,faces);
    return faces;
  }
  return drawItemCanvas(context,p,item,faces);
}

function drawItemCanvas(context,p,item,faces) {
  const theme=styles[item.style]||styles.nordic;
  const {w,d,h,color,model}=spec[item.id];
  const b=(...args)=>box(context,p,item,...args,null,faces);
  const r=(...args)=>softSolid(context,p,item,...args,faces);
  const o=(...args)=>orb(context,p,item,...args,faces);
  const c=(...args)=>cylinder(context,p,item,...args,faces);
  const legs=(height,legColor)=>{
    if(p.plan) return;
    const inset=.06, width=.075;
    const corners=[[inset,inset],[w-inset-width,inset],[inset,d-inset-width],[w-inset-width,d-inset-width]];
    corners.sort((a,b)=>p.depth(...transform(item,...a))-p.depth(...transform(item,...b)));
    corners.forEach(([x,y])=>b(x,y,0,width,width,height,legColor));
  };
  if(model){
    drawExtraModel(model,{b,r,o,c,legs,w,d,h,theme,color,plan:p.plan});
    return faces;
  }
  switch(item.id){
    case 'bed':
    case 'single': {
      const mattress=h===.76?.58:.64;
      r(0,0,.06,w,d,.24,theme.wood,.075);
      r(.035,.12,.3,w-.07,d-.15,mattress-.3,'#fbf3e7',.09);
      r(.047,.58,mattress-.04,w-.094,d-.63,.044,theme.fabric,.073);
      r(.047,d-.52,mattress-.015,w-.094,.31,.032,theme.accent,.05);
      const count=item.id==='single'?1:2;
      for(let i=0;i<count;i++){
        const pillow=(w-.20)/count;
        r(.1+i*pillow,.22,mattress,pillow-.062,.346,.095,'#fcfaf2',.096);
      }
      r(0,0,0,w,.12,h,theme.wood,.049);
      break;
    }
    case 'shelf':
      b(0,0,0,w,d,.08,theme.wood);
      b(.04,.015,.1,w-.08,.07,1.04,shadeHex(theme.wood,.84));
      b(0,0,.08,.072,d,1.05,theme.wood);
      b(w-.072,0,.08,.072,d,1.05,theme.wood);
      b(.06,0,.38,w-.12,d,.06,theme.wood);
      b(.06,0,.75,w-.12,d,.06,theme.wood);
      b(0,0,1.12,w,d,.08,theme.wood);
      break;
    case 'table':
      c(.5,.5,0,.28,.08,theme.wood);
      c(.5,.5,.08,.085,.6,theme.wood);
      c(.5,.5,.68,.5,.07,theme.wood);
      break;
    case 'desk':
      legs(.7,theme.wood);
      r(0,0,.69,w,d,.07,theme.wood,.045);
      break;
    case 'sofa':
      legs(.13,theme.wood);
      r(.03,.05,.12,w-.06,d-.07,.235,theme.accent,.092);
      r(.15,.24,.34,.84,d-.245,.11,theme.fabric,.077);
      r(1.01,.24,.34,.84,d-.245,.11,theme.fabric,.077);
      r(.025,0,.325,w-.05,.24,.535,theme.accent,.102);
      r(0,.2,.25,.17,.68,.34,theme.accent,.067);
      r(w-.17,.2,.25,.17,.68,.34,theme.accent,.067);
      break;
    case 'chair':
      legs(.43,theme.wood);
      r(0,0,.4,w,d,.07,theme.fabric,.07);
      r(0,0,.45,w,.12,.4,theme.wood,.043);
      break;
    case 'armchair':
      legs(.15,theme.wood);
      r(.035,.03,.14,w-.07,d-.05,.23,theme.accent,.075);
      r(.14,.22,.35,w-.28,d-.25,.1,theme.fabric,.075);
      r(.045,.015,.35,w-.09,.21,.53,theme.accent,.085);
      r(0,.18,.3,.15,d-.21,.3,theme.accent,.061);
      r(w-.15,.18,.3,.15,d-.21,.3,theme.accent,.061);
      break;
    case 'coffee':
    case 'dining':
      legs(h-.065,theme.wood);
      r(0,0,h-.065,w,d,.065,item.id==='coffee'?theme.wood:shadeHex(theme.wood,1.08),.067);
      break;
    case 'tv':
      b(0,0,.055,w,d,.38,theme.wood);
      b(.06,d-.02,.11,w-.12,.025,.23,theme.fabric);
      b(.5,.095,.435,.55,.23,.035,'#4f5557');
      b(.73,.125,.46,.09,.08,.13,'#4f5557');
      b(.16,.12,.585,w-.32,.085,.575,'#3f494c');
      b(.192,.203,.614,w-.384,.012,.513,'#648186');
      break;
    case 'wardrobe':
      b(0,0,.03,w,d,h-.03,theme.wood);
      for(const x of [.035,w*.5+.018]) {
        b(x,d-.018,.09,w*.5-.052,.035,h-.155,theme.fabric);
        b(x+(x<w/2?w*.5-.135:.048),d+.012,.87,.026,.025,.25,theme.wood);
      }
      break;
    case 'night':
    case 'drawers':
    case 'filing': {
      b(0,0,.048,w,d,h-.048,theme.wood);
      const rows=item.id==='night'?2:3;
      const drawer=(h-.12)/rows;
      for(let row=0;row<rows;row++){
        const bottom=.076+row*drawer;
        b(.029,d-.019,bottom,w-.058,.034,drawer-.019,theme.fabric);
        b(w*.36,d+.01,bottom+drawer*.52,w*.28,.022,.025,theme.wood);
      }
      break;
    }
    case 'fridge':
      r(0,0,0,w,d,h,'#a3aeaa',.055);
      r(.024,d-.02,.06,w-.048,.045,1.13,'#e3e9e5',.02);
      r(.024,d-.02,1.22,w-.048,.045,.59,'#e3e9e5',.02);
      b(.095,d+.028,.72,.037,.028,.37,'#738683');
      b(.095,d+.028,1.36,.037,.028,.27,'#738683');
      break;
    case 'stove':
      b(0,0,0,w,d,.835,theme.wood);
      b(.03,d-.022,.15,w-.06,.026,.48,'#394346');
      b(.078,d+.004,.258,w-.156,.014,.287,'#657881');
      b(.067,d+.02,.587,w-.134,.036,.032,'#abb4b1');
      b(0,0,.825,w,d,.085,'#444f4d');
      for(const x of [.17,.47]){
        for(const y of [.157,.46]){
          c(x,y,.91,.102,.009,'#778683');
          c(x,y,.92,.068,.006,'#394346');
        }
        b(x-.025,d,.748,.05,.024,.05,'#d0d8d1');
      }
      break;
    case 'counter':
    case 'island':
      b(.025,.025,.045,w-.05,d-.055,h-.095,theme.wood);
      for(const x of [.06,w/2+.025]){
        b(x,d-.055,.136,w*.5-.083,.033,h-.227,theme.fabric);
        b(x+.07,d-.017,h-.25,w*.21,.027,.024,theme.wood);
      }
      b(0,0,h-.052,w,d,.052,'#e9e9df');
      break;
    case 'sink':
    case 'vanity': {
      const base=item.id==='sink'?.9:.84;
      b(.025,.02,.12,w-.05,d-.06,base-.16,theme.wood);
      b(.045,d-.055,.18,w-.09,.041,base-.3,theme.fabric);
      b(w*.31,d-.009,base-.23,w*.38,.023,.023,theme.wood);
      b(0,0,base-.045,w,d,.045,'#ecebe2');
      b(w*.185,d*.24,base,w*.63,d*.57,.007,'#9aaead');
      b(w*.24,d*.295,base+.007,w*.52,d*.46,.007,'#738f90');
      c(w*.5,d*.139,base,.024,.19,'#697e80');
      b(w*.5-.022,d*.14,base+.17,.044,d*.24,.035,'#879c9a');
      break;
    }
    case 'stool':
      legs(h-.1,theme.wood);
      b(.04,.05,.25,w-.08,d-.1,.039,theme.wood);
      c(w/2,d/2,h-.095,w*.49,.095,theme.fabric);
      break;
    case 'toilet':
      b(.048,.015,.19,w-.096,.17,h-.225,'#f0f2eb');
      b(.032,.007,h-.048,w-.064,.192,.048,'#fcfaf2');
      c(w*.5,d*.64,0,.13,.28,'#ecefe8');
      c(w*.5,d*.64,.28,.194,.151,'#f6f6ee');
      c(w*.5,d*.64,.431,.158,.012,'#b6ccc5');
      c(w*.5,d*.62,.442,.122,.009,'#819e98');
      break;
    case 'bathtub':
      r(.065,.052,.025,w-.13,d-.104,.5,'#e8eee9',.21);
      r(0,0,.505,w,d,.065,'#fbfaf0',.25);
      r(.143,.12,.57,w-.286,d-.24,.008,'#a9c2bb',.20);
      r(.216,.158,.579,w-.432,d-.316,.008,'#c7dcd4',.15);
      b(.055,d*.45,.57,.036,.13,.07,'#8a9c9a');
      break;
    case 'shower':
      b(0,0,0,w,d,.11,'#e9efe9');
      b(.06,.06,.11,w-.12,d-.12,.013,'#b3cbc5');
      b(.07,.07,.124,w-.14,d-.14,.012,'#cde1d9');
      if(!p.plan){
        context.save();
        context.globalAlpha*=.31;
        b(0,0,.12,w,.044,h-.12,'#a2c6c6');
        b(0,0,.12,.044,d,h-.12,'#a2c6c6');
        context.restore();
        b(0,0,.1,w,.04,.035,'#789390');
        b(0,0,h-.045,w,.038,.045,'#789390');
        b(0,0,h-.045,.038,d,.045,'#789390');
        for(const [x,y] of [[0,0],[w-.036,0],[0,d-.036]]) b(x,y,.11,.036,.036,h-.11,'#789390');
        c(w*.72,d*.13,.88,.019,.92,'#617e7c');
        b(w*.72-.019,d*.13,1.76,.038,.21,.041,'#617e7c');
        c(w*.72,d*.36,1.745,.095,.035,'#789390');
      }
      break;
    case 'washer': {
      r(0,0,0,w,d,h,'#dce5df',.04);
      b(.028,d-.022,.62,w-.056,.039,.198,'#f7f6ee');
      b(.08,d-.02,.733,.182,.043,.036,'#7d9690');
      b(w*.19,d-.019,.12,w*.62,.052,.484,'#a8b8b2');
      const portrait=[.14,.25,.28,.31,.28,.25,.14];
      for(let row=0;row<portrait.length;row++){
        const width=portrait[row];
        b((w-width)/2,d+.025,.198+row*.046,width,.018,.047,'#566b70');
      }
      break;
    }
    case 'towel':
    case 'bookcase':
      b(0,0,0,.055,d,h,theme.wood);
      b(w-.055,0,0,.055,d,h,theme.wood);
      b(.05,.013,0,w-.1,.05,h,shadeHex(theme.wood,.81));
      for(let row=0;row<4;row++){
        const base=(h-.05)*row/3;
        b(0,0,base,w,d,.05,theme.wood);
        if(row===3) continue;
        if(item.id==='towel'){
          b(.12,.08,base+.05,w-.23,d-.125,.115,row%2 ? '#b8d2c4':'#d7c1a8');
          b(.135,.1,base+.166,w-.26,d-.16,.043,'#ebddca');
        } else {
          const bookColors=['#b98471','#69887d','#c6ad7e','#84929f','#d4bba3'];
          for(let j=0;j<5;j++) b(.115+j*.107,.166,base+.051,.081,.199,.18+.042*((row+j)%4),bookColors[(row+j)%5]);
        }
      }
      break;
    case 'kettle':
      c(.126,.103,.02,.095,.147,color);
      c(.126,.103,.165,.076,.022,'#83a49b');
      c(.126,.103,.185,.025,.038,'#566f6a');
      b(.012,.09,.105,.052,.045,.083,'#6d8f84');
      b(.205,.07,.082,.047,.06,.107,'#4d6866');
      break;
    case 'board':
      b(0,0,0,w,d,h,color);
      b(.025,.028,.035,w-.057,d-.056,.003,'#b78e61');
      break;
    case 'bowl':
      c(.155,.155,0,.086,.052,'#b9a98e');
      c(.155,.155,.049,.143,.072,color);
      o(.12,.13,.139,.058,.055,'#bb8259');
      o(.196,.142,.135,.058,.053,'#78955e');
      o(.148,.199,.139,.056,.052,'#d69b57');
      break;
    case 'soap':
      c(.06,.065,0,.055,.16,color);
      c(.06,.065,.15,.024,.055,'#617e7c');
      b(.035,.055,.202,.065,.02,.024,'#617e7c');
      break;
    case 'towels':
      b(.005,0,0,w-.01,d,h*.37,'#9fb4a8');
      b(.015,.009,h*.37,w-.03,d-.013,h*.34,'#e3c8ab');
      b(.025,.018,h*.71,w-.05,d-.028,h*.29,color);
      break;
    case 'basket':
      c(w*.5,d*.5,0,.159,.07,'#9f7752');
      c(w*.5,d*.5,.07,.186,.39,color);
      c(w*.5,d*.5,.44,.204,.06,'#c2a078');
      c(w*.5,d*.5,.5,.167,.016,'#a97e58');
      b(.11,.14,.512,.19,.13,.024,'#d9ddc5');
      break;
    case 'laptop':
      b(0,0,0,w,d,.023,color);
      b(.035,.07,.023,w-.07,.095,.004,'#536b6e');
      b(0,0,.019,w,.019,.194,'#63777a');
      b(.017,.02,.041,w-.034,.009,.151,'#9cbfc1');
      break;
    case 'box':
      b(0,0,0,w,d,h-.035,'#b7858d');
      b(-.012,-.009,h-.047,w+.024,d+.018,.047,color);
      break;
    case 'books':
      b(0,0,0,w,d,.031,'#8e594f');
      b(.02,.01,.031,w-.025,d-.02,.034,'#f0d79f');
      b(.025,.025,.065,w-.06,d-.03,.035,color);
      break;
    case 'bear':
      o(.09,.17,.06,.066,.057,color);
      o(.25,.17,.06,.066,.057,color);
      o(.17,.13,.12,.116,.11,color);
      o(.09,.15,.29,.048,.049,'#a66c45');
      o(.25,.15,.29,.048,.049,'#a66c45');
      o(.17,.145,.24,.107,.105,color);
      o(.17,.215,.204,.057,.042,'#edbd8d');
      if(!p.plan) o(.17,.242,.213,.022,.018,'#583c37');
      break;
    case 'plant':
      c(.175,.175,0,.118,.17,'#bf7f62');
      c(.175,.175,.16,.13,.033,'#d29272');
      o(.175,.175,.38,.055,.19,'#537d5c');
      o(.08,.17,.31,.067,.095,color);
      o(.26,.17,.37,.068,.105,'#80a870');
      o(.17,.07,.43,.065,.1,'#92ab75');
      break;
    case 'lamp':
      c(.135,.135,0,.102,.025,'#886a5b');
      c(.135,.135,.025,.018,.27,'#886a5b');
      c(.135,.135,.27,.135,.071,'#d59961');
      c(.135,.135,.34,.105,.078,color);
      break;
    case 'rug':
      b(0,0,0,w,d,h,color);
      b(.07,.07,h,w-.14,d-.14,.001,'#e2c8ac');
      b(.13,.13,h+.001,w-.26,d-.26,.001,color);
      for(let i=.24;i<w-.18;i+=.28) b(i,.16,h+.002,.028,d-.32,.001,'#d7b79d');
      break;
    case 'person':
      if(p.plan){
        o(.21,.18,0,.19,.15,color);
        o(.21,.18,0,.09,.09,'#b8795c');
        break;
      }
      b(.12,.13,.05,.078,.11,.67,'#4c526b');
      b(.225,.13,.05,.078,.11,.67,'#555b73');
      b(.11,.125,0,.091,.17,.058,'#f6e8d4');
      b(.22,.125,0,.091,.17,.058,'#f6e8d4');
      o(.21,.18,1.02,.115,.28,color);
      o(.083,.18,.98,.049,.235,color);
      o(.337,.18,.98,.049,.235,color);
      o(.081,.18,.766,.036,.064,'#d59574');
      o(.339,.18,.766,.036,.064,'#d59574');
      o(.21,.18,1.45,.084,.133,'#d59574');
      o(.21,.169,1.51,.087,.09,'#4c3834');
      break;
  }
  return faces;
}

function shadeHex(color,factor){
  const value=parseInt(color.slice(1),16);
  return '#'+[16,8,0].map(shift=>Math.min(255,Math.round(((value>>shift)&255)*factor)).toString(16).padStart(2,'0')).join('');
}

function tileCoords(x,y,z=0) {
  return [projection.point(x,y,z),projection.point(x+1,y,z),projection.point(x+1,y+1,z),projection.point(x,y+1,z)];
}

function drawThumbnail(canvas,entry) {
  const context=canvas.getContext('2d');
  const scale=entry.type==='opening'?41:entry.w?Math.min(44/(entry.h*.95+(entry.w+entry.d)*.25),79/(entry.w+entry.d))*1.21:36;
  const z=entry.type==='opening'?1.21:entry.type==='wall'?1.05:(entry.h||0)*.5;
  const x=entry.type==='opening'?.5:(entry.w||1)/2,y=entry.type==='opening'?0:(entry.d||1)/2;
  const p=makeProjection('3d',0,scale,110-scale*(x-y),69-scale*(.5*(x+y-N)-Math.sqrt(1.5)*z));
  const model={id:entry.id,x:0,y:0,z:0,style:entry.style,rotation:0};
  if(entry.type==='item') drawItem(context,p,model);
  if(entry.type==='floor') box(context,p,model,0,0,-.15,1,1,.15,entry.color);
  if(entry.type==='wall') edgeModel(context,p,'h',0,.36,Math.min(entry.height??1.95,1.95),entry);
  if(entry.type==='opening') edgeModel(context,p,'h',0,0,WALL_HEIGHT,wallTypes.plaster,{id:entry.id,open:false});
}

function drawFloor(x,y,type){
  const tile=floorTypes[type];
  const shadeAlt=(x+y)%2===1;
  const color=(type==='checker'||type==='roseChecker')&&shadeAlt?tile.detail:tile.color;
  polygon(ctx,tileCoords(x,y),color,tile.detail,.64);
  function mark(points,opacity=.63){
    ctx.save();
    ctx.globalAlpha=opacity;
    ctx.beginPath();
    points.forEach(([a,b],i)=>{
      const point=projection.point(x+a,y+b,.001);
      if(i) ctx.lineTo(...point);
      else ctx.moveTo(...point);
    });
    ctx.strokeStyle=tile.detail;
    ctx.lineWidth=.75;
    ctx.stroke();
    ctx.restore();
  }
  switch(type){
    case 'oak':case 'walnut':case 'deck':
      for(const offset of [.25,.5,.75]) mark([[0,offset],[1,offset]]);
      break;
    case 'herring':
      for(const offset of [.08,.30,.52,.74]){
        mark([[0,offset],[.5,offset+.18],[1,offset]]);
      }
      mark([[.5,0],[.5,1]]);
      break;
    case 'marble':case 'pearlMarble':
      mark([[0,.62],[.23,.56],[.41,.69],[.61,.34],[.87,.28],[1,.13]],.53);
      mark([[.42,.68],[.34,.91],[.31,1]],.31);
      break;
    case 'terrazzo':case 'lawn':
      for(let index=0;index<5;index++){
        const a=.12+((index*29+x*13+y*47)%75)/100;
        const b=.12+((index*41+x*43+y*11)%75)/100;
        mark([[a,b],[a+.031,b-.027],[a+.054,b+.012]],.68);
      }
      break;
    case 'stone':case 'gardenPavers':
      mark([[0,.5],[1,.5]]);
      mark([[.28,0],[.28,.5]]);
      mark([[.67,.5],[.67,1]]);
      break;
    case 'mosaic':case 'violetMosaic':
      for(const offset of [.25,.50,.75]){
        mark([[0,offset],[1,offset]],.47);
        mark([[offset,0],[offset,1]],.47);
      }
      break;
  }
}

function wallDims(key) {
  const [direction,x,y]=wallCoords(key);
  if(direction==='h') return {x,y:y-.055,w:1,d:.11};
  return {x:x-.055,y,w:.11,d:1};
}

function masonryHeight(key){
  return wallTypes[house.walls[key]]?.height??WALL_HEIGHT;
}

function wallHeight(key){
  const height=masonryHeight(key);
  if(projection.plan || camera.wallMode==='full') return height;
  if(camera.wallMode==='hide') return 0;
  const [dir,x,y]=wallCoords(key);
  const near=dir==='h'?projection.depth(x,y+1)>projection.depth(x,y):projection.depth(x+1,y)>projection.depth(x,y);
  const before=dir==='h'?house.floors[cell(x,y-1)]:house.floors[cell(x-1,y)];
  const after=house.floors[cell(x,y)];
  if(before && after) return Math.min(.32,height);
  if(before || after) return (near?before:after)?Math.min(.28,height):height;
  return near?height:Math.min(.28,height);
}

function edgeModel(context,p,dir,x,y,height,material,opening=null,highlight=false){
  const faces=[];
  const trimFaces=[];
  const width=p.plan?.18:.11;
  const color=highlight?'#9e87c7':material.color;
  const piece=(a,start,length,tall,paint,thick=width,offset=0,facesOut=faces)=>{
    if(length<=.001||tall<=.001) return;
    const anchor=dir==='h'?{x:x+a,y:y+offset-thick/2}:{x:x+offset-thick/2,y:y+a};
    const [w,d]=dir==='h'?[length,thick]:[thick,length];
    box(context,p,{...anchor,z:0,rotation:0},0,0,start,w,d,tall,paint,shadeHex(paint,.83),facesOut);
  };
  const feature=openingTypes[opening?.id];
  if(!feature){
    if(material.texture==='rail'){
      for(const a of [0,.48,.95]) piece(a,0,.05,height,color);
      piece(0,Math.min(.18,height-.05),1,.05,color,.066);
      piece(0,height-.065,1,.065,color,.15);
    }else if(material.texture==='glass'&&!p.plan){
      context.save();
      context.globalAlpha*=.55;
      piece(.04,.05,.91,height-.09,color,.05);
      context.restore();
      for(const a of [0,.96]) piece(a,0,.04,height,'#8a90a3',.11);
      piece(0,height-.043,1,.043,'#8a90a3',.11);
    }else{
      piece(0,0,1,height,color);
      if(!p.plan && !highlight && material.texture){
        const strip=(a,z,l,h)=>piece(a,z,l,h,shadeHex(color,.90),.114);
        if(material.texture==='brick'){
          for(let z=.22;z<height;z+=.23){
            strip(0,z,1,.009);
            for(let a=(Math.round(z/.23)%2)*.14+.12;a<.94;a+=.27) strip(a,z-.205,.008,.205);
          }
        }else{
          const step=material.texture==='wood'?.108:.48;
          for(let a=step;a<.97;a+=step) strip(a,0,.013,height);
        }
      }
    }
    return {faces,trimFaces};
  }
  const {kind,w,h,low,frame}=feature;
  const left=(1-w)/2,right=1-left,cap=low+h;
  const hasCutout=p.plan||height>.43;
  piece(0,0,left,height,color);
  piece(right,0,left,height,color);
  if(!hasCutout){
    if(kind==='window') piece(left,0,w,height,color);
    else piece(left,.025,w,.045,frame,.13,0,trimFaces);
    piece(left-.025,0,.049,Math.min(.18,height),frame,.17,0,trimFaces);
    piece(right-.024,0,.049,Math.min(.18,height),frame,.17,0,trimFaces);
    return {faces,trimFaces};
  }
  if(!p.plan){
    piece(left,0,w,low,color);
    piece(left,cap,w,height-cap,color);
  }
  const trim=(a,z,l,t,paint=frame,thick=.153)=>piece(a,z,l,t,paint,thick,0,trimFaces);
  if(kind==='arch'&&!p.plan){
    const radius=w/2;
    for(let i=0;i<12;i++){
      const a=left+i*w/12, t=(i+.5)*w/12-radius;
      const top=cap-radius+Math.sqrt(Math.max(0,radius*radius-t*t));
      piece(a,top,w/12,height-top,color);
      trim(a,top-.031,w/12,.033);
    }
    trim(left-.022,0,.043,cap-radius);
    trim(right-.022,0,.043,cap-radius);
  }else{
    trim(left-.021,low,.043,h);
    trim(right-.021,low,.043,h);
    if(!p.plan||kind==='window') trim(left,cap-.037,w,.05);
  }
  if(kind==='window'){
    trim(left-.028,low-.025,w+.056,.06);
    context.save();
    context.globalAlpha*=p.plan?.86:.68;
    trim(left+.024,low+.055,w-.048,h-.098,feature.color,.066);
    context.restore();
    trim(.483,low+.046,.034,h-.067);
    if(!p.plan) trim(left+.025,low+h*.51,w-.05,.026);
  }
  if(kind==='door'){
    const glass=opening.id==='glassDoor';
    const leafLength=w-.055;
    if(opening.open){
      const anchor=dir==='h'?{x:x+left+.018,y}:{x,y:y+left+.018};
      const [leafW,leafD]=dir==='h'?[.038,leafLength]:[leafLength,.038];
      const facesDoor=[];
      box(context,p,{...anchor,z:0,rotation:0},0,0,.035,leafW,leafD,h-.083,feature.color,frame,facesDoor);
      trimFaces.push(...facesDoor);
    }else{
      trim(left+.028,.026,leafLength,h-.073,feature.color,.049);
      if(!p.plan){
        const panel=glass?'#8fb3bf':shadeHex(feature.color,.89);
        for(const level of [.29,1.02]) trim(left+.13,level,w-.26,.54,panel,.056);
        trim(right-.143,.98,.083,.036,'#775e58',.10);
      }
    }
    if(p.plan){
      const threshold=(a,b)=>dir==='h'?p.point(x+a,y+b):p.point(x+b,y+a);
      if(opening.open){
        const points=Array.from({length:13},(_,i)=>{
          const angle=i*Math.PI/24;
          return threshold(left+Math.cos(angle)*leafLength,Math.sin(angle)*leafLength);
        });
        context.beginPath();
        points.forEach(([px,py],i)=>i?context.lineTo(px,py):context.moveTo(px,py));
        context.strokeStyle='#847392a0';
        context.lineWidth=1;
        context.stroke();
      }
    }
  }
  if(!p.plan){
    const point=(a,z)=>dir==='h'?p.point(x+a,y,z):p.point(x,y+a,z);
    trimFaces.push([point(left,low),point(right,low),point(right,cap),point(left,cap)]);
  }else{
    const point=(a,b)=>dir==='h'?p.point(x+a,y+b):p.point(x+b,y+a);
    trimFaces.push([point(left,-.11),point(right,-.11),point(right,.11),point(left,.11)]);
  }
  return {faces,trimFaces};
}

function drawWall(key,type,height=wallHeight(key),isGhost=false,preview=null){
  if(!height) return;
  const [dir,x,y]=wallCoords(key);
  const opening=isGhost?preview:house.openings[key];
  const {faces,trimFaces}=edgeModel(ctx,projection,dir,x,y,height,wallTypes[type],opening,isGhost);
  if(!isGhost){
    if(faces.length) hits.push({type:'wall',key,faces});
    if(trimFaces.length) hits.push({type:'opening',key,faces:trimFaces});
  }
}

function itemCrossesWall(key,item,type,opening=null){
  if(spec[item.id].rug || item.z>=(wallTypes[type].height??WALL_HEIGHT)) return false;
  const {w,d}=size(item);
  const [dir,x,y]=wallCoords(key);
  const start=dir==='h'?item.x-x:item.y-y;
  const end=start+(dir==='h'?w:d);
  const crosses=dir==='h'?item.y<y+.055&&item.y+d>y-.055:item.x<x+.055&&item.x+w>x-.055;
  if(!crosses || start>=1 || end<=0) return false;
  const feature=openingTypes[opening?.id];
  if(!feature || feature.kind==='door'&&!opening.open) return true;
  const margin=(1-feature.w)/2+.026;
  const head=feature.kind==='arch'?feature.h-feature.w/2:feature.h+feature.low;
  return start<margin || end>1-margin || item.z<feature.low || item.z+spec[item.id].h>head-.04;
}

function canBuildEdge(key,type,opening=null){
  return !house.items.some(item=>itemCrossesWall(key,item,type,opening));
}

function wallEdgeAt(pointer){
  const hit=hitAt(pointer);
  return hit?.type==='wall'||hit?.type==='opening'?hit.key:nearestEdge(pointer);
}

function wallRun(first,pointer){
  const [dir,x,y]=wallCoords(first);
  const [targetX,targetY]=projection.inverse(...pointer);
  const begin=dir==='h'?x:y;
  const target=bound(Math.floor(dir==='h'?targetX:targetY),0,N-1);
  return Array.from({length:Math.abs(begin-target)+1},(_,index)=>{
    const along=Math.min(begin,target)+index;
    return dir==='h'?edge(dir,along,y):edge(dir,x,along);
  });
}

function wallCanReplace(key,type){
  const opening=house.openings[key];
  const feature=openingTypes[opening?.id];
  const height=wallTypes[type].height??WALL_HEIGHT;
  return (!feature || height>=feature.low+feature.h) && canBuildEdge(key,type,opening);
}

function buildWalls(keys,type){
  const candidates=keys.filter(key=>house.walls[key]!==type);
  const allowed=candidates.filter(key=>wallCanReplace(key,type));
  if(allowed.length){
    change(()=>{for(const key of allowed) house.walls[key]=type;},
      'Đã xây '+allowed.length+' m tường.'+(allowed.length<candidates.length?' Một số cạnh vướng đồ hoặc cửa.':''));
  }else if(candidates.length) message('Đoạn tường này vướng đồ hoặc có cửa cao hơn.');
}

function buildOpening(key,id){
  const existed=house.openings[key];
  if(existed?.id===id) return;
  const type=house.walls[key]||'plaster';
  const data=openingTypes[id];
  const opening={id,open:false};
  if((wallTypes[type].height??WALL_HEIGHT)<data.low+data.h) return message('Tường này quá thấp. Hãy dùng một cạnh trống hoặc tường cao.');
  if(!canBuildEdge(key,type,opening)) return message('Có đồ chắn ô cửa này.');
  change(()=>{house.walls[key]=type;house.openings[key]=opening;},'Đã đặt '+data.name.toLowerCase()+'.');
}

function toggleOpening(key){
  const opening=house.openings[key];
  const data=openingTypes[opening.id];
  if(data.kind!=='door') return message(data.name+' · '+meters(data.w)+' × '+meters(data.h)+' m');
  if(opening.open&&!canBuildEdge(key,house.walls[key],{...opening,open:false})) return message('Có đồ chắn cửa.');
  change(()=>{opening.open=!opening.open;},opening.open?'Đã đóng cửa.':'Đã mở cửa.');
}

function orderedEntities() {
  const entities=[];
  if(projection.plan || camera.wallMode!=='hide') {
    for(const [key,type] of Object.entries(house.walls)){
      const {x,y,w,d}=wallDims(key);
      entities.push({type:'wall',key,material:type,depth:projection.depth(x+w/2,y+d/2)});
    }
  }
  const byKey=new Map(house.items.map(item=>[item.key,item]));
  for(const item of house.items){
    const kind=spec[item.id];
    let base=item;
    while(byKey.has(base.parent)) base=byKey.get(base.parent);
    const s=size(base);
    let depth=projection.depth(base.x+s.w/2,base.y+s.d/2);
    if(kind.rug) depth=-99;
    entities.push({type:'item',item,depth:depth+item.z*.001});
  }
  return entities.sort((a,b)=>a.depth-b.depth);
}

function drawSelection(item,color='#365c3b') {
  const {w,d}=size(item);
  const pts=[
    [item.x,item.y],[item.x+w,item.y],[item.x+w,item.y+d],[item.x,item.y+d]
  ].map(([x,y])=>projection.point(x,y,item.z+.026));
  polygon(ctx,pts,null,color,2);
}

function requestRender(){
  if(!renderFrame) renderFrame=requestAnimationFrame(()=>{
    renderFrame=0;
    render();
  });
}

function render() {
  if(!W||!H) return;
  const plan=camera.view==='2d';
  const depthSpan=N*2*Math.sin(camera.pitch);
  const scale=(plan?Math.min(W-30,H-38)/N:Math.min((W-32)/(N*2),(H-42)/(depthSpan+2)))*camera.zoom;
  projection=makeProjection(camera.view,camera.angle,scale,
    W/2+W*camera.panX,H/2+H*camera.panY+(plan?0:scale*.21),camera.pitch);
  ctx.clearRect(0,0,W,H);
  hits=[];
  const patch=[
    projection.point(0,0),projection.point(N,0),projection.point(N,N),projection.point(0,N)
  ];
  if(!plan) {
    const bottom=patch.map(([x,y])=>[x,y+scale*.23]);
    ctx.save();
    ctx.shadowColor='#51416e53';
    ctx.shadowBlur=scale*.78;
    ctx.shadowOffsetY=scale*.25;
    polygon(ctx,bottom,'#aea0c7');
    ctx.restore();
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      polygon(ctx,[patch[i],bottom[i],bottom[j],patch[j]],i%2?'#a294bf':'#b9add1');
    }
  }
  polygon(ctx,patch,plan?'#fcfaff':'#e9e0f4','#ab9ac2');
  for(let y=0;y<N;y++){
    for(let x=0;x<N;x++){
      const type=house.floors[cell(x,y)];
      if(type) drawFloor(x,y,type);
      else polygon(ctx,tileCoords(x,y),(x+y)%2?'#f8f4fd2a':null,'#aa98c44d',.7);
    }
  }
  if(!plan) drawContactShadows(scale);
  for(const entity of orderedEntities()){
    if(entity.type==='wall') drawWall(entity.key,entity.material);
    else {
      const item=entity.item;
      const faces=drawItem(ctx,projection,item);
      const top=surface(item);
      if(top) {
        const {x,y,w,d,z}=top;
        faces.push([[x,y],[x+w,y],[x+w,y+d],[x,y+d]].map(([sx,sy])=>projection.point(sx,sy,z)));
      }
      hits.push({type:'item',key:item.key,item,faces});
    }
  }
  const chosen=house.items.find(item=>item.key===selected);
  if(chosen && !(gesture?.moved && gesture.type==='move')) drawSelection(chosen);
  if(hover) drawHover();
  updateControls(chosen);
}

function drawContactShadows(scale){
  ctx.save();
  for(const item of house.items){
    if(item.parent!=null||spec[item.id].rug) continue;
    const {w,d}=size(item);
    const [x,y]=projection.point(item.x+w*.52,item.y+d*.53,.005);
    const width=(w+d)*scale*.51;
    const height=Math.max(2,width*Math.sin(camera.pitch)*.64);
    ctx.fillStyle='#4f385022';
    ctx.beginPath();
    ctx.ellipse(x,y,width,height,0,0,Math.PI*2);
    ctx.fill();
    ctx.fillStyle='#50374126';
    ctx.beginPath();
    ctx.ellipse(x,y,width*.74,height*.73,0,0,Math.PI*2);
    ctx.fill();
  }
  ctx.restore();
}

function atPointer(event) {
  const rect=canvas.getBoundingClientRect();
  return [event.clientX-rect.left,event.clientY-rect.top];
}

function inPolygon(x,y,points) {
  let inside=false;
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [xi,yi]=points[i],[xj,yj]=points[j];
    if((yi>y)!==(yj>y) && x<(xj-xi)*(y-yi)/(yj-yi)+xi) inside=!inside;
  }
  return inside;
}

function hitAt(pointer,ignored=null) {
  for(let i=hits.length-1;i>=0;i--){
    const hit=hits[i];
    if(hit.type==='item' && ignored?.has(hit.key)) continue;
    if(hit.faces.some(face=>inPolygon(...pointer,face))) return hit;
  }
  return null;
}

function groundCell(pointer) {
  const [x,y]=projection.inverse(...pointer);
  return x>=0 && x<N && y>=0 && y<N ? [Math.floor(x),Math.floor(y)] : null;
}

function nearestEdge(pointer) {
  const [x,y]=projection.inverse(...pointer);
  if(x<-.25||y<-.25||x>N+.25||y>N+.25) return null;
  const gx=bound(Math.round(x),0,N),gy=bound(Math.round(y),0,N);
  return Math.abs(x-gx)<Math.abs(y-gy) ? edge('v',gx,bound(Math.floor(y),0,N-1))
    : edge('h',bound(Math.floor(x),0,N-1),gy);
}

function selectionCandidate(pointer,template=tool,ignored) {
  const part=spec[template.id];
  const item={
    id:template.id,style:template.style,rotation:template.rotation??0,
    parent:null,z:0
  };
  const {w,d}=size(item);
  let [x,y]=projection.inverse(...pointer);
  let on=null;
  if(part.small){
    const hit=hitAt(pointer,ignored);
    if(hit?.type==='item'){
      const candidate=surface(hit.item);
      if(candidate && w<=candidate.w+.001 && d<=candidate.d+.001){
        const [u,v]=projection.inverse(...pointer,candidate.z);
        if(u>=candidate.x-.025 && u<=candidate.x+candidate.w+.025 && v>=candidate.y-.025 && v<=candidate.y+candidate.d+.025){
          x=bound(grid(u-w/2),candidate.x,candidate.x+candidate.w-w);
          y=bound(grid(v-d/2),candidate.y,candidate.y+candidate.d-d);
          item.parent=hit.key;
          item.z=candidate.z;
          on=hit.item;
        }
      }
    }
  }
  item.x=on?x:grid(x-w/2);
  item.y=on?y:grid(y-d/2);
  return {item,on,valid:validPlacement(item,ignored)};
}

function moveCandidate(pointer,source,ids) {
  const target=selectionCandidate(pointer,source,ids);
  const delta=[target.item.x-source.x,target.item.y-source.y,target.item.z-source.z];
  const group=house.items.filter(item=>ids.has(item.key)).map(item=>{
    if(item.key===source.key) return {...target.item,key:source.key};
    return {...item,x:item.x+delta[0],y:item.y+delta[1],z:item.z+delta[2]};
  });
  const ignored=new Set(ids);
  for(let key=target.item.parent;key!=null;key=house.items.find(item=>item.key===key)?.parent) ignored.add(key);
  return {...target,group,valid:target.valid&&group.every(item=>validPlacement(item,ignored))};
}

function commitMove(pointer,source,ids) {
  const result=moveCandidate(pointer,source,ids);
  if(!result.valid) return message('Chỗ này vướng đồ, tường hoặc nằm ngoài khu đất.');
  if(source.x===result.item.x && source.y===result.item.y && source.parent===result.item.parent) return;
  const byKey=new Map(result.group.map(item=>[item.key,item]));
  selected=source.key;
  change(()=>{house.items=house.items.map(item=>byKey.get(item.key)||item);},
    'Đã dời '+spec[source.id].name.toLowerCase()+(result.on?' lên '+spec[result.on.id].name.toLowerCase():'')+'.');
}

function floorSpan(from,to) {
  const cells=[];
  for(let y=Math.min(from[1],to[1]);y<=Math.max(from[1],to[1]);y++){
    for(let x=Math.min(from[0],to[0]);x<=Math.max(from[0],to[0]);x++) cells.push([x,y]);
  }
  return cells;
}

function drawHover() {
  if(gesture?.moved && (gesture.type==='orbit'||gesture.type==='pan')) return;
  if(gesture?.moved && gesture.type==='move'){
    const target=moveCandidate(hover,gesture.source,gesture.ids);
    drawPlacement(target.group,target.item,target.valid);
    return;
  }
  if(catalogDrag?.moved){
    const {item,valid}=selectionCandidate(hover,catalogDrag.template);
    drawPlacement([item],item,valid);
    return;
  }
  if(panMode) return;
  if(tool.type==='floor'){
    const end=groundCell(hover);
    if(end) for(const [x,y] of floorSpan(floorStart||end,end)) polygon(ctx,tileCoords(x,y,.01),'#89b98070','#507953',1.6);
  }
  if(tool.type==='wall'||tool.type==='opening'){
    const key=wallEdgeAt(hover);
    const keys=tool.type==='wall'&&wallStart&&gesture?.moved?wallRun(wallStart,hover):key?[key]:[];
    ctx.save();
    for(const edgeKey of keys){
      if(tool.type==='opening'){
        ctx.globalAlpha=.57;
        drawWall(edgeKey,house.walls[edgeKey]||'plaster',WALL_HEIGHT,true,{id:tool.id,open:false});
      }else{
        ctx.globalAlpha=wallCanReplace(edgeKey,tool.id)?.57:.23;
        drawWall(edgeKey,tool.id,camera.view==='3d'?.64:WALL_HEIGHT,true);
      }
    }
    ctx.restore();
  }
  if(tool.type==='item'){
    const {item,valid}=selectionCandidate(hover);
    drawPlacement([item],item,valid);
  }
  if(tool.type==='erase'){
    const hit=hitAt(hover);
    if(hit?.type==='item') drawSelection(hit.item,'#b4534c');
    else if(hit?.type==='wall'||hit?.type==='opening') for(const face of hit.faces) polygon(ctx,face,'#c76a6370');
    else {
      const point=groundCell(hover);
      if(point && house.floors[cell(...point)]) polygon(ctx,tileCoords(...point),'#c76a6370','#b4534c');
    }
  }
}

function drawPlacement(items,anchor,valid) {
  ctx.save();
  ctx.globalAlpha=.57;
  for(const item of items) drawItem(ctx,projection,item);
  ctx.restore();
  drawSelection(anchor,valid?'#4d8251':'#b4534c');
}

function updateControls(chosen) {
  for(const button of ['select','erase']) $(button).setAttribute('aria-pressed',tool.type===button);
  $('view2d').setAttribute('aria-pressed',camera.view==='2d');
  $('view3d').setAttribute('aria-pressed',camera.view==='3d');
  $('pan').setAttribute('aria-pressed',panMode);
  $('orbit').disabled=camera.view==='2d';
  $('walls').disabled=camera.view==='2d';
  $('walls').textContent={full:'Tường đủ',cut:'Tường cắt',hide:'Ẩn tường'}[camera.wallMode];
  $('undo').disabled=!undo.length;
  $('redo').disabled=!redo.length;
  $('rotateItem').disabled=tool.type!=='item'&&!chosen;
  $('fit').textContent=Math.round(camera.zoom*100)+'%';
  $('zoomIn').disabled=camera.zoom>=3;
  $('zoomOut').disabled=camera.zoom<=.5;
  $('houseLabel').textContent=activeHome.name||'Nhà chưa đặt tên';
  $('viewLabel').textContent=camera.view==='2d'?'2D · Mặt bằng':
    '3D · Xoay '+(Math.round(camera.angle*90)%360)+'° · Nghiêng '+Math.round(camera.pitch*180/Math.PI)+'°';
  $('gestureLabel').textContent=camera.view==='3d'?'Kéo chuột phải để xoay · Cuộn để zoom':
    'Giữ Shift và kéo để dời khung · Cuộn để zoom';
  $('counts').textContent=Object.keys(house.floors).length+' m² sàn · '+house.items.length+' món';
  const action={
    floor:'Bấm một ô hoặc kéo để lát sàn.',
    wall:'Bấm một cạnh để xây tường 1 m, hoặc kéo dọc cạnh để xây nhiều đoạn.',
    opening:'Bấm tường hoặc cạnh ô để lắp cửa. Dùng Chọn để mở hoặc đóng cửa đi.',
    erase:'Bấm đồ, cửa, tường hoặc nền để xóa.',
    select:camera.view==='3d'?'Kéo đồ để dời. Kéo nền trống để xoay.':'Kéo đồ để dời. Kéo nền trống để dời khung.',
    item:tool.type==='item' ? 'Bấm để đặt '+spec[tool.id].name.toLowerCase()+'.' : ''
  }[tool.type];
  let label=panMode?'Kéo để dời khung. Bấm Kéo khung lần nữa để thoát.':info||action;
  if(hover&&tool.type==='item'&&!panMode&&!gesture?.moved){
    const {on,valid}=selectionCandidate(hover);
    if(on) label=valid?'Đặt trên '+spec[on.id].name.toLowerCase()+'.':'Vị trí trên mặt đồ này đã vướng.';
  }
  if($('hint').textContent!==label) $('hint').textContent=label;
  const isCamera=gesture?.moved && ['pan','orbit','move'].includes(gesture.type);
  canvas.style.cursor=isCamera||catalogDrag?.moved?'grabbing':
    panMode||tool.type==='select'?'grab':'crosshair';
}

function modifyAt(pointer) {
  const hit=hitAt(pointer);
  if(tool.type==='select'){
    selected=hit?.type==='item'?hit.key:null;
    if(selected!==null){
      const kind=spec[hit.item.id], s=size(hit.item);
      const under=house.items.find(item=>item.key===hit.item.parent);
      message(kind.name+' · '+[s.w,s.d,kind.h].map(meters).join(' × ')+' m'+(under?' · Trên '+spec[under.id].name.toLowerCase():''));
    } else if(hit?.type==='opening') toggleOpening(hit.key);
    else if(hit?.type==='wall') message(wallTypes[house.walls[hit.key]].name+' · 1 × '+meters(masonryHeight(hit.key))+' m');
    else message('');
  }
  if(tool.type==='opening'||tool.type==='wall'){
    const key=wallEdgeAt(pointer);
    if(key){
      if(tool.type==='opening') buildOpening(key,tool.id);
      else buildWalls([key],tool.id);
    }
  }
  if(tool.type==='erase'){
    if(hit?.type==='item') return eraseItem(hit.key);
    if(hit?.type==='opening') return change(()=>{delete house.openings[hit.key];},'Đã tháo cửa, giữ lại tường.');
    if(hit?.type==='wall') return change(()=>{
      delete house.walls[hit.key];
      delete house.openings[hit.key];
    },'Đã xóa đoạn tường.');
    const coord=groundCell(pointer);
    if(coord && house.floors[cell(...coord)]) change(()=>{delete house.floors[cell(...coord)];},'Đã xóa một ô sàn.');
  }
  if(tool.type==='item') placeAt(pointer,tool);
}

function placeAt(pointer,template) {
  const {item,on,valid}=selectionCandidate(pointer,template);
  if(!valid) return message('Chỗ này vướng đồ, tường hoặc nằm ngoài khu đất.');
  change(()=>{
    createItem(house,item.id,item.x,item.y,item.rotation,item.style,item.parent);
  },'Đã đặt '+spec[item.id].name.toLowerCase()+(on?' trên '+spec[on.id].name.toLowerCase():'')+'.');
}

function eraseItem(key) {
  const ids=family(key);
  change(()=>{
    house.items=house.items.filter(item=>!ids.has(item.key));
    if(ids.has(selected)) selected=null;
  },ids.size>1?'Đã xóa món đồ và các món đặt trên nó.':'Đã xóa món đồ.');
}

function rotateItem() {
  if(tool.type==='item'){
    tool.rotation=(tool.rotation+1)%4;
    message('Đã xoay món sắp đặt 90°.');
    return;
  }
  const source=house.items.find(item=>item.key===selected);
  if(!source) return;
  const group=family(source.key);
  const before=size(source);
  const after=size({...source,rotation:(source.rotation+1)%4});
  const cx=source.x+before.w/2,cy=source.y+before.d/2;
  const rotated=house.items.filter(item=>group.has(item.key)).map(item=>{
    const {w,d}=size(item);
    const px=item.x+w/2,py=item.y+d/2;
    return {...item,x:cx-(py-cy)-d/2,y:cy+(px-cx)-w/2,rotation:(item.rotation+1)%4};
  });
  const under=house.items.find(item=>item.key===source.parent);
  if(under){
    const top=surface(under), x=cx-after.w/2,y=cy-after.d/2;
    if(x<top.x-.001||y<top.y-.001||x+after.w>top.x+top.w+.001||y+after.d>top.y+top.d+.001){
      return message('Món đồ sẽ bị lệch khỏi mặt đỡ khi xoay.');
    }
  }
  if(rotated.some(item=>!validPlacement(item,group))) return message('Không đủ chỗ để xoay món này.');
  const byKey=new Map(rotated.map(item=>[item.key,item]));
  change(()=>{house.items=house.items.map(item=>byKey.get(item.key)||item);},'Đã xoay món đồ 90°.');
}

let suppressCatalogClick=false;

function beginCatalogDrag(event,template) {
  if(event.button!==0 || event.pointerType==='touch') return;
  catalogDrag={id:event.pointerId,start:[event.clientX,event.clientY],template,moved:false};
}

document.addEventListener('pointermove',event=>{
  if(catalogDrag?.id!==event.pointerId) return;
  const [x,y]=catalogDrag.start;
  if(!catalogDrag.moved && Math.hypot(event.clientX-x,event.clientY-y)<6) return;
  catalogDrag.moved=true;
  const pointer=atPointer(event);
  hover=insideViewport(pointer)?pointer:null;
  if(hover) info='Thả chuột để đặt '+spec[catalogDrag.template.id].name.toLowerCase()+'.';
  requestRender();
});

document.addEventListener('pointerup',event=>{
  if(catalogDrag?.id!==event.pointerId) return;
  const {template,moved}=catalogDrag;
  catalogDrag=null;
  if(!moved) return;
  suppressCatalogClick=true;
  setTimeout(()=>{suppressCatalogClick=false;},0);
  const pointer=atPointer(event);
  hover=null;
  if(insideViewport(pointer)){
    tool={type:'select'};
    panMode=false;
    selected=null;
    placeAt(pointer,template);
    drawCatalog();
  } else {
    info='';
  }
  render();
});

document.addEventListener('pointercancel',event=>{
  if(catalogDrag?.id!==event.pointerId) return;
  catalogDrag=null;
  hover=null;
  render();
});

function insideViewport([x,y]){
  return x>=0 && x<W && y>=0 && y<H;
}

canvas.addEventListener('pointerdown',event=>{
  if(gesture || event.button<0 || event.button>2) return;
  if(event.button!==0) event.preventDefault();
  stopOrbit();
  if(renderFrame){cancelAnimationFrame(renderFrame);renderFrame=0;render();}
  const pointer=atPointer(event);
  const hit=tool.type==='select'&&event.button===0&&!panMode?hitAt(pointer):null;
  let type='click';
  if(panMode||event.button===1||event.shiftKey) type='pan';
  else if(event.button===2) type=camera.view==='3d'?'orbit':'pan';
  else if(tool.type==='select'){
    type=hit?.type==='item'?'move':camera.view==='3d'?'orbit':'pan';
  } else if(tool.type==='floor'){
    type='floor';
    floorStart=groundCell(pointer);
  } else if(tool.type==='wall'){
    type='wall';
    wallStart=wallEdgeAt(pointer);
  }
  gesture={
    id:event.pointerId,button:event.button,start:pointer,type,moved:false,camera:{...camera},
    source:type==='move'?hit.item:null,ids:type==='move'?family(hit.key):null
  };
  hover=pointer;
  canvas.setPointerCapture(event.pointerId);
  info='';
  render();
});

canvas.addEventListener('pointermove',event=>{
  const pointer=atPointer(event);
  hover=insideViewport(pointer)?pointer:null;
  if(gesture?.id===event.pointerId){
    const [dx,dy]=[pointer[0]-gesture.start[0],pointer[1]-gesture.start[1]];
    if(Math.hypot(dx,dy)>4) gesture.moved=true;
    if(gesture.moved){
      const start=gesture.camera;
      if(gesture.type==='pan'){
        camera.panX=bound(start.panX+dx/W,-2,2);
        camera.panY=bound(start.panY+dy/H,-2,2);
      }
      if(gesture.type==='orbit'){
        camera.angle=wrapAngle(start.angle+dx/115);
        camera.pitch=bound(start.pitch-dy*Math.PI/660,Math.PI/12,Math.PI*5/12);
      }
    }
  }
  requestRender();
});

canvas.addEventListener('pointerup',event=>{
  if(gesture?.id!==event.pointerId) return;
  const {type,moved,button,source,ids}=gesture;
  gesture=null;
  const pointer=atPointer(event);
  const inside=insideViewport(pointer);
  hover=event.pointerType==='mouse'&&inside?pointer:null;
  if(type==='floor' && floorStart){
    const end=groundCell(pointer);
    if(end && inside){
      const paving=floorSpan(floorStart,end).filter(point=>house.floors[cell(...point)]!==tool.id);
      if(paving.length) change(()=>{
        for(const point of paving) house.floors[cell(...point)]=tool.id;
      },'Đã lát '+paving.length+' m² sàn.');
    }
  } else if(type==='wall' && moved && wallStart) {
    if(inside) buildWalls(wallRun(wallStart,pointer),tool.id);
  } else if(type==='move' && moved) {
    if(inside) commitMove(pointer,source,ids);
  } else if((type==='pan'||type==='orbit') && moved){
    save();
  } else if(button===0 && inside && !panMode && !event.shiftKey){
    modifyAt(pointer);
  }
  floorStart=null;
  wallStart=null;
  render();
});

canvas.addEventListener('pointercancel',()=>{
  if(gesture && ['pan','orbit'].includes(gesture.type)) camera=gesture.camera;
  gesture=null;
  floorStart=null;
  wallStart=null;
  hover=null;
  render();
});
canvas.addEventListener('pointerleave',()=>{
  if(gesture) return;
  hover=null;
  render();
});
canvas.addEventListener('contextmenu',event=>event.preventDefault());
canvas.addEventListener('wheel',event=>{
  if(!event.deltaY) return;
  event.preventDefault();
  if(gesture||catalogDrag) return;
  const unit=event.deltaMode===1?16:event.deltaMode===2?H:1;
  const delta=bound(event.deltaY*unit,-170,170);
  zoomTo(camera.zoom*Math.exp(-delta*.0025),atPointer(event));
},{passive:false});

function changeCamera(next) {
  stopOrbit();
  camera={...camera,...next};
  hover=null;
  save();
  render();
}

function zoomTo(value,pointer=[W/2,H/2]) {
  const zoom=bound(value,.5,3);
  if(zoom===camera.zoom) return;
  const ratio=zoom/camera.zoom;
  const dx=(pointer[0]-W/2)/W-camera.panX;
  const dy=(pointer[1]-H/2)/H-camera.panY;
  stopOrbit();
  camera={...camera,zoom,
    panX:bound(camera.panX+dx*(1-ratio),-2,2),
    panY:bound(camera.panY+dy*(1-ratio),-2,2)
  };
  hover=null;
  requestRender();
  queueCameraSave();
}

function queueCameraSave(){
  clearTimeout(cameraSave);
  cameraSave=setTimeout(()=>{cameraSave=0;save();},150);
}

function stopOrbit(){
  if(!orbitFrame) return;
  cancelAnimationFrame(orbitFrame);
  orbitFrame=0;
  orbitTarget=null;
  queueCameraSave();
}

function rotateView(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){
    changeCamera({angle:wrapAngle(camera.angle+1/3)});
    return;
  }
  const destination=(orbitTarget??camera.angle)+1/3;
  if(orbitFrame) cancelAnimationFrame(orbitFrame);
  const startAngle=camera.angle;
  orbitTarget=startAngle+wrapAngle(destination-startAngle);
  hover=null;
  let first;
  const step=time=>{
    first??=time;
    const ratio=Math.min(1,(time-first)/210);
    const amount=ratio*ratio*(3-2*ratio);
    camera.angle=wrapAngle(startAngle+(orbitTarget-startAngle)*amount);
    render();
    if(ratio<1) orbitFrame=requestAnimationFrame(step);
    else{
      orbitFrame=0;
      orbitTarget=null;
      queueCameraSave();
    }
  };
  orbitFrame=requestAnimationFrame(step);
}
const wallModes=['cut','full','hide'];
$('view2d').onclick=()=>changeCamera({view:'2d'});
$('view3d').onclick=()=>changeCamera({view:'3d'});
$('orbit').onclick=rotateView;
$('pan').onclick=()=>{
  panMode=!panMode;
  hover=null;
  info='';
  render();
};
$('walls').onclick=()=>changeCamera({wallMode:wallModes[(wallModes.indexOf(camera.wallMode)+1)%3]});
$('zoomOut').onclick=()=>zoomTo(camera.zoom/1.18);
$('zoomIn').onclick=()=>zoomTo(camera.zoom*1.18);
$('fit').onclick=()=>changeCamera({zoom:1,panX:0,panY:0});
$('select').onclick=()=>pickTool({type:'select'});
$('erase').onclick=()=>pickTool({type:'erase'});
$('rotateItem').onclick=rotateItem;
$('undo').onclick=()=>restore(undo,redo,'Đã hoàn tác.');
$('redo').onclick=()=>restore(redo,undo,'Đã làm lại.');
$('save').onclick=requestHouseSave;
$('savedHouses').onclick=()=>{
  showHouseList();
  $('housesDialog').showModal();
};
$('cancelHouseName').onclick=()=>$('houseNameDialog').close();
$('houseNameForm').addEventListener('submit',event=>{
  event.preventDefault();
  const name=homeName($('houseNameInput').value);
  const status=$('houseNameStatus');
  if(!name){
    status.textContent='Nhập tên nhà trước khi lưu.';
    return;
  }
  const record=nameTarget===activeHome.id?{...activeHome,house,camera}:
    latestHomes().find(item=>item?.id===nameTarget);
  if(!record){
    status.textContent='Không tìm thấy nhà này.';
    return;
  }
  const renamed={...record,name,updatedAt:Date.now()};
  if(!persistHomes(activeHome.id,[renamed])){
    status.textContent='Không lưu được. Kiểm tra dung lượng trình duyệt.';
    return;
  }
  if(nameTarget===activeHome.id) activeHome=renamed;
  $('houseNameDialog').close();
  if($('housesDialog').open) showHouseList();
  message('Đã lưu '+name+'.');
});
$('transfer').onclick=()=>{
  $('transferStatus').textContent='';
  $('saveFile').value='';
  $('saveText').value='';
  $('transferDialog').showModal();
};
$('closeTransfer').onclick=()=>$('transferDialog').close();
$('downloadSave').onclick=downloadSave;
$('saveFile').onchange=async()=>{
  const file=$('saveFile').files?.[0];
  if(!file) return;
  try{
    if(file.size>1500000) throw new Error('size');
    $('saveText').value=await file.text();
    $('transferStatus').textContent='Đã đọc tệp. Bấm Nhập để mở nhà.';
  }catch{
    $('transferStatus').textContent='Tệp quá lớn hoặc không đọc được.';
  }
};
$('importSave').onclick=()=>{
  const status=$('transferStatus');
  let data;
  let name;
  try{
    const value=$('saveText').value.trim();
    if(value.length<=1500000){
      const backup=JSON.parse(value);
      data=normalizeSave(backup);
      name=homeName(backup?.name)||'Nhà nhập';
    }
  }catch{}
  if(!data){
    status.textContent='Mã hoặc tệp sao lưu không hợp lệ.';
    return;
  }
  if(switchHome(makeHome(data.house,data.camera,name),'Đã nhập '+name+' vào danh sách.')){
    $('transferDialog').close();
  }else status.textContent='Không nhập được. Kiểm tra dung lượng trình duyệt.';
};
addEventListener('pagehide',()=>{
  if(cameraSave||orbitFrame) save();
});
$('newHouse').onclick=()=>{
  const next=makeHome(empty(),fitRoom());
  if(!switchHome(next,'Đã tạo khu đất trống. Bấm Lưu nhà để đặt tên.')){
    return message('Không thể tạo nhà mới vì trình duyệt chưa lưu được nhà hiện tại.');
  }
  tab='build';
  $('catalogSearch').value='';
  pickTool({type:'floor',id:'oak'});
  message('Đã tạo khu đất trống. Bấm Lưu nhà để đặt tên.');
};
$('tabs').addEventListener('click',event=>{
  const key=event.target.closest('button')?.dataset.tab;
  if(key){
    tab=key;
    $('catalogSearch').value='';
    pickTool({type:'select'});
    $('catalog').scrollTop=0;
  }
});
$('catalogSearch').addEventListener('input',()=>{
  $('catalog').scrollTop=0;
  drawCatalog();
});
$('room').onchange=$('style').onchange=()=>{
  pickTool({type:'select'});
  $('catalog').scrollTop=0;
};
addEventListener('keydown',event=>{
  if(document.querySelector('dialog[open]') || event.target.matches('input,select,textarea')) return;
  const key=event.key.toLowerCase();
  if(event.ctrlKey||event.metaKey){
    if(key==='z'||key==='y'){
      event.preventDefault();
      if(key==='y'||event.shiftKey) $('redo').click();
      else $('undo').click();
    }
    if(key==='s'){
      event.preventDefault();
      requestHouseSave();
    }
    return;
  }
  if(key==='escape'||key==='v') $('select').click();
  if(key==='e') $('erase').click();
  if(key==='r') rotateItem();
  if(key==='q'&&camera.view==='3d') $('orbit').click();
  if((key==='delete'||key==='backspace')&&selected!==null) eraseItem(selected);
});

new ResizeObserver(()=>{
  const {width,height}=canvas.getBoundingClientRect();
  W=width;
  H=height;
  const density=Math.min(2,devicePixelRatio||1);
  canvas.width=Math.round(W*density);
  canvas.height=Math.round(H*density);
  ctx.setTransform(density,0,0,density,0,0);
  render();
}).observe(viewport);
drawCatalog();
save();

