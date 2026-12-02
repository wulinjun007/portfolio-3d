import * as THREE from 'three'

// Independent local experiment: geometry and UV arrays are cloned at runtime;
// the source GLB and SVG images remain unchanged.
const files = ['04-传说对决.svg','05-HOK.svg','02-王者荣耀.svg','01-腾讯.svg','06-游戏.svg','03-AOV.svg','11-AI提效.svg','07-重庆.svg','08-川渝.svg','09-擅长做饭.svg','10-骑车.svg','12-小说.svg','02-王者荣耀.svg','01-腾讯.svg','11-AI提效.svg']

export function applyPersonalSticker(mesh: THREE.Mesh) {
  const match = /^sticker(\d+)$/.exec(mesh.name)
  if (!match) return
  const id = Number(match[1]); if (id < 0 || id >= files.length) return
  const geometry = mesh.geometry.clone()
  const uv = geometry.getAttribute('uv') as THREE.BufferAttribute
  const pos = geometry.getAttribute('position') as THREE.BufferAttribute
  if (!uv || !pos) return
  let uMin=Infinity,uMax=-Infinity,vMin=Infinity,vMax=-Infinity,xMin=Infinity,xMax=-Infinity,zMin=Infinity,zMax=-Infinity
  for (let i=0; i<uv.count; i++) {
    uMin=Math.min(uMin,uv.getX(i));uMax=Math.max(uMax,uv.getX(i));vMin=Math.min(vMin,uv.getY(i));vMax=Math.max(vMax,uv.getY(i))
    xMin=Math.min(xMin,pos.getX(i));xMax=Math.max(xMax,pos.getX(i));zMin=Math.min(zMin,pos.getZ(i));zMax=Math.max(zMax,pos.getZ(i))
  }
  if (!(uMax>uMin && vMax>vMin && zMax>zMin)) return
  for (let i=0; i<uv.count; i++) uv.setXY(i,(uv.getX(i)-uMin)/(uMax-uMin),(uv.getY(i)-vMin)/(vMax-vMin))
  uv.needsUpdate=true;mesh.geometry=geometry
  const ratio=Math.max(.75,Math.min(3.5,(xMax-xMin)/(zMax-zMin)))
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=Math.round(1024/ratio)
  const ctx=canvas.getContext('2d')!;ctx.clearRect(0,0,canvas.width,canvas.height)
  const texture=new THREE.CanvasTexture(canvas);texture.flipY=false;texture.colorSpace=THREE.SRGBColorSpace;texture.minFilter=THREE.LinearFilter;texture.magFilter=THREE.LinearFilter;texture.wrapS=THREE.ClampToEdgeWrapping;texture.wrapT=THREE.ClampToEdgeWrapping
  mesh.material=new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,side:THREE.DoubleSide})
  mesh.castShadow=false;mesh.receiveShadow=false
  const img=new Image()
  img.onload=()=>{
    const pad=Math.min(canvas.width,canvas.height)*.015
    const fit=Math.min((canvas.width-2*pad)/img.naturalWidth,(canvas.height-2*pad)/img.naturalHeight)
    const width=img.naturalWidth*fit,height=img.naturalHeight*fit
    ctx.clearRect(0,0,canvas.width,canvas.height)
    ctx.drawImage(img,(canvas.width-width)/2,(canvas.height-height)/2,width,height)
    texture.needsUpdate=true
  }
  img.onerror=()=>console.error('Cannot load personal sticker',files[id])
  img.src=`${import.meta.env.BASE_URL}personal-stickers/${encodeURIComponent(files[id])}`
}
