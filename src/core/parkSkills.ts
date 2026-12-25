// Separate technique progression: strength levels never unlock skills by themselves.
export type SkillId = "lsit" | "planche" | "flag" | "lever" | "handstand" | "muscleup";
export type SkillStage = {
  name: string; en: string; lo: number; hi: number; unit: "giây" | "lần";
  rest: number; guide: string; both?: boolean; coach?: boolean;
};
export type SkillRoute = {
  id: SkillId; name: string; focus: string; day: 0 | 1; gear: string;
  replace: string; steps: SkillStage[];
};
const hold = (name: string, en: string, lo: number, hi: number, guide: string, opts: Partial<SkillStage> = {}): SkillStage =>
  ({ name, en, lo, hi, unit: "giây", rest: 90, guide, ...opts });
const reps = (name: string, en: string, lo: number, hi: number, guide: string, opts: Partial<SkillStage> = {}): SkillStage =>
  ({ name, en, lo, hi, unit: "lần", rest: 90, guide, ...opts });
export const skillRoutes: SkillRoute[] = [
  { id: "lsit", name: "L-sit · Chống nâng người", focus: "Tay sau, vai, bụng và gập hông", day: 0,
    gear: "Xà kép thấp thật chắc, vị trí có thể đặt chân xuống ngay.",
    replace: "Thay 2 hiệp bụng giữ/gập bụng, không bỏ bài chân.",
    steps: [
      hold("Chống xà có chân trợ", "Feet-assisted parallel bar support hold", 10, 15, "Chống tay thẳng, đẩy vai xuống, chân vẫn đỡ một phần trọng lượng. Thở đều."),
      hold("Chống xà tay thẳng", "Parallel bar support hold", 15, 20, "Nhấc chân nhẹ khỏi đất khi kiểm soát được; đặt chân xuống ngay khi vai tụt."),
      hold("Tuck L-sit", "Tuck L-sit on low parallel bars", 5, 10, "Chống tay, co gối gần ngực, không vung; giữ ngắn rồi đặt chân xuống."),
      hold("Tuck L-sit lâu hơn", "Tuck L-sit hold", 10, 15, "Giữ chậu ổn định và vai xa tai, không nín thở."),
      hold("L-sit một chân duỗi", "Single leg L-sit progression", 5, 10, "Duỗi nhẹ một chân, chân kia co; đổi bên. Tập ở xà thấp.", {both:true}),
      hold("L-sit một chân giữ lâu", "Single leg L-sit hold", 10, 15, "Giữ chân duỗi trong tầm kiểm soát, không ép đầu gối nếu căng quá.", {both:true}),
      hold("L-sit hai chân ngắn", "L-sit low parallel bars", 5, 10, "Duỗi hai chân vừa sức, có thể hơi co gối; chọn xà thấp để hạ chân an toàn.", {rest:120}),
      hold("L-sit giữ ổn định", "L-sit hold parallel bars", 10, 20, "Mục tiêu giữ thân và chân kiểm soát, không cần nâng quá ngang hông.", {rest:120}),
    ] },
  { id: "planche", name: "Planche · Chống giữ thân ngang", focus: "Vai trước, bả vai, cổ tay và thân giữa", day: 0,
    gear: "Ghế/thanh thấp chắc hoặc parallettes thấp, thảm khô; từ khi nhấc chân cần người hướng dẫn.",
    replace: "Thay 2 hiệp vai trước hoặc tay sau; không cố thêm vào cuối buổi.",
    steps: [
      reps("Hít đất bả vai kê cao", "Incline scapular push-up", 6, 10, "Tay thẳng trên ghế, đẩy bả vai ra rồi thu nhẹ; thân ổn định, không gập khuỷu."),
      hold("Planche lean nhẹ", "Feet-supported planche lean", 6, 10, "Chân chạm đất, tay chống trên bề mặt thấp chắc; nghiêng rất ít rồi giữ. Không đau cổ tay."),
      hold("Planche lean giữ lâu", "Planche lean feet supported", 10, 15, "Giữ tay thẳng trong tầm thoải mái, vai đẩy ổn định. Chân không rời điểm tựa."),
      hold("Chuẩn bị Frog Stand có chân trợ", "Feet-assisted frog stand", 8, 12, "Tập thấp trên thảm, gối tựa cánh tay khi thoải mái; ngón chân vẫn chạm sàn. Không lao mặt về trước."),
      hold("Frog Stand ngắn có người hỗ trợ", "Frog stand crow pose low mat", 5, 8, "Chỉ nhấc chân với người hướng dẫn và thảm thấp; biết cách đặt chân xuống trước khi thử.", {coach:true, rest:120}),
      hold("Tuck Planche có chân trợ", "Assisted tuck planche feet supported", 5, 10, "Người hướng dẫn chỉnh bả vai và mức trợ lực. Tập thấp, không tự nhấc cả người khi chưa vững.", {coach:true, rest:120}),
      hold("Tuck Planche có bảo hộ", "Tuck planche progression supervised", 3, 6, "Chỉ giữ trong tầm kiểm soát với người hỗ trợ, xà thấp và thảm; dừng ngay khi vai/cổ tay đau.", {coach:true, rest:150}),
      hold("Advanced Tuck Planche trợ lực", "Assisted advanced tuck planche", 3, 6, "Mở hông rất ít dưới sự hướng dẫn. Đây là mốc nâng cao, không phải điều kiện phải đạt full Planche.", {coach:true, rest:150}),
    ] },
  { id: "flag", name: "Human Flag · Cờ người", focus: "Vai, xô, cơ chéo bụng, lực nắm", day: 1,
    gear: "Cột/xà chuyên dùng chịu tải nhiều hướng, không xoay; khi nhấc chân phải có người hướng dẫn, khu vực thấp và thảm.",
    replace: "Thay 2 hiệp kéo ngang hoặc vai sau; ưu tiên giữ đủ bài chân.",
    steps: [
      hold("Plank nghiêng co gối", "Knee side plank", 15, 25, "Khuỷu dưới vai, gối co, nâng hông vừa tầm. Giữ thân thành đường thẳng và đổi bên.", {both:true}),
      hold("Plank nghiêng chân thẳng", "Side plank", 15, 25, "Chân xếp so le nếu cần, hông không xoay hay tụt. Dừng trước khi mất tư thế.", {both:true}),
      hold("Lực kéo–đẩy cột, chân chạm đất", "Human flag vertical push pull drill feet grounded", 8, 12, "Dùng cột chắc, hai tay ở tầm dễ chịu; tạo lực kéo–đẩy nhẹ, cả hai chân đứng vững. Đổi bên.", {both:true}),
      hold("Flag nghiêng có chân đỡ", "Feet supported human flag lean", 10, 15, "Chỉ nghiêng nhẹ khi chân vẫn bám đất. Giữ vai ổn định, không vặn thắt lưng hoặc nhảy lên.", {both:true, rest:120}),
      hold("Tuck Flag có chân trợ", "Assisted tuck human flag feet supported", 5, 8, "Cần người hướng dẫn trực tiếp kiểm tra lực vai, điểm bám, vùng rơi. Thử co gối khi có trợ lực chân.", {both:true, coach:true, rest:120}),
      hold("Tuck Human Flag trợ lực", "Assisted tuck human flag", 5, 8, "Chỉ thực hành ở thiết bị phù hợp, có bảo hộ; giảm trợ lực rất từ từ, không nhảy lấy đà.", {both:true, coach:true, rest:150}),
      hold("Human Flag một chân trợ lực", "Assisted one-leg human flag", 5, 8, "Người hướng dẫn quyết định có thể kéo dài đòn bẩy hay chưa. Tập hai bên và có đường hạ an toàn.", {both:true, coach:true, rest:150}),
      hold("Straddle Flag có trợ lực", "Assisted straddle human flag", 5, 8, "Mốc nâng cao: dạng chân với trợ lực và người hướng dẫn. Full Human Flag chỉ là mục tiêu dài hạn.", {both:true, coach:true, rest:180}),
    ] },
  { id: "lever", name: "Front Lever · Treo giữ thân ngang", focus: "Xô, tay thẳng, bụng và bả vai", day: 1,
    gear: "Xà cố định khô, kiểm tra grip và khả năng hạ chân; xà thấp có trợ lực trước khi treo khó.",
    replace: "Thay 2 hiệp tay trước hoặc kéo ngang; không tăng số hiệp kéo xà.",
    steps: [
      hold("Treo xà chủ động", "Active hang pull-up bar", 10, 20, "Tay thẳng, hạ vai nhẹ, bụng giữ ổn định. Chân có thể trợ lực khi cần."),
      reps("Kéo bả vai", "Scapular pull-up", 5, 8, "Treo với khuỷu dài, hạ vai kéo người lên rất ít rồi hạ chậm. Không đu người."),
      hold("Lever có chân đỡ", "Feet supported front lever low bar", 8, 12, "Xà thấp, chân đặt chắc, giữ thân dài và siết bụng. Điều chỉnh độ nghiêng vừa sức."),
      hold("Lever chân đỡ giữ lâu", "Feet supported front lever hold", 12, 15, "Giữ lưng và hông thành một khối, mắt nhìn trung tính, không võng lưng."),
      hold("Tuck Front Lever trợ lực", "Assisted tuck front lever", 5, 8, "Chỉ thử khi treo và kéo bả vai vững; người hướng dẫn hỗ trợ co gối và hạ xuống.", {coach:true, rest:120}),
      hold("Tuck Front Lever", "Tuck front lever hold", 5, 10, "Tập có bảo hộ, không kéo bằng khuỷu gập hay đu lấy đà.", {coach:true, rest:120}),
      hold("Advanced Tuck Lever trợ lực", "Assisted advanced tuck front lever", 5, 8, "Người hướng dẫn mở góc hông nhẹ, vẫn giữ trợ lực nếu cần.", {coach:true, rest:150}),
      hold("Advanced Tuck Front Lever", "Advanced tuck front lever hold", 5, 10, "Mục tiêu kiểm soát thân ngang ở biến thể co gối nâng cao; chưa cần full lever.", {coach:true, rest:150}),
    ] },
  { id: "handstand", name: "Handstand · Trồng chuối", focus: "Vai, cổ tay, thăng bằng và thân giữa", day: 0,
    gear: "Sàn/thảm khô, điểm tựa thấp; các cấp đảo người chỉ ở nơi có tường phù hợp, thảm và người hướng dẫn.",
    replace: "Thay 2 hiệp vai trước; không tập đảo người khi đã mệt.",
    steps: [
      hold("Plank tay kê cao", "Incline plank straight arms", 20, 30, "Tay chống ghế chắc, bụng giữ thân; đẩy bả vai nhẹ, cổ tay không đau."),
      hold("Pike giữ chân dưới đất", "Pike hold feet grounded", 10, 20, "Tay chống sàn, hông nâng vừa phải, đầu không chạm sàn."),
      hold("Box Pike Hold thấp", "Low box pike hold", 10, 15, "Chân đặt trên bục thấp chắc, vai chịu lực trong tầm kiểm soát. Không dùng bục trượt."),
      hold("Wall Walk một phần", "Partial wall walk handstand drill", 5, 10, "Cần người hướng dẫn dạy cách lên xuống an toàn; chỉ tăng độ dốc ít, không tự đá chân lên.", {coach:true, rest:120}),
      hold("Handstand tựa tường ngắn", "Wall supported handstand", 5, 10, "Tập trên thảm với người hỗ trợ, học thoát thế trước; không dùng xà cao.", {coach:true, rest:120}),
      hold("Handstand tựa tường ổn định", "Wall handstand hold", 10, 20, "Giữ vai ổn định và thở đều; hạ có kiểm soát khi mỏi.", {coach:true, rest:120}),
      reps("Chuyển trọng lượng có tường", "Wall handstand weight shift", 3, 5, "Người hướng dẫn chỉnh mức chuyển lực nhỏ; cả hai tay vẫn chống.", {coach:true, rest:150}),
      hold("Handstand tự do có bảo hộ", "Supervised freestanding handstand", 3, 8, "Chỉ thử trong môi trường phù hợp có người bảo hộ và đã biết cách thoát thế.", {coach:true, rest:150}),
    ] },
  { id: "muscleup", name: "Muscle-up · Kéo vượt xà", focus: "Xô, kéo cao, tay sau và kiểm soát chuyển tiếp", day: 1,
    gear: "Xà đơn cố định, xà thấp tập chuyển tiếp; khi vượt xà cần người hướng dẫn, thiết bị và vùng hạ phù hợp.",
    replace: "Thay 2 hiệp kéo ngang hoặc tay trước; không cộng thêm pull-up đến kiệt sức.",
    steps: [
      reps("Pull-up kiểm soát", "Strict pull-up", 3, 4, "Kéo vừa sức, không đu, còn 2–3 lần dự trữ. Hoặc dùng trợ lực gối vào dây treo xà khi cần.", {rest:150}),
      reps("Pull-up tăng độ vững", "Strict pull-up controlled form", 4, 6, "Giữ lực kéo đều, không cố đạt số lần nếu kỹ thuật xuống.", {rest:150}),
      reps("Kéo cao có chân trợ", "Feet assisted high pull low bar", 4, 6, "Dùng xà thấp và chân trợ lực; tăng độ cao kéo trong tầm thoải mái, không giật.", {rest:120}),
      reps("Straight-bar dip chân trợ", "Feet assisted straight bar dip", 4, 6, "Xà thấp, chân hỗ trợ, vai không đau. Giữ kiểm soát khi lên và xuống.", {rest:120}),
      reps("Chuyển tiếp Muscle-up xà thấp", "Feet assisted low bar muscle-up transition", 3, 5, "Người hướng dẫn dạy chuyển tiếp trên xà thấp, chân vẫn trợ lực. Không hất người.", {coach:true, rest:150}),
      reps("Kéo cao về ngực", "Chest to bar high pull-up", 3, 5, "Chỉ thử với người hướng dẫn khi đã có ít nhất 2 × 8 pull-up chuẩn và vẫn còn sức. Không kip.", {coach:true, rest:180}),
      reps("Chuyển tiếp giảm trợ lực", "Assisted low bar muscle-up progression", 3, 5, "Giảm trợ lực theo đánh giá của người hướng dẫn, tập chậm ở xà thấp.", {coach:true, rest:180}),
      reps("Strict Muscle-up có bảo hộ", "Supervised strict bar muscle-up", 1, 2, "Chỉ thử nếu người hướng dẫn xác nhận kéo cao, dip xà đơn (2 × 8 chuẩn và còn sức) và chuyển tiếp đều vững. Không chạy theo số lần.", {coach:true, rest:180}),
    ] },
];
export type SkillLog = {
  id: SkillId; level: number; date: string; day: 0 | 1; values: [number, number]; clean: boolean; supervised: boolean;
};
export type SkillState = { levels: Partial<Record<SkillId, number>>; logs: SkillLog[] };
export const emptySkills = (): SkillState => ({ levels: {}, logs: [] });
export function skillLevel(state: SkillState, id: SkillId) {
  return Math.max(3, Math.min(10, Math.trunc(state.levels[id] || 3)));
}
export function skillStage(route: SkillRoute, level: number) {
  return route.steps[Math.max(3, Math.min(10, Math.trunc(level))) - 3];
}
export function dayKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2,"0"), String(date.getDate()).padStart(2,"0")].join("-");
}
export function qualifiedSkill(state: SkillState, route: SkillRoute) {
  const level = skillLevel(state,route.id), stage = skillStage(route,level);
  const last = state.logs.filter(x => x.id === route.id).slice(0,2);
  return level < 10 && last.length === 2 && last[0].date !== last[1].date &&
    last.every(x=>x.level===level && x.clean && (!stage.coach || x.supervised) &&
      x.values.length===2 && x.values.every(n=>Number.isFinite(n) && n>=stage.hi));
}
export function recordSkill(state: SkillState, route: SkillRoute, date: string, day: number,
  values: [number, number], clean: boolean, supervised: boolean): SkillState | null {
  const level = skillLevel(state,route.id), stage=skillStage(route,level);
  if(day!==route.day || (stage.coach&&!supervised) ||
     state.logs.some(x=>x.date===date) ||
     values.some(n=>!Number.isInteger(n)||n<0||n>999) || !values.some(n=>n>0)) return null;
  return {...state, logs:[{id:route.id,level,date,day:route.day,values,clean,supervised},...state.logs]};
}
export function promoteSkill(state: SkillState, route: SkillRoute, confirmed: boolean): SkillState {
  const level=skillLevel(state,route.id);
  if(!qualifiedSkill(state,route) || (skillStage(route,level+1).coach&&!confirmed)) return state;
  return {...state,levels:{...state.levels,[route.id]:level+1}};
}
export function regressSkill(state: SkillState, route: SkillRoute): SkillState {
  const level=skillLevel(state,route.id);
  return level<=3 ? state : {...state,levels:{...state.levels,[route.id]:level-1}};
}
