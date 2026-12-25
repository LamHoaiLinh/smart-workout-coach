import { useEffect, useRef, useState } from "react";
import {
  dayKey, emptySkills, promoteSkill, qualifiedSkill, recordSkill, regressSkill,
  skillLevel, skillRoutes, skillStage, type SkillId, type SkillRoute, type SkillState,
} from "../core/parkSkills";
import { imageLink } from "../core/park";
import { bell, enable, useScreen } from "./Studio";
const dayNames=["Thứ 3","Thứ 5","Thứ 7"];
const support:Record<SkillId,string> = {
  lsit:"Chống xà kép, chống xà nâng gối, ngồi nâng chân qua cọc, Hollow Hold.",
  planche:"Hít đất thường/kim cương, hít đất kiểu Pike, Pseudo Planche Lean nhẹ, plank.",
  flag:"Pull-up/Chin-up, kéo ngang, đẩy xà kép, plank nghiêng, Pallof Press neo xà.",
  lever:"Pull-up, kéo ngang, kéo xô tay thẳng với dây neo xà, Hollow Hold.",
  handstand:"Pike Push-up, chống tay thẳng, plank và làm quen tải cổ tay.",
  muscleup:"Pull-up, kéo cao có trợ lực, kéo ngang và chống/đẩy xà thấp.",
};
function fmt(n:number) { return Math.floor(n/60)+":"+String(n%60).padStart(2,"0"); }

