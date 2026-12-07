import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

function PerfumeScene() {
  const mountRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const drag = useRef({x:0, rotation:0});
  useEffect(() => {
    const host = mountRef.current;
    if (!host) return;
    let renderer, raf, observer, bottle, pmrem, envTarget, disposed = false;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0.35, 7.2);
    const makeMaterial = (color, metalness, roughness, extra={}) =>
      new THREE.MeshPhysicalMaterial({color, metalness, roughness, ...extra});
    try {
      renderer = new THREE.WebGLRenderer({antialias:true, alpha:true, powerPreference:"low-power"});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.useLegacyLights = false;
      host.appendChild(renderer.domElement);
      pmrem = new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();
      envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envTarget.texture;
      scene.add(new THREE.HemisphereLight(0xf6e5c6, 0x17121a, 1.7));
      const keyLight = new THREE.DirectionalLight(0xffe0aa, 3.8); keyLight.position.set(-3,4,5); scene.add(keyLight);
      const rim = new THREE.DirectionalLight(0x9dcaff, 3.1); rim.position.set(3,2,-4); scene.add(rim);
      const front = new THREE.PointLight(0xffffff, 18, 14); front.position.set(0,1,4); scene.add(front);
      const strip = new THREE.RectAreaLight(0xffffff, 4, 1.1, 3.8); strip.position.set(-2.5,1.8,2.5); strip.lookAt(0,0,0); scene.add(strip);
      const floor = new THREE.Mesh(new THREE.CircleGeometry(3.4, 64), new THREE.MeshStandardMaterial({color:0x11100e, roughness:.82, metalness:.18}));
      floor.rotation.x=-Math.PI/2; floor.position.y=-1.72; scene.add(floor);
      const profile = [
        new THREE.Vector2(0,-1.35),new THREE.Vector2(.52,-1.35),new THREE.Vector2(.66,-1.25),
        new THREE.Vector2(.68,-1.12),new THREE.Vector2(.68,.48),new THREE.Vector2(.64,.7),
        new THREE.Vector2(.48,.88),new THREE.Vector2(.22,.92),new THREE.Vector2(.2,1.18),
        new THREE.Vector2(.2,1.25),new THREE.Vector2(.29,1.27)
      ];
      const glass = new THREE.Mesh(new THREE.LatheGeometry(profile,96),makeMaterial(0xffffff,0,.035,{transmission:1,thickness:.55,ior:1.5,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:1.5,side:THREE.DoubleSide}));
      bottle = new THREE.Group(); bottle.add(glass);
      const liquidProfile = [new THREE.Vector2(0,-1.27),new THREE.Vector2(.57,-1.27),new THREE.Vector2(.59,-1.16),new THREE.Vector2(.59,.15),new THREE.Vector2(0,.15)];
      const liquid = new THREE.Mesh(new THREE.LatheGeometry(liquidProfile,96),makeMaterial(0x9a5c22,.02,.12,{transmission:.28,thickness:.75,ior:1.36,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.2}));
      bottle.add(liquid);
      const gold = makeMaterial(0xc6a15c,.9,.19,{clearcoat:1});
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.12,64),gold); collar.position.y=1.25; bottle.add(collar);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(.25,.28,.48,64,1),gold); cap.position.y=1.54; bottle.add(cap);
      const capTop = new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.035,64),makeMaterial(0x29231b,.65,.24)); capTop.position.y=1.8; bottle.add(capTop);
      const labelCanvas=document.createElement("canvas"); labelCanvas.width=512; labelCanvas.height=256;
      const ctx=labelCanvas.getContext("2d");
      ctx.fillStyle="#171512";ctx.fillRect(0,0,512,256);
      ctx.strokeStyle="#c9a767";ctx.lineWidth=5;ctx.strokeRect(14,14,484,228);
      ctx.fillStyle="#e4c98e";ctx.textAlign="center";ctx.font="bold 56px Georgia";ctx.fillText("PRESTIGE",256,116);
      ctx.font="24px Arial";ctx.fillText("PARFUMS",256,164);
      const labelTexture=new THREE.CanvasTexture(labelCanvas);labelTexture.colorSpace=THREE.SRGBColorSpace;
      const label=new THREE.Mesh(new THREE.PlaneGeometry(.92,.46),new THREE.MeshStandardMaterial({map:labelTexture,roughness:.42,metalness:.18}));
      label.position.set(0,-.48,.675);bottle.add(label);
      const baseRing=new THREE.Mesh(new THREE.TorusGeometry(.59,.018,12,96),gold);baseRing.rotation.x=Math.PI/2;baseRing.position.y=-1.22;bottle.add(baseRing);
      bottle.position.y=.05;scene.add(bottle);
      const resize=()=>{const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};
      observer=new ResizeObserver(resize);observer.observe(host);resize();
      let pointerDown=false,lastX=0,velocity=0;
      const down=e=>{pointerDown=true;lastX=e.clientX;host.setPointerCapture?.(e.pointerId);setDragging(true);};
      const move=e=>{if(!pointerDown)return;const dx=e.clientX-lastX;lastX=e.clientX;velocity=dx*.009;bottle.rotation.y+=velocity;};
      const up=()=>{pointerDown=false;setDragging(false);};
      host.addEventListener("pointerdown",down);host.addEventListener("pointermove",move);host.addEventListener("pointerup",up);host.addEventListener("pointercancel",up);
      const animate=()=>{if(disposed)return;raf=requestAnimationFrame(animate);if(!pointerDown)bottle.rotation.y+=.0025; bottle.rotation.y+=velocity;velocity*=.92;bottle.position.y=.05+Math.sin(performance.now()*.001)*.025;renderer.render(scene,camera);};
      animate();
      return ()=>{disposed=true;cancelAnimationFrame(raf);observer?.disconnect();envTarget?.dispose();pmrem?.dispose();host.removeEventListener("pointerdown",down);host.removeEventListener("pointermove",move);host.removeEventListener("pointerup",up);host.removeEventListener("pointercancel",up);scene.traverse(o=>{o.geometry?.dispose();if(o.material){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{if(m.map)m.map.dispose();m.dispose();});}});envTarget?.dispose();pmrem?.dispose();renderer.dispose();renderer.domElement.remove();};
    } catch(err) {
      console.error("3D renderer failed:",err);
      host.innerHTML='<div class="fallback">تعذّر تشغيل العرض ثلاثي الأبعاد على هذا المتصفح.</div>';
    }
    return ()=>{disposed=true;cancelAnimationFrame(raf);observer?.disconnect();envTarget?.dispose();pmrem?.dispose();if(renderer){renderer.dispose();renderer.domElement.remove();}};
  }, []);
  return <div className="scene-wrap"><div className="scene-glow"/><div ref={mountRef} className="three-host" aria-label="زجاجة عطر ثلاثية الأبعاد قابلة للدوران"/><span className="drag-hint">{dragging?"حرّك الزجاجة":"اسحب الزجاجة لتدويرها 360°"}</span></div>;
}

export default function App() {
  return <main className="page">
    <header className="topbar"><div className="brand">PRESTIGE <span>PARFUMS</span></div><span className="edition">3D EXPERIENCE</span></header>
    <section className="hero">
      <div className="copy"><p className="eyebrow">THE ART OF PERFUMERY</p><h1>العطر…<br/><em>تجربة تُرى وتُحس</em></h1><p className="lead">اكتشف تفاصيل الزجاج والخامات والانعكاسات في عرض ثلاثي الأبعاد تفاعلي.</p><div className="hint-line"><span/> اسحب الزجاجة بإصبعك لتدويرها</div></div>
      <PerfumeScene/>
    </section>
    <footer><span>PRESTIGE PERFUMS</span><span>عرض تجريبي ثلاثي الأبعاد — ليس صفحة شراء ولا يغيّر كتالوج المتجر الأصلي.</span></footer>
  </main>;
}