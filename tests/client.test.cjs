const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
test('built client reads instance-bound config forms, mounts official slot and releases owned CSS',()=>{
  let exports,registration,cleanups=[],styles=[];
  const form={value:{placement:'auto'},getSnapshot(){assert.equal(this,form);return {value:this.value};},subscribe(){assert.equal(this,form);return ()=>{};}};
  class Component{constructor(props){this.props=props;this.state={};}setState(next){this.state={...this.state,...(typeof next==='function'?next(this.state):next)};}}
  const React={Component,Fragment:'fragment',createElement:(tag,props,...children)=>({tag,props,children}),useMemo:f=>f(),useSyncExternalStore:(subscribe,get)=>{subscribe(()=>{});return get();},useState:value=>[typeof value==='function'?value():value,()=>{}],useRef:()=>({current:null}),useEffect:()=>{},useLayoutEffect:()=>{}};
  const sandbox={window:{__ModuleLoader__:{load:r=>exports=r.factory(id=>id==='react'?React:{createPortal:()=>{}})}},document:{createElement:()=>({dataset:{},remove(){styles=styles.filter(s=>s!==this);}}),head:{appendChild:s=>styles.push(s)}},Date,ResizeObserver:class{}};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../lib/client.js'),'utf8'),sandbox);
  const ctx={effect:f=>cleanups.push(f()),configForms:{get:()=>form},slots:{inject:(name,f)=>{assert.equal(name,'conversation.input.right');f();},register:(options,component)=>{registration={options,component};return ()=>{};}}};
  exports.apply(ctx);
  assert.equal(styles.length,1);
  assert.equal(registration.options.id,'dsh-peak-timer');
  assert.equal(registration.component,exports.PeakTimerBoundary);
  const props=registration.options.inject();
  const wrapped=registration.component.prototype.render.call({props,state:{failed:false}});
  assert.equal(wrapped.tag,exports.PeakTimer);
  const view=wrapped.tag(wrapped.props);
  assert.equal(view.children[0].children[0].props.role,'timer');
  assert.equal(registration.component.getDerivedStateFromError().failed,true);
  assert.equal(registration.component.prototype.render.call({props,state:{failed:true}}),null);
  for(const cleanup of cleanups)cleanup();
  assert.equal(styles.length,0);
});
test('missing DSH client services or config form degrade without throwing or registering',()=>{
  const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
  let exported;
  const React={Component:class{constructor(props){this.props=props;this.state={};}},createElement:(tag,props,...children)=>({tag,props,children}),useMemo:f=>f(),useSyncExternalStore:(s,g)=>g(),useState:v=>[v,()=>{}],useRef:()=>({current:null}),useEffect:()=>{},useLayoutEffect:()=>{}};
  const sandbox={window:{__ModuleLoader__:{load:r=>exported=r.factory(id=>id==='react'?React:{createPortal:()=>{}})}},document:{createElement:()=>({dataset:{},remove(){}}),head:{appendChild(){}}},console,Date,ResizeObserver:undefined};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../lib/client.js'),'utf8'),sandbox);
  exported.apply({});
  exported.apply({effect(){throw Error('must not apply style');},slots:{inject(){throw Error('must not register');},register(){}}});
  exported.apply({effect(){throw Error('must not apply style');},slots:{inject(){throw Error('must not register');},register(){}},configForms:{get:()=>null}});
});