export default function ParkSkills({value, save, day, quiet, changeDay, back, recovery}: {
  value?:SkillState; save:(s:SkillState)=>void; day:number; quiet?:boolean;
  changeDay:(d:number)=>void; back:()=>void; recovery?:boolean;
}) {
  const state=value??emptySkills();
  const [id,setId]=useState<SkillId>(()=>state.logs.find(x=>x.day===day)?.id??(day===1?"flag":"lsit"));
  const route=skillRoutes.find(r=>r.id===id)!;
  const level=skillLevel(state,id);
  const today=dayKey();
  const logged=state.logs.find(x=>x.date===today);
  return <div className="skill-page">
    <div className="pFlex skill-heading">
      <button onClick={back}>← Lịch tập</button><small>Kỹ năng riêng · Level 3–10</small>
    </div>
    <section className="card">
      <h2>Kỹ năng Calisthenic</h2>
      <p>Level kỹ năng độc lập với Level sức mạnh. Từ Level 1–2 hãy xây nền; hiện tại ưu tiên một kỹ năng đẩy và một kỹ năng kéo, mỗi buổi chỉ chọn một kỹ năng.</p>
      <div className="skill-week">
        <div><b>Thứ 3</b><small>L-sit · Planche · Handstand (chọn 1)</small></div>
        <div><b>Thứ 5</b><small>Human Flag · Front Lever · Muscle-up (chọn 1)</small></div>
        <div><b>Thứ 7</b><small>Toàn thân nhẹ, không thử skill mới.</small></div>
      </div>
      <p><b>5–10 phút sau khởi động, trước các hiệp sức mạnh.</b> Làm đúng hai hiệp kỹ thuật còn sức, bỏ qua khi mệt hoặc đau. Thứ 2/4/6 Vovinam, chủ nhật nghỉ.</p>
      <small>Thay 2 hiệp bổ trợ cùng nhóm thay vì cộng dồn. Không cần tập tất cả sáu kỹ năng cùng lúc.</small>
      <details className="coachRoad">
        <summary>Biến thể hít đất bổ trợ theo nền tảng</summary>
        <p><b>L3:</b> thường hoặc tay kê cao; kim cương kê cao nếu cổ tay thoải mái.</p>
        <p><b>L4–5:</b> kim cương, hai tay lệch và hạ chậm; chọn 1 biến thể thay bài đẩy, không cộng thêm.</p>
        <p><b>L6–8:</b> cung thủ tay trợ hoặc Pseudo Planche nghiêng nhẹ, chỉ sau khi đạt 2 × 12 hít đất thường còn sức và không đau.</p>
        <p><b>L9–10:</b> giảm trợ lực/tăng kiểm soát dần. Chưa cần hít đất một tay hoặc Planche hoàn chỉnh.</p>
      </details>
    </section>
    <div className="skill-grid">
      {skillRoutes.map(r=><button key={r.id} aria-pressed={id===r.id} onClick={()=>setId(r.id)}>
        <b>{r.name.split(" · ")[0]}</b><small>Level {skillLevel(state,r.id)} · {dayNames[r.day]}</small>
      </button>)}
    </div>
    <RoutePractice key={id+"-"+level+"-"+day} route={route} level={level} day={day} state={state}
      save={save} logged={logged} quiet={quiet} today={today} changeDay={changeDay} recovery={recovery}/>
    <details className="card">
      <summary>Nhật ký kỹ năng · {state.logs.length} buổi</summary>
      {!state.logs.length?<p>Chưa có kết quả. Hoàn thành bài nền tảng trước.</p>:state.logs.slice(0,50).map((l,i)=>{
        const r=skillRoutes.find(x=>x.id===l.id); if(!r)return null;
        const st=skillStage(r,l.level);
        return <div key={l.date+"-"+i} className="skill-log">
          <b>{l.date} · {r.name.split(" · ")[0]} · L{l.level}</b>
          <small>{st.name} · {l.values.map(n=>n||"–").join(" / ")} {st.unit}{st.both?"/bên yếu hơn":""} · {l.clean?"Đúng kỹ thuật":"Chưa đạt kỹ thuật"}</small>
        </div>
      })}
    </details>
  </div>
}
function RoutePractice({route,level,day,state,save,logged,quiet,today,changeDay,recovery}: {
  route:SkillRoute;level:number;day:number;state:SkillState;save:(s:SkillState)=>void;
  logged:SkillState["logs"][number]|undefined;quiet?:boolean;today:string;
  changeDay:(d:number)=>void; recovery?:boolean;
}) {
  const st=skillStage(route,level), next=level<10?skillStage(route,level+1):null;
  const qualified=qualifiedSkill(state,route);
  const [values,setValues]=useState<[string,string]>(["",""]);
  const [clean,setClean]=useState(false),[checked,setChecked]=useState(false),[coach,setCoach]=useState(false);
  const [start,setStart]=useState<number|null>(null),[elapsed,setElapsed]=useState(0),[restEnd,setRestEnd]=useState<number|null>(null),[now,setNow]=useState(Date.now);
  const [selected,setSelected]=useState<0|1>(0);
  const [notice,setNotice]=useState("");
  const bellRef=useRef(false);
  const eligible=day===route.day&&!logged&&!recovery&&(!st.coach||coach);
  const restLeft=restEnd===null?0:Math.max(0,Math.ceil((restEnd-now)/1000));
  useScreen(start!==null||restLeft>0);
  useEffect(()=>{
    if(start===null&&restEnd===null)return;
    const update=()=>{const t=Date.now();setNow(t);
      if(start!==null){const seconds=Math.min(st.hi,Math.max(0,Math.floor((t-start)/1000)));setElapsed(seconds);
        if(seconds>=st.hi){setStart(null);if(!quiet&&!bellRef.current){bellRef.current=true;bell();}}
      }
    };
    const timer=setInterval(update,150);document.addEventListener("visibilitychange",update);
    return()=>{clearInterval(timer);document.removeEventListener("visibilitychange",update)};
  },[start,restEnd,st.hi,quiet]);
  function beginRest(){enable();const t=Date.now();setNow(t);setRestEnd(t+st.rest*1000);bellRef.current=false;}
  useEffect(()=>{if(restEnd!==null&&restLeft===0){if(!quiet&&!bellRef.current){bellRef.current=true;bell()}setRestEnd(null)}},[restEnd,restLeft,quiet]);
  function update(k:0|1,v:string){if(/^\d{0,3}$/.test(v)){setValues(prev=>k===0?[v,prev[1]]:[prev[0],v]);setClean(false)}}
  function toggle(){
    if(!eligible)return;
    if(start!==null){setElapsed(Math.min(st.hi,Math.max(0,Math.floor((Date.now()-start)/1000))));setStart(null);}
    else {enable();setRestEnd(null);setElapsed(0);bellRef.current=false;setStart(Date.now());}
  }
  function useResult(){if(elapsed<=0||start!==null)return;update(selected,String(elapsed));setElapsed(0);if(selected===0)setSelected(1);beginRest();}
  function submit(){
    const vals:[number,number]=[Number(values[0]),Number(values[1])];
    const result=recordSkill(state,route,today,day,vals,clean,coach);
    if(!result){setNotice("Chưa thể lưu. Kiểm tra ngày, kết quả hoặc phần bảo hộ.");return;}
    save(result);setNotice("Đã lưu kỹ năng hôm nay; không cần tập thêm skill khác.");
    setStart(null);setRestEnd(null);
  }
  return <section className="card skill-practice">
    <div className="pFlex"><h3>{route.name}</h3><span className="pill">Level {level}</span></div>
    <small>{route.focus}</small><p><b>Dụng cụ:</b> {route.gear}</p>
    <p><b>Bài bổ trợ:</b> {support[route.id]} Hãy ưu tiên các bài này trong lịch sức mạnh, không cộng thêm cả danh sách.</p>
    <div className="skill-current">
      <span>ĐANG TẬP · LEVEL {level}</span>
      <h3>{st.name}</h3>
      <div className="pFlex"><small>{st.en}</small><a className="pImages" href={imageLink(st.en)} target="_blank" rel="noopener noreferrer">Google Hình ảnh ↗</a></div>
      <strong>2 × {st.lo}–{st.hi} {st.unit}{st.both?"/bên":""} · nghỉ {st.rest}s</strong>
      <p>{st.guide}</p>
      <small>{route.replace}</small>
    </div>
    {st.coach&&<p className="coachWarn"><b>Cấp này cần huấn luyện viên hướng dẫn trực tiếp.</b> Không tự thử tư thế nhấc chân/đảo người khó trên xà cao. Nếu không có thiết bị, thảm và bảo hộ phù hợp, quay về cấp trước.</p>}
    {day!==route.day&&<div className="skill-notice"><b>Lịch kỹ năng: {dayNames[route.day]}</b>
      <p>{day===2?"Thứ 7 chỉ xem lộ trình, không thử kỹ năng mới.":"Chọn đúng ngày lịch để ghi kết quả."}</p>
      <button onClick={()=>changeDay(route.day)}>Chọn lịch {dayNames[route.day]}</button></div>}
    {recovery&&<p className="coachWarn">Đang ở chế độ phục hồi. Bỏ buổi kỹ năng hôm nay nếu chưa hồi phục.</p>}
    {logged&&<div className="skill-notice"><b>Đã lưu một kỹ năng hôm nay</b><p>{skillRoutes.find(r=>r.id===logged.id)?.name} · L{logged.level} · {logged.values.join(" / ")}</p></div>}
    {day===route.day&&!logged&&!recovery&&<>
      {st.coach&&<label className="pCheck"><input type="checkbox" checked={coach} onChange={e=>setCoach(e.target.checked)}/> Người hướng dẫn đã kiểm tra điều kiện và sẽ hỗ trợ trực tiếp.</label>}
      <div className="skill-sets">
        {([0,1] as const).map(k=><label key={k}>Hiệp {k+1} ({st.unit}{st.both?"/bên yếu":""})
          <input inputMode="numeric" aria-label={"Kết quả kỹ năng hiệp "+(k+1)} value={values[k]} onChange={e=>update(k,e.target.value)} placeholder="–" disabled={!eligible||start!==null}/>
        </label>)}
      </div>
      {st.both&&<small>Tập đủ cả hai bên mỗi hiệp; ghi kết quả bên yếu hơn. Dùng đồng hồ cho từng bên rồi nhập số thấp hơn.</small>}
      {st.unit==="giây"&&<div className="skill-clock">
        <strong role="timer" aria-label="Đồng hồ kỹ năng">{fmt(elapsed)}</strong>
        <small>Mốc dừng {st.hi}s · không giữ đến kiệt sức</small>
        <div className="pFlex"><button disabled={!eligible||restLeft>0} onClick={toggle}>{start!==null?"Dừng":"Bắt đầu"}</button>
          {!st.both&&<><select aria-label="Hiệp bấm giờ" value={selected} disabled={start!==null} onChange={e=>setSelected(Number(e.target.value) as 0|1)}><option value={0}>Hiệp 1</option><option value={1}>Hiệp 2</option></select>
          <button disabled={!eligible||elapsed<=0||start!==null} onClick={useResult}>Ghi hiệp</button></>}
          <button disabled={start!==null} onClick={()=>setElapsed(0)}>Đặt lại</button>
        </div>
      </div>}
      {restLeft>0?<div className="skill-rest"><b role="timer">Nghỉ {fmt(restLeft)}</b><div>
        <button onClick={()=>setRestEnd(t=>Math.max(Date.now(),(t??0)-15000))}>-15s</button>
        <button onClick={()=>setRestEnd(t=>Math.max(Date.now(),t??0)+15000)}>+15s</button>
        <button onClick={()=>setRestEnd(null)}>Tập tiếp</button>
      </div></div>:<button disabled={!eligible||start!==null} onClick={beginRest}>Nghỉ {st.rest}s ▶</button>}
      <label className="pCheck"><input type="checkbox" checked={clean} disabled={!eligible} onChange={e=>setClean(e.target.checked)}/> Đúng tư thế, không đau, còn sức và đã tập đủ hai bên nếu yêu cầu.</label>
      <button className="go6" disabled={!eligible||start!==null||!values.some(v=>Number(v)>0)} onClick={submit}>Lưu buổi kỹ năng</button>
      <small>Ghi kết quả thực tế. Nếu chưa đủ hiệp hoặc tư thế chưa ổn, vẫn có thể lưu nhưng chưa đạt điều kiện lên cấp.</small>
    </>}
    {!!notice&&<p role="status">{notice}</p>}
    <div className="skill-advance">
      <b>Điều kiện lên cấp</b>
      <p>Hai buổi gần nhất khác ngày ở cùng Level: đủ 2 hiệp đạt {st.hi} {st.unit}{st.both?"/bên yếu hơn":""}, đúng kỹ thuật, không đau. Không vượt cấp.</p>
      {next?.coach&&qualified&&<label className="pCheck"><input type="checkbox" checked={checked} onChange={e=>setChecked(e.target.checked)}/> Đã có người hướng dẫn xác nhận đủ nền tảng và thiết bị an toàn cho cấp tiếp theo.</label>}
      <div className="pFlex">
        <button disabled={level<=3||start!==null} onClick={()=>save(regressSkill(state,route))}>Giảm Level</button>
        {level<10?<button disabled={!qualified||(!!next?.coach&&!checked)||start!==null} className="pUp" onClick={()=>save(promoteSkill(state,route,checked))}>Lên Level {level+1}</button>:<b>Level 10 · Duy trì</b>}
      </div>
      <small>{level===10?"Duy trì mốc đã đạt, cải thiện kỹ thuật dưới sự hướng dẫn.":qualified?"Đã đủ mốc hai buổi.":"Chưa đủ hai buổi đạt chuẩn."} Cấp này riêng biệt với Level tập cơ.</small>
    </div>
    <details className="coachRoad skill-road" open>
      <summary>Lộ trình Level 3–10</summary>
      {route.steps.map((stage,i)=>{
        const l=i+3;
        return <div key={l} className={l===level?"current":""}>
          <div className="pFlex"><b>L{l} · {stage.name}</b><span className="skill-state">{l<level?"Đã mở":l===level?"Hiện tại":"Chưa mở"}</span></div>
          <small>2 × {stage.lo}–{stage.hi} {stage.unit}{stage.both?"/bên":""} · nghỉ {stage.rest}s{stage.coach?" · HLV trực tiếp":""}</small>
          <p>{stage.guide}</p>
          <a className="pImages" href={imageLink(stage.en)} target="_blank" rel="noopener noreferrer">Hình minh họa ↗</a>
        </div>
      })}
    </details>
    <p className="coachWarn">Mốc Level 10 là định hướng, không phải cam kết đạt tư thế hoàn chỉnh. Dừng khi đau khớp/lưng, chóng mặt, tê hoặc mất kiểm soát.</p>
  </section>
}
