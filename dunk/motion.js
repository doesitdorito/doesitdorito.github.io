// The cup and its collision surface use the same 248 x 310 drawing coordinates.
const Motion = (() => {
  const {sin,cos,PI,min,max,abs}=Math;
  const sizeAt=n=>max(.54,1-.045*n);
  const beatSpeed=n=>2.45+.105*min(10,max(0,n-2));
  const period=n=>4.15-.15*min(9,max(0,n-4));
  function pose(field,s,quiet){
    const {n,size,beat,spin}=s;
    const scale=size*field.height/310;
    const dance=n>=2, flips=n>=4;
    const level=min(1,max(0,(n-2)/9));
    const range=min(field.travel*(.30+.27*level),field.height*(.29+.21*level));
    const sway=dance?sin(beat)*range*(quiet?.52:1):0;
    const step=dance?sin(beat*2):0;
    const duration=quiet?1.48:1.02;
    const wait=period(n)-duration;
    const p=flips?max(0,min(1,(spin-wait)/duration)):0;
    const jump=4*p*(1-p);
    const warning=flips && spin>=wait-.53 && spin<wait;
    const tilt=dance?sin(beat+.6)*(quiet?.055:.21+.07*level):0;
    const angle=tilt+2*PI*p*p*(3-2*p);
    const x=field.width/2+sway;
    const lift=(quiet?.3:1)*(abs(step)*.047 + jump*.27)*field.height;
    const y=field.base-scale*155-lift;
    const c=cos(angle),b=sin(angle);
    return {x,y,c,b,angle,scale,lift,warning,step,open:c>.52,flipping:p>0&&p<1,
      rimX:x+43*b*scale,rimY:y-43*c*scale};
  }
  function advance(s,dt,quiet){
    if(s.n>=2)s.beat+=dt*beatSpeed(s.n)*(quiet?.7:1);
    if(s.n>=4)s.spin=(s.spin+dt)%period(s.n);
  }
  function local(point,cup){
    const x=point.x-cup.x,y=point.y-cup.y;
    return {x:(x*cup.c+y*cup.b)/cup.scale,y:(y*cup.c-x*cup.b)/cup.scale+155};
  }
  // Only a downward crossing of the open lip counts. Side and base hits
  // end the shot immediately so a later rotation cannot catch the same chip.
  function contact(prev,cur,cup){
    if(prev.y<112 && cur.y>=112){
      const f=(112-prev.y)/(cur.y-prev.y);
      const offset=abs(prev.x+f*(cur.x-prev.x));
      if(offset<=95)return cup.open?(offset<=30?'perfect':'hit'):'blocked';
    }
    if(cur.y>=112 && cur.y<=304 && abs(cur.x)<=95-(cur.y-112)*.175)return 'blocked';
    return null;
  }
  return {sizeAt,pose,advance,local,contact,period};
})();
