// Solo vista local: se conservan los resultados visuales sin requerir GSAP.
export default {
  matchMedia(){return {add(_:string,fn:()=>void){fn();},revert(){}};},
  from(_el:unknown,_opt:unknown){},
  to(obj:{v:number},opt:{v:number;onUpdate?:()=>void}){obj.v=opt.v;opt.onUpdate?.();},
};
