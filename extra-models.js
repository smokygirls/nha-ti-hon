'use strict';

function drawExtraModel(kind, shape) {
  const {b,r,o,c,legs,w,d,h,theme,plan}=shape;
  const {wood,fabric,accent}=theme;
  const color=shape.color||accent;
  const pale='#f6eee7', metal='#6f6977', glass='#accacf', dark='#574759';
  const pane=(x,z,width,height,tint=pale)=>r(x,d-.027,z,width,.04,height,tint,.012);
  const handle=(x,z,width=.09)=>r(x,d+.013,z,width,.028,.025,metal,.007);
  const seat=(x,y,width,depth)=>r(x,y,.34,width,depth,.11,fabric,.065);
  const cupboard=()=>r(0,0,.035,w,d,h-.035,wood,.035);
  const tile=(x,y,z,width,depth)=>r(x,y,z,width,depth,.055,pale,.025);
  const cup=(x,y,z,radius,tint)=>{
    c(x,y,z,radius,.115,tint);
    c(x,y,z+.114,radius*.74,.003,'#746071');
  };
  switch(kind){
    case 'sectional':
    case 'couch':
    case 'patio': {
      const deep=kind==='sectional'?.86:d;
      legs(.14,wood);
      r(0,0,.13,w,deep,.27,accent,.11);
      r(.04,.015,.36,w-.08,.23,h-.36,accent,.09);
      r(0,.18,.27,.14,deep-.18,.31,accent,.055);
      r(w-.14,.18,.27,.14,deep-.18,.31,accent,.055);
      const count=kind==='sectional'?3:kind==='couch'?2:1;
      const width=(w-.32)/count;
      for(let i=0;i<count;i++) seat(.16+i*width,.25,width-.012,deep-.27);
      if(kind==='sectional'){
        r(w-.83,.67,.13,.83,d-.67,.27,accent,.11);
        seat(w-.81,.67,.79,d-.69);
      }
      r(.18,.225,.48,.28,.18,.23,kind==='patio'?'#dba99c':pale,.073);
      return;
    }
    case 'ottoman':
      legs(.11,wood);
      r(.018,.018,.10,w-.036,d-.036,.25,accent,.16);
      r(0,0,.33,w,d,.10,fabric,.16);
      return;
    case 'console':
    case 'standingDesk':
      legs(h-.068,wood);
      r(.06,.03,h-.215,w-.12,.09,.12,wood,.02);
      r(0,0,h-.07,w,d,.07,fabric,.038);
      return;
    case 'fireplace':
      r(0,0,0,w,d,h-.09,'#d7c2af',.035);
      pane(.23,.16,w-.46,.59,dark);
      pane(.29,.21,w-.58,.44,'#66505c');
      for(let i=0;i<3;i++) o(.43+i*.17,d-.002,.40+(i%2)*.06,.064,.115,i%2?'#ebad61':'#d5795a');
      r(-.015,0,h-.09,w+.03,d,.09,pale,.03);
      return;
    case 'piano':
      r(0,0,.06,w,d-.13,h-.06,dark,.038);
      r(0,d-.24,.72,w,.24,.16,'#786579',.025);
      for(let i=0;i<20;i++){
        const line=(w-.13)/20;
        b(.065+i*line,d-.17,.88,line-.005,.155,.014,pale);
        if(i%7!==2&&i%7!==6) b(.085+i*line,d-.17,.894,.027,.087,.023,'#393044');
      }
      return;
    case 'bunk':
    case 'crib': {
      const bunk=kind==='bunk';
      for(const z of bunk?[.29,1.33]:[.32]){
        r(.03,.035,z,w-.06,d-.07,.14,wood,.045);
        r(.065,.075,z+.13,w-.13,d-.15,.06,pale,.045);
        r(.077,.43,z+.174,w-.154,d-.51,.025,accent,.04);
        r(.15,.12,z+.18,w-.30,.28,.053,fabric,.045);
      }
      for(const x of [.015,w-.075]){
        for(const y of [.018,d-.081]) r(x,y,0,.06,.06,h,wood,.024);
        r(x,.02,h-.075,.059,d-.04,.057,wood,.023);
        for(let i=1;i<(bunk?5:9);i++) r(x,.10+i*(d-.23)/(bunk?5:9),bunk?1.48:.48,.038,.032,bunk?.20:.54,wood,.013);
      }
      if(bunk) for(let z=.23;z<1.43;z+=.24) r(w-.032,d-.36,z,.035,.29,.037,wood,.015);
      return;
    }
    case 'vanityDesk':
      legs(.63,wood);
      r(0,0,.62,w,d,.14,wood,.036);
      pane(.115,.652,w-.23,.074,fabric);
      handle(w*.46,.68);
      r(.23,.02,.76,w-.46,.06,h-.76,wood,.028);
      r(.265,.08,.80,w-.53,.015,h-.845,glass,.023);
      return;
    case 'bench':
    case 'slatBench':
    case 'gardenBench':
      legs(.41,wood);
      if(kind==='bench') r(.01,.012,.36,w-.02,d-.024,.10,fabric,.061);
      else{
        for(let i=0;i<4;i++) r(0,i*d/4,.405,w,d/4-.01,.045,wood,.01);
        if(kind==='gardenBench'){
          b(.035,.025,.38,.05,.06,.49,metal);
          b(w-.085,.025,.38,.05,.06,.49,metal);
          for(let i=0;i<4;i++) r(.014,.02,.54+i*.092,w-.028,.049,.066,wood,.012);
        }
      }
      return;
    case 'chest':
      r(0,0,.015,w,d,h-.093,wood,.049);
      r(0,0,h-.081,w,d,.081,fabric,.051);
      pane(.17,.12,w-.34,.23,wood);
      handle(w*.46,.34);
      return;
    case 'pantry':
    case 'cabinetGlass':
    case 'drawers': {
      cupboard();
      const levels=kind==='drawers'?3:2;
      const step=(h-.16)/levels;
      for(let i=0;i<levels;i++){
        pane(.055,.092+i*step,w-.11,step-.027,kind==='cabinetGlass'&&i===1?glass:fabric);
        handle(w*.44,.125+i*step+step*.68,w*.13);
      }
      if(kind==='cabinetGlass'){
        pane(.055,h*.74,w-.11,.036,pale);
        for(let i=0;i<3;i++) pane(.12+i*.22,h*.76,.12,.13,shadeHex(pale,.94+i*.02));
      }
      return;
    }
    case 'dishwasher':
    case 'laundryTall': {
      cupboard();
      const count=kind==='laundryTall'?2:1;
      for(let i=0;i<count;i++){
        const base=i*.87;
        pane(.035,.05+base,w-.07,.70,'#dce6e7');
        pane(.035,.70+base,w-.07,.12,pale);
        handle(.10,.741+base,.17);
        if(count===2){
          for(let j=0;j<6;j++){
            const width=[.19,.28,.34,.34,.28,.19][j];
            pane((w-width)/2,.19+base+j*.06,width,.064,'#596f7c');
          }
        }
      }
      return;
    }
    case 'cart':
      legs(.82,wood);
      for(const z of [.15,.48,.815]) tile(0,0,z,w,d);
      for(const x of [.10,w-.1]) c(x,d*.75,0,.059,.08,metal);
      return;
    case 'range':
      r(0,0,.055,w,d,.83,wood,.025);
      pane(.09,.17,w-.18,.50,dark);
      handle(.17,.64,w-.34);
      r(0,0,.865,w,d,.05,metal,.025);
      for(const x of [.22,.65]) for(const y of [.19,.46]) c(x,y,.917,.094,.012,dark);
      b(.08,.03,.87,w-.16,.045,1.16,pale);
      r(.015,0,1.94,w-.03,d*.65,.16,'#a5adaf',.035);
      r(w*.35,.025,2.09,w*.30,.21,.14,metal,.021);
      return;
    case 'corner':
      r(.02,.02,.04,w-.04,d-.04,h-.10,wood,.034);
      pane(.03,.13,w-.06,.58,fabric);
      handle(w*.42,.63,.16);
      tile(0,0,h-.055,w,d);
      return;
    case 'mat':
    case 'runner':
      r(0,0,0,w,d,h,color,.12);
      for(let offset=.09;offset<w-.055;offset+=.13) b(offset,.055,h,.023,d-.11,.001,fabric);
      return;
    case 'officeChair':
      for(let i=0;i<4;i++){
        const a=i*Math.PI/2;
        c(w/2+Math.cos(a)*.258,d/2+Math.sin(a)*.258,.01,.061,.06,metal);
      }
      c(w/2,d/2,.05,.25,.045,metal);
      c(w/2,d/2,.08,.066,.33,metal);
      r(.07,.13,.37,w-.14,d-.18,.10,accent,.10);
      r(.09,.044,.44,w-.18,.13,h-.44,accent,.067);
      r(.126,.169,.53,w-.252,.04,.26,fabric,.015);
      return;
    case 'easel':
      legs(1.36,wood);
      r(.025,.16,.62,w-.05,.10,.78,wood,.022);
      r(.062,.265,.66,w-.124,.013,.70,'#e7d6bc',.014);
      r(.123,.278,.81,w-.246,.008,.23,glass,.003);
      return;
    case 'bistro':
      c(w/2,d/2,0,.21,.057,metal);
      c(w/2,d/2,.057,.045,.62,metal);
      c(w/2,d/2,.677,w/2,.053,wood);
      return;
    case 'lounger':
      legs(.27,wood);
      r(0,0,.26,w,d,.085,wood,.054);
      r(.055,.49,.342,w-.11,d-.55,.10,fabric,.09);
      r(.055,.035,.35,w-.11,.48,.30,accent,.09);
      return;
    case 'umbrella':
      c(w/2,d/2,0,.17,.078,wood);
      c(w/2,d/2,.078,.032,1.94,metal);
      for(let i=0;i<5;i++) c(w/2,d/2,1.84+i*.056,.85-i*.156,.057,i%2?fabric:accent);
      return;
    case 'raisedBed':
      r(0,0,.012,w,d,.42,wood,.05);
      r(.06,.052,.426,w-.12,d-.104,.039,'#786651',.034);
      for(let i=0;i<4;i++){
        const x=.17+i*(w-.32)/3;
        o(x,.21,.62,.102,.17,'#739a72');
        o(x+.056,.32,.61,.07,.13,'#9db087');
      }
      return;
    case 'bike':
      for(const x of [.31,w-.31]){
        o(x,.26,.31,.29,.29,dark);
        o(x,.265,.31,.235,.236,'#dadddf');
        o(x,.271,.31,.047,.047,dark);
      }
      r(.32,.24,.40,.95,.034,.06,accent,.013);
      r(.55,.22,.45,.40,.057,.28,accent,.018);
      r(.57,.19,.73,.31,.12,.045,dark,.014);
      r(1.22,.23,.40,.046,.06,.61,metal,.013);
      r(1.11,.155,.997,.24,.205,.035,wood,.016);
      return;
    case 'cushion':
    case 'fold':
      r(0,0,.008,w,d,h-.008,color,kind==='fold'?.041:.118);
      r(.039,.022,h-.032,w-.078,d-.044,.021,shadeHex(color,1.12),.073);
      if(kind==='fold') r(.01,.041,h*.47,w-.02,d-.065,.013,pale,.018);
      return;
    case 'cat':
    case 'rabbit': {
      const cat=kind==='cat';
      o(w*.46,d*.49,h*.44,w*.43,.092,color);
      o(w*.74,d*.51,h*.63,w*.23,.077,color);
      for(const x of [.64,.81]){
        o(w*x,d*.54,h*(cat?.84:.79),w*.09,cat?.038:.076,color);
      }
      o(w*.77,d*.69,h*.56,w*.071,.026,'#f4d9d3');
      return;
    }
    case 'floorLamp':
      c(.21,.21,0,.16,.055,metal);
      c(.21,.21,.055,.026,1.21,wood);
      c(.21,.21,1.267,.21,.071,'#d29c6f');
      c(.21,.21,1.335,.181,.19,color);
      return;
    case 'tallPlant':
    case 'cactus':
    case 'tulips': {
      c(w/2,d/2,0,w*.31,h*.24,'#c18e81');
      c(w/2,d/2,h*.23,w*.38,h*.06,'#d8a58e');
      const bloomed=kind==='tulips';
      for(let i=0;i<5;i++){
        const a=i*Math.PI*.4;
        const x=w*.5+Math.cos(a)*w*.24;
        const y=d*.5+Math.sin(a)*d*.22;
        const z=h*(.67+.065*(i%3));
        c(x,y,h*.29,w*.048,z-h*.32,'#758b64');
        o(x,y,z,w*(bloomed?.18:.25),h*(bloomed?.14:.21),i%2&&!bloomed?'#94ac82':color);
      }
      return;
    }
    case 'vase':
      o(w/2,d/2,.12,w*.45,.115,color);
      c(w/2,d/2,.16,w*.25,.13,color);
      c(w/2,d/2,.282,w*.18,.009,'#546f7d');
      return;
    case 'candle':
      cup(w/2,d/2,0,w*.45,color);
      o(w/2,d/2,.144,.024,.034,'#eda960');
      return;
    case 'mug':
      cup(.067,d/2,0,.058,color);
      o(.126,d/2,.067,.026,.032,color);
      o(.13,d/2,.067,.012,.019,'#dfd8e8');
      return;
    case 'plate':
      c(.15,d/2,0,.13,.039,pale);
      c(.15,d/2,.038,.091,.008,color);
      b(.305,.044,.006,.024,.20,.019,metal);
      return;
    case 'toaster':
    case 'microwave':
    case 'coffeeMaker':
      r(0,.015,.008,w,d-.03,h-.008,color,.032);
      pane(.021,.048,w*.65,h*.56,metal);
      handle(w*.76,h*.46,w*.14);
      if(kind==='coffeeMaker') cup(w*.41,d-.078,.067,.052,pale);
      if(kind==='toaster') b(.054,.065,h,.183,.044,.004,metal);
      return;
    case 'jars':
    case 'bathKit':
    case 'laundrySoap':
      for(let i=0,count=kind==='laundrySoap'?1:3;i<count;i++){
        const width=w/count;
        const tall=h-i*.036;
        const x=width*(i+.5);
        c(x,d*.55,0,width*.42,tall-.039,i===1?pale:color);
        c(x,d*.55,tall-.04,width*.30,.04,wood);
      }
      return;
    case 'monitor':
      r(.135,.054,.012,.23,.15,.034,metal,.025);
      b(.24,.06,.039,.043,.074,.095,metal);
      r(.018,.049,.11,w-.035,.038,.28,dark,.013);
      r(.033,.088,.128,w-.065,.009,.243,color,.007);
      return;
    case 'camera':
      r(0,.015,.008,w,d*.63,h-.008,color,.018);
      r(.043,d*.64,.024,w-.086,d*.35,.073,metal,.019);
      b(.025,.035,h,.036,.022,.006,pale);
      return;
    case 'mirror':
    case 'frame':
      r(w*.13,0,0,w*.74,d,.052,wood,.028);
      r(0,.083,.038,w,.057,h-.038,wood,.025);
      r(.032,.14,.067,w-.064,.014,h-.116,kind==='mirror'?glass:pale,.012);
      if(kind==='frame') r(.057,.154,.108,w-.114,.007,.135,'#c9a6b5',.005);
      else if(!plan) pane(.12,.86,.045,.43,'#d6e4e8');
      return;
    case 'tray':
      r(0,0,0,w,d,h,color,.045);
      r(.033,.034,h-.008,w-.066,d-.068,.012,shadeHex(color,1.13),.03);
      return;
    case 'bin':
      c(w/2,d/2,0,w*.44,h-.048,color);
      c(w/2,d/2,h-.05,w*.48,.049,shadeHex(color,1.11));
      return;
    case 'roundRug':
      c(w/2,d/2,0,w/2,h,color);
      c(w/2,d/2,h,w*.43,.002,fabric);
      c(w/2,d/2,h+.002,w*.38,.002,color);
      return;
  }
}
