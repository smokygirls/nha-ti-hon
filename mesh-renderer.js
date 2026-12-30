'use strict';

// Blender assets reuse the game's orthographic projection. The depth buffer
// resolves each piece's own surfaces, while Canvas keeps scene ordering and UI.
const blenderFurniture=(()=>{
  const stage=document.createElement('canvas');
  const gl=stage.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true});
  const models=new Map();
  const pictures=new Map();
  const verticesShader=`
    attribute vec3 aPosition;
    attribute vec3 aNormal;
    attribute float aMaterial;
    uniform vec3 uProjectX, uProjectY, uDepth;
    uniform vec2 uOrigin;
    uniform vec3 uColors[10];
    varying mediump vec3 surfaceColor, surfaceNormal;
    varying mediump float materialId, height;
    void main(){
      vec3 p=aPosition*.001;
      gl_Position=vec4(uOrigin+vec2(dot(p,uProjectX),dot(p,uProjectY)),dot(p,uDepth),1.);
      surfaceNormal=aNormal*.001;
      materialId=aMaterial;
      surfaceColor=uColors[int(aMaterial)];
      height=p.z;
    }
  `;
  const fragmentShader=`
    precision mediump float;
    uniform vec3 uLight, uEye;
    varying mediump vec3 surfaceColor, surfaceNormal;
    varying mediump float materialId, height;
    void main(){
      vec3 n=normalize(surfaceNormal);
      float diffuse=max(0.,dot(n,uLight));
      bool polished=abs(materialId-3.)<.2||abs(materialId-4.)<.2||abs(materialId-9.)<.2;
      float shine=pow(max(0.,dot(n,normalize(uLight+uEye))),polished?24.:12.)*(polished?.23:.042);
      float ambient=.70+.12*(n.z*.5+.5);
      float ground=.84+.16*smoothstep(0.,.36,height);
      vec3 color=surfaceColor*(ambient+.31*diffuse)*ground+vec3(shine);
      gl_FragColor=vec4(color,1.);
    }
  `;
  function compile(type,source){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    return shader;
  }
  let program=null;
  if(gl){
    try{
      program=gl.createProgram();
      gl.attachShader(program,compile(gl.VERTEX_SHADER,verticesShader));
      gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragmentShader));
      gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    }catch{
      program=null;
    }
  }
  const attrs=program?['aPosition','aNormal','aMaterial'].map(name=>gl.getAttribLocation(program,name)):[];
  const uniforms=program?Object.fromEntries(['uProjectX','uProjectY','uOrigin','uDepth','uLight','uEye','uColors[0]']
    .map(name=>[name,gl.getUniformLocation(program,name)])):{};
  if(typeof DecompressionStream!=='function') return {draw:()=>false};

  fetch('furniture-meshes.bin.gz').then(response=>{
    if(!response.ok) throw new Error('Asset unavailable');
    return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  }).then(data=>{
    const headerSize=new DataView(data).getUint32(0,true);
    const header=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,headerSize)));
    let offset=4+headerSize;
    for(const [id,vertexSize,indexSize] of header){
      const vertices=new Int16Array(data.slice(offset,offset+vertexSize));
      offset+=vertexSize;
      const triangles=new Uint16Array(data.slice(offset,offset+indexSize));
      offset+=indexSize;
      const model={vertices,triangles};
      if(program){
        model.vertex=gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER,model.vertex);
        gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
        model.index=gl.createBuffer();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,model.index);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,triangles,gl.STATIC_DRAW);
      }
      models.set(id,model);
    }
    if(typeof requestRender==='function'){
      thumbnailCache.clear();
      drawCatalog();
      requestRender();
    }
  }).catch(()=>{}); // Canvas models continue to work without the optional mesh assets.

  function colors(theme){
    return [theme.wood,theme.fabric,theme.accent,'#f6ede4','#a69993','#a0cbd2','#705a6a',
      '#bf5275','#718a62','#c6dce4'].flatMap(value=>{
      const hex=Number.parseInt(value.slice(1),16);
      return [16,8,0].map(shift=>((hex>>shift)&255)/255);
    });
  }

  function paintCpu(picture,model,basis,left,top,density,eye,light,palette){
    const canvas=picture.getContext('2d');
    const projected=[];
    const {vertices,triangles}=model;
    for(let i=0;i<vertices.length;i+=7){
      const x=vertices[i]*.001,y=vertices[i+1]*.001,z=vertices[i+2]*.001;
      const nx=vertices[i+3]*.001,ny=vertices[i+4]*.001,nz=vertices[i+5]*.001;
      projected.push([
        (x*basis[0][0]+y*basis[1][0]+z*basis[2][0]-left)*density,
        (x*basis[0][1]+y*basis[1][1]+z*basis[2][1]-top)*density,
        x*eye[0]+y*eye[1]+z*eye[2],
        .76+.06*nz+.31*Math.max(0,nx*light[0]+ny*light[1]+nz*light[2]),
        .85+.15*Math.min(1,Math.max(0,z)/.36),
        vertices[i+6]*3,
      ]);
    }
    const {width,height}=picture;
    const image=canvas.createImageData(width,height);
    const pixels=image.data;
    const depth=new Float32Array(width*height);
    depth.fill(-Infinity);
    for(let i=0;i<triangles.length;i+=3){
      const a=projected[triangles[i]],b=projected[triangles[i+1]],c=projected[triangles[i+2]];
      const ux=b[0]-a[0],uy=b[1]-a[1],vx=c[0]-a[0],vy=c[1]-a[1];
      const area=ux*vy-uy*vx;
      if(area<=.001) continue;
      const minX=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0])));
      const minY=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1])));
      const maxX=Math.min(width-1,Math.ceil(Math.max(a[0],b[0],c[0])));
      const maxY=Math.min(height-1,Math.ceil(Math.max(a[1],b[1],c[1])));
      const invArea=1/area;
      const paintA=a[3]*a[4],paintB=b[3]*b[4],paintC=c[3]*c[4];
      const red=palette[a[5]]*255,green=palette[a[5]+1]*255,blue=palette[a[5]+2]*255;
      for(let y=minY;y<=maxY;y++){
        for(let x=minX;x<=maxX;x++){
          const dx=x+.5-a[0],dy=y+.5-a[1];
          const u=(dx*vy-dy*vx)*invArea;
          const v=(ux*dy-uy*dx)*invArea;
          const w=1-u-v;
          if(u<-.00001||v<-.00001||w<-.00001) continue;
          const at=y*width+x;
          const z=w*a[2]+u*b[2]+v*c[2];
          if(z<=depth[at]) continue;
          depth[at]=z;
          const brightness=w*paintA+u*paintB+v*paintC;
          pixels[at*4]=red*brightness;
          pixels[at*4+1]=green*brightness;
          pixels[at*4+2]=blue*brightness;
          pixels[at*4+3]=255;
        }
      }
    }
    canvas.putImageData(image,0,0);
  }

  function draw(context,projection,item,specification,theme,rotate){
    const model=models.get(item.id);
    if(!model||projection.plan) return false;
    const {w,d,h}=specification;
    const project=(x,y,z)=>projection.point(...rotate(item,x,y),item.z+z);
    const origin=project(0,0,0);
    const basis=[project(1,0,0),project(0,1,0),project(0,0,1)]
      .map(([x,y])=>[x-origin[0],y-origin[1]]);
    const relative=[];
    for(const x of [0,w]) for(const y of [0,d]) for(const z of [0,h+.055]){
      relative.push([0,1].map(k=>x*basis[0][k]+y*basis[1][k]+z*basis[2][k]));
    }
    const left=Math.min(...relative.map(p=>p[0]))-2;
    const top=Math.min(...relative.map(p=>p[1]))-2;
    const width=Math.max(...relative.map(p=>p[0]))-left+2;
    const height=Math.max(...relative.map(p=>p[1]))-top+2;
    const gpu=program&&!gl.isContextLost();
    const density=Math.min(2,Math.max(gpu?1:1.5,window.devicePixelRatio||1),(gpu?650:420)/Math.max(width,height));
    const key=[item.id,item.style||'nordic',item.rotation,density,...basis.flat()].map(v=>typeof v==='number'?v.toFixed(2):v).join('/');
    let picture=pictures.get(key);
    if(picture){
      pictures.delete(key);
      pictures.set(key,picture);
    }else{
      const ground=rotate(item,0,0);
      const depth=projection.depth(...ground);
      const dx=(projection.depth(...rotate(item,1,0))-depth)/Math.SQRT2;
      const dy=(projection.depth(...rotate(item,0,1))-depth)/Math.SQRT2;
      const cos=projection.lift/Math.SQRT2;
      const sin=Math.sqrt(Math.max(0,1-cos*cos));
      const eye=[dx*cos,dy*cos,sin];
      const shading=[eye[0]*.66-dy*.47,eye[1]*.66+dx*.47,eye[2]*.4+.69];
      const length=Math.hypot(...shading);
      picture=document.createElement('canvas');
      picture.width=Math.max(1,Math.ceil(width*density));
      picture.height=Math.max(1,Math.ceil(height*density));
      if(gpu){
        stage.width=picture.width;
        stage.height=picture.height;
        gl.viewport(0,0,stage.width,stage.height);
        gl.clearColor(0,0,0,0);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.DEPTH_TEST);
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER,model.vertex);
        [3,3,1].forEach((size,index)=>{
          gl.enableVertexAttribArray(attrs[index]);
          gl.vertexAttribPointer(attrs[index],size,gl.SHORT,false,14,[0,6,12][index]);
        });
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,model.index);
  
        gl.uniform3fv(uniforms.uEye,eye);
        gl.uniform3fv(uniforms.uLight,shading.map(v=>v/length));
        gl.uniform3fv(uniforms.uDepth,eye.map(v=>-v/(w+d+h+1)));
        gl.uniform3fv(uniforms.uProjectX,basis.map(v=>2*v[0]/width));
        gl.uniform3fv(uniforms.uProjectY,basis.map(v=>-2*v[1]/height));
        gl.uniform2f(uniforms.uOrigin,-1-2*left/width,1+2*top/height);
        gl.uniform3fv(uniforms['uColors[0]'],colors(theme));
        gl.drawElements(gl.TRIANGLES,model.triangles.length,gl.UNSIGNED_SHORT,0);
        picture.getContext('2d').drawImage(stage,0,0);
      }else{
        paintCpu(picture,model,basis,left,top,density,eye,shading.map(v=>v/length),colors(theme));
      }
      pictures.set(key,picture);
      if(pictures.size>72) pictures.delete(pictures.keys().next().value);
    }
    context.drawImage(picture,origin[0]+left,origin[1]+top,width,height);
    return true;
  }
  return {draw};
})();
