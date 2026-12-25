import {expect,it} from "vitest";
import {emptySkills,skillRoutes,skillLevel,skillStage,qualifiedSkill,recordSkill,promoteSkill,regressSkill,dayKey} from "./parkSkills";
it("provides six distinct eight-stage routes with usable targets, bilateral units and supervision for difficult skills",()=>{
  expect(skillRoutes.map(r=>r.id)).toEqual(["lsit","planche","flag","lever","handstand","muscleup"]);
  for(const route of skillRoutes){
    expect(route.steps).toHaveLength(8);
    expect(new Set(route.steps.map(s=>s.name)).size).toBe(8);
    let previous=false;
    for(let l=3;l<=10;l++){
      const s=skillStage(route,l);
      expect(s.hi).toBeGreaterThan(s.lo);
      expect(s.rest).toBeGreaterThanOrEqual(90);
      expect(s.unit==="lần"||s.unit==="giây").toBe(true);
      expect(s.en.length).toBeGreaterThan(5);
      expect(s.guide.length).toBeGreaterThan(20);
      if(previous)expect(s.coach).toBe(true);
      previous=!!s.coach;
    }
  }
  expect(skillStage(skillRoutes[2],10)).toMatchObject({both:true,coach:true});
});
it("does not inherit a strength Level and requires two clean sessions on different days",()=>{
  const r=skillRoutes[0]; let state=emptySkills();
  expect(skillLevel(state,r.id)).toBe(3);
  expect(promoteSkill(state,r,true)).toBe(state);
  const hi=skillStage(r,3).hi;
  expect(recordSkill(state,r,"2026-12-25",1,[hi,hi],true,false)).toBeNull();
  state=recordSkill(state,r,"2026-12-25",0,[hi,hi],true,false)!;
  expect(recordSkill(state,skillRoutes[1],"2026-12-25",0,[10,10],true,false)).toBeNull();
  expect(qualifiedSkill(state,r)).toBe(false);
  state=recordSkill(state,r,"2026-12-29",0,[hi,hi],false,false)!;
  expect(qualifiedSkill(state,r)).toBe(false);
  state=recordSkill(state,r,"2027-01-05",0,[hi,hi],true,false)!;
  state=recordSkill(state,r,"2027-01-12",0,[hi,hi],true,false)!;
  expect(qualifiedSkill(state,r)).toBe(true);
  const next=promoteSkill(state,r,false);
  expect(skillLevel(next,r.id)).toBe(4);
  expect(skillLevel(next,skillRoutes[2].id)).toBe(3);
  expect(qualifiedSkill(next,r)).toBe(false);
  expect(skillLevel(regressSkill(next,r),r.id)).toBe(3);
  expect(dayKey(new Date(2026,11,25,23,59))).toBe("2026-12-25");
});
it("requires supervision when promoting into or logging an advanced step, and does not award partial attempts",()=>{
  const route=skillRoutes[2], base=emptySkills();
  let state: ReturnType<typeof emptySkills>={...base,levels:{flag:6}};
  let hi=skillStage(route,6).hi;
  state=recordSkill(state,route,"2026-12-25",1,[hi,0],true,false)!;
  expect(qualifiedSkill(state,route)).toBe(false);
  state=recordSkill(state,route,"2027-01-01",1,[hi,hi],true,false)!;
  state=recordSkill(state,route,"2027-01-08",1,[hi,hi],true,false)!;
  expect(qualifiedSkill(state,route)).toBe(true);
  expect(promoteSkill(state,route,false)).toBe(state);
  const advanced=promoteSkill(state,route,true);
  expect(skillLevel(advanced,route.id)).toBe(7);
  hi=skillStage(route,7).hi;
  expect(recordSkill(advanced,route,"2027-01-15",1,[hi,hi],true,false)).toBeNull();
  expect(recordSkill(advanced,route,"2027-01-15",1,[hi,hi],true,true)).not.toBeNull();
});
